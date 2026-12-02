import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import i18n from '../../src/i18n';
import { App } from '../../src/ui/App';
import { useSession } from '../../src/ui/store/session';

const user = {
  id: 'u1',
  email: 'kevin@startup.io',
  pseudo: 'kevin_ninja',
  role: 'USER',
  locale: 'fr',
  hasPassword: true,
  hasGithub: false,
  createdAt: '2026-10-06T10:00:00.000Z',
};

type Handler = (init?: RequestInit) => Response;

/** Faux serveur : associe "MÉTHODE /chemin" à une réponse. */
function mockApi(routes: Record<string, Handler>) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${String(input)}`;
    const handler = routes[key];
    return handler
      ? handler(init)
      : Response.json({ error: { code: 'UNAUTHORIZED', message: '' } }, { status: 401 });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

beforeEach(async () => {
  useSession.setState({
    status: 'loading',
    user: null,
    error: null,
    githubEnabled: false,
    serverAvailable: true,
  });
  await i18n.changeLanguage('fr');
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** Ouvre la fenêtre de connexion depuis le coin du compte. */
async function openAccount() {
  await userEvent.click(await screen.findByRole('button', { name: /Connexion/ }));
}

describe('App', () => {
  it('affiche le formulaire de connexion à un visiteur', async () => {
    mockApi({
      'GET /api/auth/providers': () => Response.json({ password: true, github: true }),
    });
    render(<App />);

    await openAccount();
    expect(screen.getByRole('dialog', { name: 'Compte' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Se connecter' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Open Space Simulator 2026' })).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Continuer avec GitHub' })).toHaveAttribute(
      'href',
      '/api/auth/github',
    );
  });

  it('connecte le joueur puis affiche son pseudo', async () => {
    const fetchMock = mockApi({
      'POST /api/auth/login': () => Response.json({ user }),
    });
    render(<App />);

    await openAccount();
    await userEvent.type(screen.getByLabelText('Email'), 'kevin@startup.io');
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'ninja-du-code');
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }));

    expect(await screen.findByText('Bienvenue, kevin_ninja !')).toBeInTheDocument();
    const loginCall = fetchMock.mock.calls.find(([url]) => url === '/api/auth/login');
    expect(JSON.parse(String(loginCall?.[1]?.body))).toEqual({
      email: 'kevin@startup.io',
      password: 'ninja-du-code',
    });
  });

  it('affiche une erreur traduite si les identifiants sont faux', async () => {
    mockApi({
      'POST /api/auth/login': () =>
        Response.json({ error: { code: 'INVALID_CREDENTIALS', message: 'x' } }, { status: 401 }),
    });
    render(<App />);

    await openAccount();
    await userEvent.type(screen.getByLabelText('Email'), 'kevin@startup.io');
    await userEvent.type(screen.getByLabelText('Mot de passe'), 'mauvais');
    await userEvent.click(screen.getByRole('button', { name: 'Se connecter' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou mot de passe incorrect');
  });

  it('inscrit un joueur avec la langue courante', async () => {
    const fetchMock = mockApi({
      'POST /api/auth/register': () => Response.json({ user }, { status: 201 }),
    });
    render(<App />);

    await openAccount();
    await userEvent.click(screen.getByRole('tab', { name: 'Inscription' }));
    await userEvent.type(screen.getByLabelText('Email'), 'kevin@startup.io');
    await userEvent.type(screen.getByLabelText(/Pseudo/), 'kevin_ninja');
    await userEvent.type(screen.getByLabelText(/Mot de passe/), 'ninja-du-code');
    await userEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));

    expect(await screen.findByText('Bienvenue, kevin_ninja !')).toBeInTheDocument();
    // Connecté : la fenêtre se ferme toute seule.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const call = fetchMock.mock.calls.find(([url]) => url === '/api/auth/register');
    expect(JSON.parse(String(call?.[1]?.body))).toMatchObject({ locale: 'fr' });
  });

  it('explique pourquoi le pseudo est refusé, sans appeler le serveur', async () => {
    const fetchMock = mockApi({});
    render(<App />);

    await openAccount();
    await userEvent.click(screen.getByRole('tab', { name: 'Inscription' }));
    await userEvent.type(screen.getByLabelText('Email'), 'kevin@startup.io');
    await userEvent.type(screen.getByLabelText(/Pseudo/), 'Kevin Ninja');
    await userEvent.type(screen.getByLabelText(/Mot de passe/), 'ninja-du-code');
    await userEvent.click(screen.getByRole('button', { name: 'Créer mon compte' }));

    expect(await screen.findByRole('alert')).toHaveTextContent("Pas d'espace.");
    expect(screen.getByLabelText(/Pseudo/)).toHaveAttribute('aria-invalid', 'true');
    expect(fetchMock.mock.calls.some(([url]) => url === '/api/auth/register')).toBe(false);
  });

  it('dit clairement que les comptes sont indisponibles quand aucun serveur ne répond', async () => {
    // Version en ligne hébergée sans serveur : l'hébergeur renvoie sa propre page 404 en HTML.
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response('<!doctype html><h1>404</h1>', { status: 404 })),
    );
    render(<App />);

    await openAccount();
    expect(
      await screen.findByRole('heading', { name: 'Comptes indisponibles sur cette version' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Se connecter' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Réessayer' })).toBeInTheDocument();
  });

  it('restaure une session existante et permet de se déconnecter', async () => {
    mockApi({
      'GET /api/me': () => Response.json({ user }),
      'POST /api/auth/logout': () => Response.json({ ok: true }),
    });
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: 'Se déconnecter' }));
    expect(await screen.findByRole('button', { name: /Connexion/ })).toBeInTheDocument();
  });

  it('change de langue', async () => {
    mockApi({});
    render(<App />);

    await userEvent.click(await screen.findByRole('button', { name: 'English' }));
    expect(await screen.findByRole('button', { name: /Sign in/ })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('en');
    expect(screen.getByRole('button', { name: 'English' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('propose de jouer en Facile au premier lancement', async () => {
    mockApi({});
    render(<App />);
    expect(
      await screen.findByRole('button', { name: /Jouer.*Nouvelle partie en mode Facile/ }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('button', { name: /Facile|Normal|Hardcore/ }).length,
    ).toBeGreaterThan(3);
  });

  it('fait créer le projet étape par étape avant une partie Normal', async () => {
    mockApi({});
    render(<App />);
    await userEvent.click(await screen.findByTestId('mode-NORMAL'));
    expect(screen.getByRole('heading', { level: 1, name: 'Créer ton projet' })).toBeInTheDocument();
    expect(screen.getByText('Étape 1 sur 10')).toBeInTheDocument();
    const game = screen.getByRole('radio', { name: /Jeu vidéo/ });
    await userEvent.click(game);
    expect(game).toHaveAttribute('aria-checked', 'true');
    // Les deux étapes suivantes sont propres au jeu vidéo : le genre, puis la plateforme.
    await userEvent.click(screen.getByTestId('project-next'));
    expect(screen.getByRole('heading', { name: 'Quel genre de jeu ?' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: /Jeu de rôle/ }));
    await userEvent.click(screen.getByTestId('project-next'));
    expect(screen.getByRole('heading', { name: 'Sur quelle plateforme ?' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('radio', { name: /Consoles/ }));
    await userEvent.click(screen.getByTestId('project-next'));
    await userEvent.click(screen.getByRole('radio', { name: /Sport/ }));
    // Le public parle de joueurs, et le modèle conseillé pour un jeu porte une étoile.
    await userEvent.click(screen.getByTestId('project-next'));
    expect(screen.getByRole('heading', { name: 'Pour quels joueurs ?' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Joueurs hardcore/ })).toBeInTheDocument();
    // Le modèle économique parle aussi la langue du jeu vidéo.
    await userEvent.click(screen.getByTestId('project-next'));
    expect(screen.getByRole('radio', { name: /Achats en jeu/ })).toBeInTheDocument();
    // La fiche du projet suit les choix.
    const sheet = screen.getByRole('complementary');
    expect(sheet).toHaveTextContent('Jeu vidéo');
    expect(sheet).toHaveTextContent('Sport');
    expect(sheet).toHaveTextContent('Jeu de rôle');
    expect(sheet).toHaveTextContent('Consoles');
    // Dernière étape : le nom, puis le lancement.
    await userEvent.click(screen.getByTestId('project-step-name'));
    expect(
      screen.getByRole('heading', { name: 'Comment s’appelle ton studio ?' }),
    ).toBeInTheDocument();
    const name = screen.getByTestId('project-name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Les Licornes');
    expect(sheet).toHaveTextContent('Les Licornes');
    expect(screen.getByTestId('project-start')).toBeEnabled();
  });

  it('ouvre les options depuis le menu, sans les actions de partie', async () => {
    mockApi({});
    render(<App />);
    await userEvent.click(await screen.findByRole('button', { name: /Options/ }));
    expect(screen.getByRole('heading', { level: 1, name: 'Options' })).toBeInTheDocument();
    expect(screen.getByText('Qualité graphique')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Quitter la partie' })).not.toBeInTheDocument();
  });

  it('affiche l’erreur renvoyée par le retour GitHub', async () => {
    window.history.pushState(null, '', '/?authError=OAUTH_FAILED');
    mockApi({});
    render(<App />);

    // L'erreur ouvre d'elle-même la fenêtre de connexion.
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'GitHub ne nous a pas laissés entrer',
    );
    expect(screen.getByRole('dialog', { name: 'Compte' })).toBeInTheDocument();
    expect(window.location.search).toBe('');
  });
});
