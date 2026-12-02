import type { ProjectTheme, ProjectType, TaskType } from '@oss/shared';

/** Titre de tâche : paire [français, anglais]. */
type TitlePair = readonly [string, string];
type TitlesByType = Record<TaskType, readonly TitlePair[]>;

/**
 * Titres des tâches de code propres au type de produit choisi en début de partie. Ils se
 * mêlent aux titres habituels (voir `pickTaskTitle`) : une application mobile parle de
 * stores et de notifications, un jeu de niveaux et de boss, une IA de GPU.
 */
export const PROJECT_TYPE_TITLES: Record<ProjectType, TitlesByType> = {
  app: {
    FEATURE: [
      ['Écran d’accueil en glisser-balayer', 'Swipeable home screen'],
      ['Notifications push « Tu nous manques »', '"We miss you" push notifications'],
      ['Connexion par empreinte digitale', 'Fingerprint sign-in'],
      ['Widget pour l’écran verrouillé', 'Lock screen widget'],
      ['Mode tablette (enfin)', 'Tablet layout (finally)'],
    ],
    REFACTO: [
      ['Fusionner le code iOS et Android', 'Merge the iOS and Android code'],
      ['Alléger l’appli sous les 100 Mo', 'Get the app under 100 MB'],
      ['Ranger les 340 écrans du storyboard', 'Tidy up the 340-screen storyboard'],
    ],
    BUGFIX: [
      ['Crash au démarrage sur les vieux téléphones', 'Launch crash on old phones'],
      ['Le clavier cache le bouton Valider', 'The keyboard hides the Submit button'],
      ['La batterie fond quand l’appli est ouverte', 'Battery drains while the app is open'],
      ['Mise en page cassée sur écran pliable', 'Layout broken on foldable screens'],
    ],
    INFRA: [
      ['Publier la mise à jour sur les deux stores', 'Ship the update to both app stores'],
      ['Pipeline de build mobile automatique', 'Automated mobile build pipeline'],
      ['Tests sur 30 modèles de téléphones', 'Tests on 30 phone models'],
    ],
  },
  game: {
    FEATURE: [
      ['Nouveau niveau : la grotte de cristal', 'New level: the crystal cave'],
      ['Mode multijoueur en ligne', 'Online multiplayer mode'],
      ['Boss final avec trois phases', 'Three-phase final boss'],
      ['Personnalisation du personnage', 'Character customisation'],
      ['Saison 2 du passe de combat', 'Battle pass season 2'],
    ],
    REFACTO: [
      ['Réécrire le moteur de collisions', 'Rewrite the collision engine'],
      ['Découper le script « GameManager »', 'Split the "GameManager" script'],
      ['Compresser les textures en 4K', 'Compress the 4K textures'],
    ],
    BUGFIX: [
      ['Le héros traverse les murs', 'The hero walks through walls'],
      ['Duplication d’objets en ouvrant deux coffres', 'Item duplication by opening two chests'],
      ['Chute à 12 images par seconde au niveau 3', 'Drop to 12 frames per second in level 3'],
      ['Le boss reste bloqué dans le décor', 'The boss gets stuck in the scenery'],
    ],
    INFRA: [
      ['Serveurs de jeu pour le lancement', 'Game servers for launch day'],
      ['Matchmaking qui tient 100 000 joueurs', 'Matchmaking for 100,000 players'],
      ['Anti-triche côté serveur', 'Server-side anti-cheat'],
    ],
  },
  web: {
    FEATURE: [
      ['Refonte de la page d’accueil', 'Home page redesign'],
      ['Panier qui se souvient de tout', 'A cart that remembers everything'],
      ['Blog avec commentaires', 'Blog with comments'],
      ['Formulaire de contact qui marche', 'A contact form that works'],
      ['Version accessible au clavier', 'Keyboard-accessible version'],
    ],
    REFACTO: [
      ['Migrer le CSS vers des variables', 'Move the CSS to custom properties'],
      ['Supprimer les 14 versions du menu', 'Delete the 14 versions of the menu'],
      ['Passer les pages en rendu serveur', 'Switch the pages to server rendering'],
    ],
    BUGFIX: [
      ['Le site déborde sur mobile', 'The site overflows on mobile'],
      ['Le bouton Payer ne réagit qu’au 2e clic', 'The Pay button only works on the 2nd click'],
      ['Les images chargent en 8 secondes', 'Images take 8 seconds to load'],
      ['Le bandeau de cookies revient sans cesse', 'The cookie banner keeps coming back'],
    ],
    INFRA: [
      ['Mettre un cache devant le site', 'Put a cache in front of the site'],
      ['Référencement : plan du site et balises', 'SEO: sitemap and meta tags'],
      ['Certificat HTTPS qui se renouvelle seul', 'Self-renewing HTTPS certificate'],
    ],
  },
  saas: {
    FEATURE: [
      ['Tableau de bord pour les managers', 'Dashboard for managers'],
      ['Connexion unique pour les entreprises', 'Single sign-on for companies'],
      ['Gestion des rôles et des droits', 'Roles and permissions'],
      ['Export des factures en masse', 'Bulk invoice export'],
      ['Journal d’audit pour les clients', 'Audit log for customers'],
    ],
    REFACTO: [
      ['Séparer les données de chaque client', 'Isolate each customer’s data'],
      ['Nettoyer les 60 options cachées', 'Clean up the 60 hidden settings'],
      ['Versionner l’API publique', 'Version the public API'],
    ],
    BUGFIX: [
      ['Un client voit les factures d’un autre', 'A customer sees someone else’s invoices'],
      ['Les fuseaux horaires décalent les rendez-vous', 'Time zones shift the appointments'],
      ['L’import CSV refuse les accents', 'CSV import rejects accented letters'],
    ],
    INFRA: [
      ['Disponibilité garantie à 99,9 %', '99.9% uptime guarantee'],
      ['Sauvegardes chiffrées chaque nuit', 'Encrypted nightly backups'],
      ['Préparer l’audit de sécurité', 'Prepare the security audit'],
      ['Un serveur dédié pour le gros client', 'A dedicated server for the big customer'],
    ],
  },
  ai: {
    FEATURE: [
      ['Assistant qui répond en langage naturel', 'Natural language assistant'],
      ['Résumé automatique des documents', 'Automatic document summaries'],
      ['Génération d’images à la demande', 'On-demand image generation'],
      ['Mode « explique ton raisonnement »', '"Explain your reasoning" mode'],
    ],
    REFACTO: [
      ['Ranger les 200 versions du prompt', 'Sort out the 200 prompt versions'],
      ['Réentraîner sur des données propres', 'Retrain on clean data'],
      ['Factoriser le pipeline de données', 'Refactor the data pipeline'],
    ],
    BUGFIX: [
      ['Le modèle invente des sources', 'The model makes up sources'],
      ['Le chatbot répond en latin', 'The chatbot answers in Latin'],
      ['Réponses trop polies pour être utiles', 'Answers too polite to be useful'],
    ],
    INFRA: [
      ['Louer plus de cartes graphiques', 'Rent more graphics cards'],
      ['File d’attente des requêtes au modèle', 'Model request queue'],
      ['Refroidir la salle des GPU', 'Cool down the GPU room'],
      ['Mettre en cache les réponses fréquentes', 'Cache frequent answers'],
      ['Surveiller la facture de calcul', 'Monitor the compute bill'],
    ],
  },
};

