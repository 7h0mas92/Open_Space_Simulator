# État d'avancement : Interface, menus, options, back-office, PWA

> Fonctionnalités livrées dans `develop` (anciennement « ÉTAT D'AVANCEMENT » de `CLAUDE.md`). Ajouter une puce ici à chaque fusion. Index : [`CLAUDE.md`](../../CLAUDE.md).

- Fond animé du menu principal (2 décembre, choisi par Thomas parmi 12 maquettes) : à chaque
  chargement, une scène sur deux est tirée au hasard (`Math.random`, jamais le RNG de la
  partie) : New York du soir à la nuit (fenêtres qui s'allument, taxis) ou mur de code (code qui
  défile, badge de CI rouge puis vert, messages de commit). Canvas 2D sans Three.js ni image
  (`ui/menu/backdrop/`), 30 images/s au plus, résolution plafonnée sur téléphone, pause onglet
  caché, image fixe avec « Réduire les animations ». Textes FR et EN dans `menu.backdrop`.
  Le fond passe derrière le menu par `isolation: isolate` sur `.home` et `z-index: -1` (jamais de
  `z-index` sur les enfants, sinon la fenêtre Compte passe sous le choix du mode ; test e2e
  dans `responsive.spec.ts`). Maquettes : https://claude.ai/artifact/7EaKPCqjBUPdQMyUGref2J ; captures : `menu-anime/` des
  fichiers du projet.
- Menu principal refondu ; sans serveur, la fenêtre Connexion explique que les comptes sont
  indisponibles et le jeu reste jouable en invité.
- Interface de jeu refondue : en haut ce qu'on lit (jauges, trésorerie en mois, horloge), en
  bas ce qu'on fait (dock d'actions et commande de l'étape).
- Back-office refondu : tuiles de cartes, filtres combinables, duplication, réactivation,
  nombre de tirages par carte (`GET /api/admin/events` renvoie `draws`).
- Options compactes : Guide du jeu en 3 parties repliables. L'option Slack IA n'apparaît que
  pour un joueur connecté sur un serveur qui a une clé d'API. Débit du Slack limité
  (`packages/client/src/slack/pacing.ts` : 2 messages d'affilée puis 1 toutes les 20 s,
  urgences toujours publiées, IA appelée au plus toutes les 45 s).
- « Continuer » ne propose plus une partie terminée : à la fin, sa sauvegarde automatique est
  effacée (appareil et serveur) et sa date de fin notée ; ses sauvegardes manuelles restent dans
  « Charger une partie » (`saves.markFinished`, `saves.latestResumable` dans
  `client/src/save/saves.ts`). Un Daily rejoué reste proposé.
- Nouvelle partie depuis le menu : avec une partie en cours, l'accueil affiche « Continuer » et,
  dessous, « Nouvelle partie » (mode suggéré : Facile au premier lancement, puis Normal), en plus
  des cartes des modes (`ui/menu/HomeMenu.tsx`). La sauvegarde automatique marche aussi en
  `pnpm dev` : `installGameLifecycle` se rebranche après le double montage de StrictMode.
- Mise à jour du jeu installé (`ui/appUpdate.ts`, PWA en `registerType: 'prompt'`) : après un
  déploiement, la nouvelle version s'applique toute seule au menu, ou au retour au menu si une
  partie est en cours (rien n'est perdu). Recherche d'une mise à jour toutes les 30 min et au
  retour sur l'onglet. Dépendance `workbox-window` ajoutée au client.
- Version du jeu en bas du menu principal (`src/version.ts`, `__APP_BUILD__` écrit par
  `vite.config.ts`) : « Version 0.1.0 · commit · date du build », pour savoir quelle version tourne.

- Raccourcis 1/2/4 (vitesse), K (Kanban), T (équipe) et liste des raccourcis dans les options ; alerte « sprint trop chargé » au Kanban et sur le bouton de lancement ; démo : résultat net et dev du sprint (#171).
- Interface réorganisée : onglet « Locaux » (abonnements, hall, serveurs, ménage, chats) dans le dock, Stats dans la barre du haut, Business en trois onglets (prix, clients, support), catalogue de construction en 4 familles + inventaire.
- Un seul accès par élément : les abonnements (internet, sécurité, ménage…) ne se gèrent plus que dans Locaux > Abonnements ; le hall, les serveurs et les chats ne s'ouvrent plus depuis le catalogue de construction (seulement depuis Locaux) ; le ménage garde son bouton jauge dans la barre du haut et sort de Locaux.
- Pose en construction : l'emprise de l'objet est centrée sous le pointeur (avant, elle partait du coin et débordait d'un côté) et reste dans le bureau (`aimAnchor`, `view/placement.ts`).
- Écran « Nouveau projet » avant une partie Facile, Normal, Hardcore, Stagiaires, Défi 3 sprints
  ou Illimité (`ui/menu/ProjectPage.tsx`) : cartes des 5 produits avec leurs effets chiffrés,
  8 thèmes, résumé du projet, bouton « Au hasard » ; le projet s'affiche en icônes dans le HUD
  sous la phase, et en clair dans son infobulle.
- « Créer ton projet » en assistant de 8 étapes (produit, thème, public, modèle, stratégie,
  technique, premier dev, nom) : barre d'étapes cliquable (icône du choix fait, jauge de
  progression), cartes cochées avec effets chiffrés (▲▼), navigation collée en bas de l'écran,
  idées de nom en un clic. Fiche du projet en carte d'identité avec un bilan en barres (atouts à
  droite, risques à gauche) : collée à droite sur grand écran, bandeau repliable en haut sur
  mobile et tablette. « Tout au hasard » et « Lancer maintenant » à tout moment ; le nom choisi
  s'affiche dans le HUD et l'écran de fin.
- Assistant passé à 10 étapes : après le produit, deux étapes dont le titre, l'aide et les cartes
  changent selon le produit (« Quel genre de jeu ? », « Sur quelle plateforme ? »…). Public et
  technique renommés selon le produit (« Joueurs hardcore », « Modèles récents »), badge
  « ★ Conseillé » sur les choix adaptés au produit. Barre d'étapes défilante en dessous de 1280 px
  (étape active centrée). Le HUD affiche le genre et la plateforme.
- Chaque étape de l'assistant parle la langue du produit (`project.stepsByType`) : titre et aide
  propres (« Comment mènes-tu le studio ? », « Comment factures-tu ton logiciel ? »), modèles
  économiques (« Achats en jeu », « Abonnement par siège »), stratégies (« Accès anticipé »),
  thèmes et rôles du premier dev décrits pour le produit (`pricingByType`, `strategyByType`,
  `themeByType`, `firstHireByType`), idées de nom avec un mot du produit (« … Games », « … Labs »).
  Textes seulement : les effets restent ceux du choix générique.
- Refonte UX/UI, étape 1 (fondations) : design tokens « Bureau de nuit » dans `ui/styles.css`
  (surfaces, texte, accent, couleurs de sens, teintes de catégorie, 10 tailles de texte, rayons,
  ombres, espacements, durées), plus aucune couleur codée en dur hors appli Kanbanana ; titres en
  Bricolage Grotesque hébergée dans le jeu ; boutons avec survol, bouton principal en touche de
  clavier ; élément choisi (onglet, bascule) en fond ambre léger comme l'assistant de projet.
- Refonte UX/UI, étape 2 (HUD) : icônes dessinées Lucide (`ui/components/icons.tsx`, `PanelIcon`,
  `GaugeIcon`) pour les boutons du HUD, du dock, l'en-tête des panneaux et les tuiles de Locaux,
  identiques sur tous les appareils (les emojis restent dans les contenus). Nom de la startup en
  tête du HUD, phase et projet dessous. Téléphone : les six jauges sur une ligne, bande du haut
  de 220 à 174 px. Trésorerie mise en avant. Aucun libellé coupé de 375 à 1440 px : deux lignes
  de 1024 à 1279 px, une bande sans noms de jauges de 1280 à 1439 px, avec noms dès 1440 px.
  Boutons système en deux groupes (suivi, puis sauvegardes, classements, options).
- Refonte UX/UI, étape 3 (panneaux et Kanban) : en-tête de panneau sans dégradé, titre plus grand ;
  textes d'aide plus discrets ; cartes du Kanban plus compactes (titre, bord coloré, assignation
  en petit texte, cibles tactiles de 44 px gardées).
- Refonte UX/UI, étape 4 (équipe et économie) : panneau Équipe qui montre l'équipe avant le team
  building, sorties indisponibles résumées (nom, effet, raison) ; tuiles de Locaux alignées à gauche.
- Refonte UX/UI, étape 5 (menus et méta) : barres de progression aux couleurs du jeu (succès,
  Histoire), statut des succès sur une ligne discrète, choix à deux segments sans retour à la ligne.
- Refonte UX/UI, étape 6 (écrans de scène et accessibilité) : écrans d'événement, Slack et guide
  vérifiés à 375 et 1440 px ; contrastes des tokens vérifiés (AA, 5:1 minimum) ; l'option « Réduire
  les animations » coupe aussi les animations CSS de l'interface (`data-motion` sur `<html>`).
