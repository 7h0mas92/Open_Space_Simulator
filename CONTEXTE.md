# Contexte de passation

> **Dernière mise à jour : 2 décembre 2026**, par Claude (projet de Thomas) : **dossier PDF complet du projet** (46 pages : guide de démo, vidéo `docs/demo/`, cahier des charges face au réalisé, part de l'IA, métriques ; le jeu, toutes les fonctionnalités, la réalisation, les difficultés et leurs solutions, l'installation, le déploiement et les pistes ; dans les fichiers du projet Claude, `dossier/Open_Space_Simulator_2026-dossier-complet.pdf`, pas dans le dépôt ; doc seulement). Avant : **cache Vercel** : plus de cache d'un an sur `/assets/*` (un 404 pendant un déploiement donnait un écran noir). Avant : **mise en production du correctif** (#194, merge commit `4874bf6`) : la fenêtre Compte passait sous le choix du mode depuis le fond animé (z-index, `ui/menu.css`, #193). Avant : **mise en production du fond animé** (#192, merge commit `772fbd2`). Avant : **fond animé du menu principal** (New York ou mur de code en Canvas 2D, tiré au hasard à chaque chargement, #191 vers `develop`). Avant : **mise en production du 2 décembre** (#188, merge commit `4aa52cb` : refonte UX/UI #180-#187, création du projet #176, #178, #186, correctifs #171-#177). Avant : **choix propres à chaque produit** dans la création du projet (genre et plateforme pour un jeu, usage et stores pour une app, etc. ; chaque étape reformulée par produit ; assistant en 10 étapes, #186 validée par Thomas et fusionnée dans `develop`). Avant : refonte UX/UI de tout le jeu : refonte terminée en 6 PR (#180 tokens, #181 HUD, #182 panneaux et Kanban, #183 équipe et économie, #184 menus et méta, #185 écrans de scène et accessibilité), toutes fusionnées dans `develop`. Avant : **création du
> projet de A à Z** (assistant en 8 étapes : produit, thème, public, modèle, stratégie, technique,
> premier dev, nom ; #178, validée par Thomas sur la preview et fusionnée dans `develop`). Avant : choix du
> **type de projet et du thème** en début de partie (#176). Avant :
> coffre Obsidian généré depuis la doc (`scripts/obsidian-vault.py`). Avant : **mise en production**
> de la doc découpée (#169, merge commit `b9eda92`). Avant : doc découpée en
> fichiers par thème (`docs/`, index dans `CLAUDE.md`). Avant : **mise en production** de
> `develop` dans `main` (#166, merge commit `47a1a72`, T6), arbre R&D des
> objets étendu à tous les modes (#165), Kanban adapté à la
> taille et au rythme de l'équipe (#164), curseur « Musique »
> réparé sur iPhone et iPad (#163, volume par Web Audio), voitures (7 modèles)
> et décorations de saison refaites (#162), arbre R&D des
> objets (T4, #160), levées de fonds lisibles (#161), histoire en 5 actes (#157, #159) ;
> plus tôt, modèle économique (#151), clients B2B (#153) et support client
> (#154) de Melvin, panneau « 💶 Business ».

Ce fichier sert de relais entre **Thomas** (`7h0mas92`) et **Melvin** (`melvinvallot`), et entre
leurs sessions Claude respectives. Il dit où en est le projet, ce qui est en cours, ce qui attend
une décision et comment on travaille. Le cahier des charges est dans
[`docs/cahier-des-charges/`](docs/cahier-des-charges/), la liste détaillée de tout ce qui est
livré dans [`docs/etat/`](docs/etat/) (un fichier par thème) ; l'index « quel fichier lire pour
quel fil » est dans [`CLAUDE.md`](CLAUDE.md), la doc technique dans [`README.md`](README.md).

## Règle : mettre ce fichier à jour à la fin de chaque travail

À la fin de chaque fil de discussion ou de chaque PR (humain ou Claude, Thomas ou Melvin) :

1. Mettre à jour la date et le dernier commit en haut du fichier.
2. Mettre à jour [Travaux en cours](#travaux-en-cours) et
   [En attente d'une décision](#en-attente-dune-décision) (ajouter, déplacer, supprimer).
3. Ajouter une ligne en haut du [Journal des passations](#journal-des-passations) : date, qui,
   PR, ce qui a changé, ce que l'autre doit savoir.
4. Si une nouvelle convention est née (graine à part, champ d'état, test imposé…), l'ajouter dans
   [`docs/dev/conventions.md`](docs/dev/conventions.md).
5. Ajouter la fonctionnalité livrée dans le bon fichier de [`docs/etat/`](docs/etat/).
   Garder le journal court : les lignes de plus d'une semaine vont dans
   [`docs/historique.md`](docs/historique.md).
6. Le faire dans la même PR que la fonctionnalité, ou dans la PR `docs:` qui met à jour
   `docs/etat/` et `README.md` juste après.

Ne jamais écrire de secret ici (clé d'API, mot de passe de production, jeton). Les seuls
identifiants cités sont ceux de développement local, déjà publics dans le dépôt.

---

## Sommaire

1. [En une minute](#en-une-minute)
2. [Travaux en cours](#travaux-en-cours)
3. [En attente d'une décision](#en-attente-dune-décision)
4. [Qui fait quoi et comment](#qui-fait-quoi-et-comment)
5. [Où sont les choses, installation, conventions](#où-sont-les-choses-installation-conventions)
6. [Journal des passations](#journal-des-passations)
7. [Prompt de reprise pour Claude Code](#prompt-de-reprise-pour-claude-code)

---

## En une minute

- **Projet** : « Open Space Simulator 2026 », jeu de gestion de startup en 3D low-poly
  isométrique dans le navigateur (projet de 3e année de Bachelor développement web, soutenance
  prévue). Pitch : « Ta startup a levé 2 millions. Tu as 18 mois avant que tout explose. »
- **État** : les 12 étapes du plan sont livrées, plus une centaine d'ajouts validés (PR #1 à
  #119, toutes fusionnées, **aucune PR ouverte** au 13 octobre). La liste complète est dans
  `docs/etat/` (un fichier par thème).
- **Jeu en ligne avec comptes** (Vercel, redéployé à chaque fusion dans `main`) :
  https://open-space-simulator.vercel.app, serveur Render `https://oss-server-e90i.onrender.com`
  (endormi après 15 min sans visite, ~50 s au réveil), base Supabase `open-space-simulator`.
  Version invité seule : https://7h0mas92.github.io/Open_Space_Simulator/
- **Langue** : tout est en français (code commenté, commits, PR, échanges) ; le jeu est en FR et
  EN.

## Travaux en cours

| Sujet                                               | Qui             | État                                             |
| --------------------------------------------------- | --------------- | ------------------------------------------------ |
| Mode **Histoire** (campagne en chapitres)           | Thomas + Claude | Fusionné le 2 novembre (PR #122)                 |
| Mode **Carrière** (reproduire de grandes réussites) | Thomas + Claude | Fusionné (#121), réintégré dans `develop` (T1)   |
| Mode **illimité** et classement des entreprises     | Melvin + Claude | Fusionné dans `develop` le 2 novembre (PR #135)  |
| Offres internet et température des salles (#129)    | Melvin + Claude | Fusionné dans `develop` le 2 novembre (PR #129)  |
| Hall d'entrée, accueil et sécurité (#134)           | Melvin + Claude | Fusionné dans `develop` le 2 novembre            |
| Remettre `main` dans `develop` (T1)                 | Thomas + Claude | Fusionné dans `develop` le 2 novembre (PR #148)  |
| **Base de données sur Supabase** (production)       | Thomas + Claude | Fusionné le 2 novembre (PR #138)                 |
| **Arbre de compétences** des devs (T3)              | Thomas + Claude | PR #150 fusionnée dans `develop`                 |
| Voitures (7 modèles) et décorations de saison       | Thomas + Claude | Fusionnée dans `develop` le 3 novembre (PR #162) |
| Création du projet de A à Z (assistant en 8 étapes) | Thomas + Claude | Fusionnée dans `develop` le 2 décembre (PR #178) |
| Choix propres à chaque produit (10 étapes)          | Thomas + Claude | Fusionnée dans `develop` le 2 décembre (PR #186) |
| Histoire en 5 actes, rivaux (T2)                    | Thomas + Claude | #157 et #159 fusionnées le 3 novembre            |
| Levées de fonds cohérentes avec l'affichage         | Thomas + Claude | Fusionnée dans `develop` le 3 novembre (#161)    |
| Arbre R&D des objets (T4)                           | Thomas + Claude | Fusionnée dans `develop` le 3 novembre (PR #160) |
| Arbre R&D dans tous les modes                       | Thomas + Claude | Fusionnée dans `develop` le 3 novembre (#165)    |
| **Mise en production** `develop` → `main` (T6)      | Thomas + Claude | Dernière : 2 décembre (#188, merge commit)       |
| Congés, rétrospective, team building (T5)           | Thomas + Claude | Fusionné le 2 novembre en une PR (#156)          |
| Économie : modèle, B2B, support (M3)                | Melvin + Claude | Fusionné dans `develop` le 3 novembre            |
| Économie : marketing (M3)                           | Melvin          | Idée, rien de codé                               |
| Type de projet et thème en début de partie          | Thomas + Claude | Fusionnée dans `develop` le 2 décembre (PR #176) |
| **Refonte UX/UI** de tout le jeu (6 étapes)         | Thomas + Claude | Terminée (#180-#185 dans `develop`)              |

**Partage du 2 novembre** : Melvin garde les abonnements, le bureau et l'économie ; Thomas prend la
progression et la vie de l'équipe. Détail, dépendances, fichiers à éviter et prompts prêts à coller
dans [`docs/PASSATION-THOMAS.md`](docs/PASSATION-THOMAS.md).

**Mode Histoire** (choix de Thomas, idée n°1) : 4 chapitres (Garage, Seed, Série A, Licorne),
10 missions courtes avec un point de départ, des objectifs, des contraintes et une durée en
sprints (`packages/shared/src/story/campaign.ts`). Chaque mission réussie ouvre la suivante et
débloque une récompense **nouvelle** (2 papiers peints, 2 sols, 2 couleurs, 2 objets, 2 bonus de
départ : `packages/shared/src/story/rewards.ts`) : aucun objet existant n'a été retiré des
autres modes. Équilibrage : `pnpm balance:story`.

**Mode Carrière** (PR #121, fusionné le 2 novembre) : 8 légendes jamais nommées
(Pépin Computer, Matelas & Céréales, Rembobine, MicroMou, Trombinoscope, Orénoque, Centillion,
Ampère Motors), chacune avec son départ et 4 jalons, étoiles à la fin. Détail dans `docs/etat/modes.md`.
Pas de récompense du mode Histoire en Carrière (hors `UNLOCK_MODES`), pour que chaque légende
se joue pareil pour tous. Migration Prisma `20261102090000_career_mode`, après celle du mode Histoire.

**Proposition à valider pour les deux modes** : les objets débloqués sont utilisables en Normal,
Facile, Illimité et dans les modes défi, **jamais en Daily** (pour garder le Daily, les classements et le
rejeu anti-triche du serveur équitables). Déblocages gardés sur le compte, et en local pour les
invités. C'est ce que fait le mode Histoire (`UNLOCK_MODES` dans `packages/shared/src/game.ts`).

## En attente d'une décision

- **GitHub Actions** : bloqué du 13 octobre au 2 novembre (jobs arrêtés en 3 secondes, sans
  runner). Le 2 novembre, les jobs démarrent de nouveau sur des runners ; vérifier quand même en
  local avant de fusionner. Les modes Histoire (`STORY`) et Carrière (`CAREER`) sont dans
  `GAME_MODES` ; un nouveau mode doit les garder (`STORY` hors `MENU_MODES` et `UNLOCK_MODES`,
  `CAREER` hors `UNLOCK_MODES` et dans `GLOBAL_EXCLUDED_MODES`).

- **Mode Carrière (PR #121, fusionné)** : les jalons ont été calibrés
  avec les bots de `pnpm balance` (Pépin et Matelas faciles, Centillion, Orénoque et Ampère
  durs) ; à ajuster si Thomas les trouve trop durs ou trop faciles en jouant.
- **Carrière hors du classement global** (choix fait en réintégrant `main`, à confirmer par
  Thomas) : chaque légende part d'une trésorerie différente, donc la Carrière a son onglet mais
  ne se mélange plus au Normal dans le classement global (`GLOBAL_EXCLUDED_MODES`).
- **Succès « Décaféiné »** (5 jours sans café, `packages/shared/src/meta/achievements.ts`) :
  depuis le télétravail automatique, il ne se débloque plus que dans ~1 % des parties (contre
  ~20 % avant). Proposition : réduire un peu le café livré par la cuisine. Thomas n'a pas tranché
  (question du 8 octobre) ; ne rien changer sans son accord.
- **Connexion GitHub** (action de Thomas, étapes dans le README, section Déploiement) : les
  comptes email + mot de passe marchent en ligne depuis le 2 novembre. Reste l'OAuth App GitHub
  (callback `https://open-space-simulator.vercel.app/api/auth/github/callback`), puis
  `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` sur Render ; facultatif : `ANTHROPIC_API_KEY` pour
  le Slack IA.
- **Effets sonores et ambiance** : le lecteur Howler est prêt mais `SOUND_FILES` est vide dans
  `packages/client/src/audio/manifest.ts`. Les musiques (7 MP3 dans
  `packages/client/public/assets/music/`) et les bruits de clavier et de souris sont faits.
  Thomas fournit ses propres sons (pas de Kenney) ; noms prévus : `musique`→`music`,
  `ambiance`→`keyboard`, `clic`→`click`, `succes`→`success`, `erreur`→`error`, `alarme`→`alarm`,
  `argent`→`cash`, `niveau`→`levelUp`. Les convertir en MP3 avant de les commiter.

---

## Qui fait quoi et comment

- **Thomas** (`7h0mas92`, propriétaire du dépôt) travaille avec Claude dans un projet Claude :
  une demande = un fil = une branche `claude/…` = une PR. Il valide chaque PR (« je valide »,
  « parfait », « vas-y ») avant que Claude la fusionne.
- **Melvin** (`melvinvallot`) travaille avec son propre Claude, hors du projet de Thomas. Il a
  fusionné les PR #37 à #119 (9 au 11 octobre). Son rythme : une PR `feat:` ou `fix:`, puis une
  petite PR `docs:` qui met à jour `docs/etat/`, `CONTEXTE.md` et `README.md`.
- **Branches** : tout le travail part de `develop` et y revient par une PR ; `main` ne reçoit
  que les PR `develop` → `main` validées par Thomas et Melvin (détail dans `CLAUDE.md`, section
  « BRANCHES », et dans le README, section « Branches et contributions »).
- **Avant de commencer** : `git pull` sur `develop`, lire le haut de ce fichier et le journal, puis
  vérifier les PR ouvertes de l'autre pour éviter de toucher aux mêmes fichiers.

Règles fixées par Thomas (à respecter par tout le monde) :

1. Livrer une version jouable, résumer, expliquer comment tester, **attendre la validation**
   avant de fusionner.
2. PR avec « Before: / After: / How », captures desktop (1440 px) et mobile (375 px), CI verte.
3. PR vers `develop`, squash merge ; intégrer `develop` d'abord si d'autres PR sont passées.
   Mise en production : PR `develop` → `main` en merge commit, après les tests de Thomas et
   Melvin. Un correctif urgent va sur `main`, puis `main` est fusionnée dans `develop`.
4. Après chaque fusion : mettre à jour `docs/etat/<thème>.md` (état d'avancement), `README.md` **et ce
   fichier**.
5. Commits conventionnels en français (`feat:`, `fix:`, `docs:`…), vérifiés par husky +
   commitlint ; lignes du corps ≤ 100 caractères.
6. Ne jamais inventer un nom de fichier d'asset (partir de `ls -R`) ; un modèle manquant devient
   une forme Three.js notée dans les « assets manquants » (page Crédits + README).
7. Ne jamais retirer une fonctionnalité sans l'accord de Thomas ; proposer une meilleure solution
   technique avant de l'appliquer.
8. Responsive obligatoire : 375, 768, 1024, 1440 px, portrait et paysage, cibles tactiles
   ≥ 44 px.
9. Aucun secret dans le dépôt ni dans les messages.
10. Pas de marque, de personnage ni de logo protégé (MacBook « sans logo », écouteurs génériques,
    super-héros inventés, et maintenant entreprises jamais nommées en mode Carrière).

## Où sont les choses, installation, conventions

Déplacés dans des fichiers à part pour ne lire que ce qu'il faut :

- Où sont les choses, installer et lancer : [`docs/dev/installer.md`](docs/dev/installer.md)
- Conventions techniques et pièges connus : [`docs/dev/conventions.md`](docs/dev/conventions.md)
- Anciennes passations et historique des PR : [`docs/historique.md`](docs/historique.md)

---

## Journal des passations

Le plus récent en haut. Une ligne par travail terminé.

| Date  | Qui             | PR         | Ce qui a changé / à savoir                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----- | --------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 02/12 | Claude (Thomas) | (cette PR) | **Dossier PDF complet du projet** pour la soutenance (46 pages) et **vidéo de démo** (`docs/demo/demo-open-space-simulator.mp4`, 2 min 26, visite en images) : guide de démo, avant/après, cahier des charges face au réalisé (55 exigences), répartition et part de l'IA, couverture (simulation 94,5 %) et Lighthouse (accessibilité 100), glossaire ; jeu, fonctionnalités, stack et architecture, déploiement, méthode (develop → main, Thomas et Melvin, Claude), 14 difficultés et leurs solutions, installation, pistes. Rangé dans les fichiers du projet Claude (`dossier/`), sans aucun mot de passe. À refaire si de grosses fonctionnalités arrivent avant la soutenance.                                                                                                                                                                                                                   |
| 02/12 | Claude (Thomas) | (cache)    | **Écran noir possible après un déploiement** : `vercel.json` mettait `immutable` d'un an sur `/assets/*`, 404 compris. Règle retirée, test `vercel-config.test.ts`, piège noté dans `docs/dev/conventions.md`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| 02/12 | Claude (Thomas) | #193, #194 | **Menu : fenêtres superposées** (signalé par Thomas en prod, corrigé et remis en prod le soir même, merge commit `4874bf6`, CI complète e2e compris) : la règle `.home > :not(.home-backdrop) { z-index: 1 }` du fond animé mettait l'en-tête (et sa fenêtre Compte) sous le choix du mode. Remplacée par `isolation: isolate` + fond en `z-index: -1`. Test e2e de régression ajouté.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| 02/12 | Claude (Thomas) | #191       | **Fond animé du menu principal** : New York du soir à la nuit ou mur de code, en Canvas 2D, tiré au hasard à chaque chargement (`ui/menu/backdrop/`). Respecte « Réduire les animations » (image fixe), 30 images/s, pause onglet caché. Thomas a retenu ces 2 scènes parmi 12 maquettes.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 02/12 | Claude (Thomas) | #188       | **Mise en production** `develop` → `main` (merge commit `4aa52cb`) : refonte UX/UI, création du projet de A à Z avec choix par produit, onglet Locaux, correctifs. Testé par Thomas et Melvin, CI verte (e2e compris). Aucune migration.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| 02/12 | Claude (Thomas) | #186       | **Création du projet selon le produit** : deux étapes nouvelles dont les choix dépendent du produit (genre et plateforme pour un jeu, usage et stores pour une app, site et acquisition pour le web, cible et vente pour un SaaS, produit d'IA et modèle pour l'IA ; 4 ou 5 options chacune, `PROJECT_FOCUSES` / `PROJECT_CHANNELS`). Public et technique renommés selon le produit, badge « ★ Conseillé » par produit, titres du Kanban propres à chaque choix. Graine : deux chiffres en plus (index des choix), anciennes graines lisibles. Puis chaque étape (thème, public, modèle, stratégie, technique, premier dev, nom) reformulée pour chacun des 5 produits (`project.*ByType` dans les traductions).                                                                                                                                                                                        |
| 02/12 | Claude (Thomas) | #185       | **Refonte UX/UI, étape 6 (écrans de scène, accessibilité)** : contrastes AA vérifiés, « Réduire les animations » appliqué aux animations CSS (`ui/App.tsx`, `ui/styles.css`). Fin de la refonte.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| 02/12 | Claude (Thomas) | #184       | **Refonte UX/UI, étape 5 (menus et méta)** : `<progress>` stylé dans `ui/styles.css` (succès, Histoire), statut des succès sans italique, segments sans retour à la ligne (CSS seulement).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 02/12 | Claude (Thomas) | #183       | **Refonte UX/UI, étape 4 (équipe et économie)** : l'équipe avant le team building, sorties indisponibles sans le détail des horaires, tuiles de Locaux alignées à gauche (CSS + ordre dans `team/Team.tsx`).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| 02/12 | Claude (Thomas) | #182       | **Refonte UX/UI, étape 3 sur 8 (panneaux et Kanban)** : en-tête de panneau épuré, aides en petit, cartes du Kanban compactes (CSS seulement).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| 02/12 | Claude (Thomas) | #181       | **Refonte UX/UI, étape 2 sur 8 (HUD)** : icônes Lucide (`ui/components/icons.tsx`, dépendance `lucide-react` 1.73) pour le HUD, le dock, les en-têtes de panneau et Locaux ; nom de la startup en tête du HUD ; six jauges sur une ligne sur téléphone ; plus aucun libellé coupé de 375 à 1440 px (deux lignes de 1024 à 1279 px). Règle « Icônes de l'interface » dans `docs/dev/conventions.md`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| 02/12 | Claude (Thomas) | #180       | **Refonte UX/UI, étape 1 sur 8 (fondations)** : design tokens « Bureau de nuit » dans `ui/styles.css` (couleurs, 10 tailles de texte, rayons, ombres, espacements), plus de couleurs ni de tailles en dur dans `game.css`, `meta.css`, `menu.css` ; titres en Bricolage Grotesque (`@fontsource-variable`) ; boutons avec survol et bouton principal en touche de clavier. Règle dans `docs/dev/conventions.md` (« Design tokens »). Étapes suivantes : HUD, panneaux et Kanban, équipe, Business, menus, écrans de scène, accessibilité.                                                                                                                                                                                                                                                                                                                                                               |
| 02/12 | Claude (Thomas) | #178       | **Création du projet de A à Z** : l'écran « Créer ton projet » devient un assistant en 8 étapes (barre d'étapes à icônes, navigation collée en bas, fiche en carte d'identité avec bilan en barres, repliable sur mobile). Nouveaux choix écrits dans la graine (`project:<type>-<thème>-<5 lettres>:…`, l'ancien format reste lisible) : public (grand public, entreprises, niche), modèle économique (fixe la tarification de départ), stratégie (croissance, équilibre, rentabilité, qualité : utilisateurs, dépenses, dette, stabilité, mélange des tâches), technique (éprouvée, moderne, dernier cri : dette, stabilité, hype, bugs et infra) et premier dev (métier de la première recrue). Le nom de la startup est libre (`companyName` dans l'état, 32 caractères ; les classements gardent le nom tiré de la graine). Choix par défaut neutres : parties sans projet identiques au bit près. |
| 30/11 | Claude (Thomas) | (cette PR) | Coffre Obsidian `VAULT/OSS` généré depuis la doc par `python3 scripts/obsidian-vault.py` (`VAULT/` ignoré par git). `docs/` reste la source : après une mise à jour de la doc, relancer le script.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 02/12 | Claude (Thomas) | #177       | CI : le job e2e (Playwright) tourne sur `ubuntu-24.04` ; Playwright 1.56 refusait d'installer Chromium sur `ubuntu-latest` (26.04), le job échouait avant le premier test.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| 02/12 | Claude (Thomas) | #176       | **Type de projet en début de partie** : écran « Nouveau projet » (produit : app mobile, jeu vidéo, site web, SaaS B2B, IA ; thème : santé, finance, éducation, food, voyage, écologie, réseau social, sport) avant les modes Facile, Normal, Hardcore, Stagiaires, Défi 3 sprints et Illimité. Écrit dans la graine (`project:<type>-<thème>:…`, `shared/sim/project.ts`) : le serveur le rejoue sans changer l'API. Effets : mélange des tâches de code, titres du Kanban, croissance, départs, revenu par utilisateur, contrats B2B, hébergement, hype de fond. Sans projet (Daily, Carrière, Histoire, vieilles parties) : profil neutre, parties identiques au bit près.                                                                                                                                                                                                                            |

Lignes plus anciennes : [`docs/historique.md`](docs/historique.md).

## Prompt de reprise pour Claude Code

Claude Code lit `CLAUDE.md` tout seul. Pour reprendre, commencer la session par :

```text
Lis CLAUDE.md et CONTEXTE.md, puis seulement les fichiers de docs/ que l'index de CLAUDE.md
indique pour ce sujet. Fais un git pull sur develop, regarde les PR ouvertes,
puis lance pnpm lint, pnpm typecheck et pnpm test pour vérifier que tout est vert. Respecte les
règles de CONTEXTE.md (français, une PR par demande, captures desktop et mobile, CI verte,
validation avant fusion, jamais le RNG de la partie, aucun secret). À la fin du travail, mets à
jour CONTEXTE.md (en-tête, travaux en cours, journal), le fichier de docs/etat/ du thème et le
README.
```