/** Titres propres au thème : ils parlent du domaine du produit, quel que soit son type. */
export const PROJECT_THEME_TITLES: Record<ProjectTheme, TitlesByType> = {
  health: {
    FEATURE: [
      ['Prise de rendez-vous chez le médecin', 'Doctor appointment booking'],
      ['Rappel de prise de médicaments', 'Medication reminders'],
    ],
    REFACTO: [['Isoler les données de santé', 'Isolate health data']],
    BUGFIX: [['Le podomètre compte les trajets en voiture', 'The step counter counts car rides']],
    INFRA: [['Hébergement certifié données de santé', 'Certified health data hosting']],
  },
  finance: {
    FEATURE: [
      ['Virement instantané entre amis', 'Instant transfers between friends'],
      ['Graphique des dépenses du mois', 'Monthly spending chart'],
    ],
    REFACTO: [['Arrondis au centime près partout', 'Round to the cent everywhere']],
    BUGFIX: [['Le solde affiche −0,00 €', 'The balance shows −€0.00']],
    INFRA: [['Détection des paiements frauduleux', 'Fraudulent payment detection']],
  },
  education: {
    FEATURE: [
      ['Quiz de révision quotidiens', 'Daily revision quizzes'],
      ['Espace parents et professeurs', 'Parents and teachers area'],
    ],
    REFACTO: [['Ranger les cours par niveau', 'Sort the courses by level']],
    BUGFIX: [['Les élèves trichent avec le bouton Retour', 'Students cheat with the Back button']],
    INFRA: [['Tenir la rentrée de septembre', 'Survive the September back-to-school rush']],
  },
  food: {
    FEATURE: [
      ['Suivi de la livraison en direct', 'Live delivery tracking'],
      ['Recettes avec ce qu’il reste au frigo', 'Recipes from what’s left in the fridge'],
    ],
    REFACTO: [['Unifier les 3 façons d’écrire « pâtes »', 'Unify the 3 spellings of "pasta"']],
    BUGFIX: [['La pizza arrive avant la commande', 'The pizza arrives before the order']],
    INFRA: [['Tenir le pic du vendredi soir', 'Handle the Friday night peak']],
  },
  travel: {
    FEATURE: [
      ['Carte des voyages partagée', 'Shared trip map'],
      ['Alerte quand le prix du billet baisse', 'Alert when the ticket price drops'],
    ],
    REFACTO: [['Gérer les fuseaux horaires une bonne fois', 'Handle time zones once and for all']],
    BUGFIX: [['Le vol part avant d’avoir décollé', 'The flight leaves before take-off']],
    INFRA: [['Tenir les départs en vacances', 'Handle the holiday rush']],
  },
  green: {
    FEATURE: [
      ['Calcul de l’empreinte carbone', 'Carbon footprint calculator'],
      ['Défi « zéro déchet » entre amis', '"Zero waste" challenge with friends'],
    ],
    REFACTO: [['Alléger les pages (moins de CO₂)', 'Lighter pages (less CO₂)']],
    BUGFIX: [['Le compteur de CO₂ économisé est négatif', 'The CO₂ saved counter is negative']],
    INFRA: [['Serveurs alimentés à l’énergie verte', 'Green-powered servers']],
  },
  social: {
    FEATURE: [
      ['Stories qui disparaissent en 24 h', 'Stories that vanish after 24 h'],
      ['Groupes privés entre amis', 'Private friend groups'],
    ],
    REFACTO: [['Réécrire le fil d’actualité', 'Rewrite the news feed']],
    BUGFIX: [['Les likes se comptent deux fois', 'Likes are counted twice']],
    INFRA: [['Modération des contenus signalés', 'Moderation of reported content']],
  },
  sport: {
    FEATURE: [
      ['Programme d’entraînement sur mesure', 'Custom training plan'],
      ['Classement entre coéquipiers', 'Teammate leaderboard'],
    ],
    REFACTO: [['Unifier kilomètres et miles', 'Unify kilometres and miles']],
    BUGFIX: [['Le GPS place le marathon dans la mer', 'GPS puts the marathon in the sea']],
    INFRA: [['Tenir le direct du match du dimanche', 'Handle the Sunday match live stream']],
  },
};
