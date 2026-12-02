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
      ['Fusionner le code des deux plateformes', 'Merge the code of both platforms'],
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

type VariantTitles = Readonly<Record<string, Partial<TitlesByType>>>;

/**
 * Titres propres aux deux choix du produit (genre et plateforme d'un jeu, usage et plateformes
 * d'une app…), rangés par id d'option (`PROJECT_FOCUSES` et `PROJECT_CHANNELS`). Ils se mêlent
 * aux titres du produit et du thème : un RPG parle de quêtes, un jeu sur console de
 * certification, une IA sur l'appareil de modèles compressés.
 */
export const PROJECT_VARIANT_TITLES: Record<ProjectType, VariantTitles> = {
  app: {
    utility: {
      FEATURE: [
        ['Raccourci en un geste depuis l’accueil', 'One-tap shortcut from the home screen'],
        ['Mode hors ligne complet', 'Full offline mode'],
      ],
      BUGFIX: [['Le widget affiche l’heure d’hier', 'The widget shows yesterday’s time']],
    },
    community: {
      FEATURE: [
        ['Fil d’actualité des amis', 'Friends activity feed'],
        ['Réactions en emoji sur les messages', 'Emoji reactions on messages'],
      ],
      BUGFIX: [['Les messages arrivent dans le désordre', 'Messages arrive out of order']],
    },
    matching: {
      FEATURE: [
        ['Algorithme de mise en relation', 'Matching algorithm'],
        ['Messagerie entre les deux parties', 'Messaging between both sides'],
      ],
      BUGFIX: [
        ['On se retrouve mis en relation avec soi-même', 'Users get matched with themselves'],
      ],
    },
    habits: {
      FEATURE: [
        ['Série de jours sans interruption', 'Daily streak counter'],
        ['Rappel du soir personnalisé', 'Personalized evening reminder'],
      ],
      BUGFIX: [
        ['La série repart à zéro au changement d’heure', 'Streak resets on daylight saving'],
      ],
    },
    camera: {
      FEATURE: [
        ['Filtres photo en temps réel', 'Real-time photo filters'],
        ['Montage vidéo de 15 secondes', '15-second video editor'],
      ],
      BUGFIX: [['Les photos sortent à l’envers', 'Photos come out upside down']],
    },
    both: {
      INFRA: [
        ['Même version sur les deux stores le même jour', 'Same version on both stores, same day'],
      ],
    },
    ios: {
      FEATURE: [['Intégration à la montre connectée', 'Smartwatch integration']],
      BUGFIX: [['Refus du store pour une capture d’écran', 'Store rejection over a screenshot']],
    },
    android: {
      BUGFIX: [
        ['Crash sur un téléphone de 2017', 'Crash on a 2017 phone'],
        ['Bouton retour qui ferme tout', 'Back button closes everything'],
      ],
    },
    cross: {
      REFACTO: [
        ['Sortir le code natif du pont multiplateforme', 'Move native code out of the bridge'],
      ],
      BUGFIX: [
        ['Animation saccadée sur une seule plateforme', 'Choppy animation on one platform only'],
      ],
    },
  },
  game: {
    action: {
      FEATURE: [
        ['Combo à quatre coups', 'Four-hit combo'],
        ['Boss qui change de phase à mi-vie', 'Boss that changes phase at half health'],
      ],
      BUGFIX: [
        ['On traverse les murs en sautant en diagonale', 'Diagonal jumps clip through walls'],
      ],
    },
    rpg: {
      FEATURE: [
        ['Arbre de talents du mage', 'Mage skill tree'],
        ['Quête secondaire du forgeron', 'Blacksmith side quest'],
      ],
      BUGFIX: [['L’inventaire avale les épées légendaires', 'Inventory eats legendary swords']],
    },
    casual: {
      FEATURE: [
        ['100 nouveaux niveaux de puzzle', '100 new puzzle levels'],
        ['Récompense de connexion quotidienne', 'Daily login reward'],
      ],
      BUGFIX: [['Le niveau 47 est impossible', 'Level 47 is impossible']],
    },
    cozy: {
      FEATURE: [
        ['Potager qui pousse en temps réel', 'Real-time vegetable garden'],
        ['Décorer sa maison avec des meubles', 'Decorate your house with furniture'],
      ],
      BUGFIX: [
        ['Le chat du joueur reste coincé sur le toit', 'The player’s cat is stuck on the roof'],
      ],
    },
    online: {
      FEATURE: [
        ['Matchmaking classé', 'Ranked matchmaking'],
        ['Guildes et chat de groupe', 'Guilds and group chat'],
      ],
      BUGFIX: [['Désynchronisation au-delà de 64 joueurs', 'Desync above 64 players']],
      INFRA: [['Serveurs de jeu dans trois régions', 'Game servers in three regions']],
    },
    pc: {
      FEATURE: [['Réglages graphiques avancés', 'Advanced graphics settings']],
      BUGFIX: [['Écran noir en 21:9', 'Black screen in 21:9']],
    },
    console: {
      FEATURE: [['Trophées du fabricant de console', 'Console maker trophies']],
      BUGFIX: [
        ['Refus de certification : bouton mal nommé', 'Certification failure: misnamed button'],
        ['La manette se déconnecte en pause', 'Controller disconnects in pause'],
      ],
    },
    mobile: {
      FEATURE: [['Contrôles tactiles à une main', 'One-handed touch controls']],
      BUGFIX: [['Le téléphone chauffe au troisième niveau', 'Phone overheats on level three']],
    },
    vr: {
      FEATURE: [['Saisir les objets avec les deux mains', 'Grab objects with both hands']],
      BUGFIX: [['Mal des transports dans les escaliers', 'Motion sickness on stairs']],
    },
  },
  web: {
    shop: {
      FEATURE: [
        ['Panier qui se souvient de vous', 'Cart that remembers you'],
        ['Paiement en trois fois', 'Pay in three installments'],
      ],
      BUGFIX: [['Le code promo s’applique deux fois', 'Promo code applies twice']],
    },
    media: {
      FEATURE: [
        ['Newsletter du matin', 'Morning newsletter'],
        ['Articles audio lus à voix haute', 'Audio versions of articles'],
      ],
      BUGFIX: [['Le titre de la une est coupé', 'Front-page headline is cut off']],
    },
    marketplace: {
      FEATURE: [
        ['Espace vendeur avec statistiques', 'Seller dashboard with stats'],
        ['Avis vérifiés des acheteurs', 'Verified buyer reviews'],
      ],
      BUGFIX: [['Deux vendeurs vendent le même objet', 'Two sellers sell the same item']],
    },
    comparator: {
      FEATURE: [
        ['Filtre par prix et par note', 'Filter by price and rating'],
        ['Alerte quand le prix baisse', 'Price drop alert'],
      ],
      BUGFIX: [['Le moins cher est classé dernier', 'Cheapest result ranked last']],
    },
    forum: {
      FEATURE: [
        ['Badges des membres actifs', 'Active member badges'],
        ['Recherche dans les vieux sujets', 'Search old threads'],
      ],
      BUGFIX: [['Les réponses s’affichent avant les questions', 'Replies show before questions']],
    },
    wordOfMouth: {
      FEATURE: [['Bouton « Partager avec un ami »', '"Share with a friend" button']],
    },
    seo: {
      FEATURE: [['Pages par ville pour les moteurs de recherche', 'City pages for search engines']],
      REFACTO: [
        ['Rendu côté serveur des pages produits', 'Server-side rendering for product pages'],
      ],
    },
    social: {
      FEATURE: [['Aperçus soignés pour les réseaux sociaux', 'Polished social media previews']],
    },
    ads: {
      FEATURE: [['Pages d’atterrissage pour les campagnes', 'Campaign landing pages']],
      BUGFIX: [['Le suivi des conversions compte en double', 'Conversion tracking double counts']],
    },
  },
  saas: {
    smb: {
      FEATURE: [
        ['Assistant de démarrage en cinq minutes', 'Five-minute onboarding wizard'],
        ['Export vers le tableur', 'Spreadsheet export'],
      ],
    },
    enterprise: {
      FEATURE: [
        ['Connexion unique d’entreprise', 'Enterprise single sign-on'],
        ['Journal d’audit pour la conformité', 'Compliance audit log'],
      ],
      REFACTO: [['Isoler les données de chaque client', 'Isolate each customer’s data']],
    },
    developers: {
      FEATURE: [
        ['Clés d’API et quotas', 'API keys and quotas'],
        ['Documentation interactive de l’API', 'Interactive API docs'],
      ],
      INFRA: [['Limiter les appels par seconde', 'Rate limiting per second']],
    },
    freelancers: {
      FEATURE: [
        ['Factures en un clic', 'One-click invoices'],
        ['Suivi du temps par client', 'Time tracking per client'],
      ],
    },
    selfServe: {
      FEATURE: [['Essai gratuit de 14 jours', '14-day free trial']],
    },
    sales: {
      FEATURE: [['Démo personnalisée pour un gros prospect', 'Custom demo for a big prospect']],
      BUGFIX: [['Le devis affiche le mauvais prix', 'Quote shows the wrong price']],
    },
    partners: {
      FEATURE: [['Espace revendeurs en marque blanche', 'White-label reseller portal']],
    },
    openSource: {
      FEATURE: [
        ['Version communautaire sur le dépôt public', 'Community edition in the public repo'],
      ],
      BUGFIX: [
        [
          'Corriger le bug signalé par 300 contributeurs',
          'Fix the bug reported by 300 contributors',
        ],
      ],
    },
  },
  ai: {
    assistant: {
      FEATURE: [
        ['Mémoire des conversations passées', 'Memory of past conversations'],
        ['Réponses avec sources', 'Answers with sources'],
      ],
      BUGFIX: [['L’assistant invente une ville', 'The assistant makes up a city']],
    },
    images: {
      FEATURE: [
        ['Génération d’images en haute définition', 'High-resolution image generation'],
        ['Retouche d’une zone de l’image', 'Edit one area of an image'],
      ],
      BUGFIX: [['Les mains ont six doigts', 'Hands have six fingers']],
    },
    agents: {
      FEATURE: [
        ['Agent qui remplit les formulaires', 'Agent that fills in forms'],
        ['Validation humaine avant chaque action', 'Human approval before each action'],
      ],
      BUGFIX: [['L’agent a commandé 400 cafés', 'The agent ordered 400 coffees']],
    },
    copilot: {
      FEATURE: [
        ['Suggestions dans l’outil du client', 'Suggestions inside the customer’s tool'],
        ['Résumé automatique des réunions', 'Automatic meeting summaries'],
      ],
    },
    labApi: {
      INFRA: [['Basculer sur un second fournisseur d’API', 'Fail over to a second API provider']],
    },
    openModel: {
      INFRA: [['Héberger le modèle ouvert sur nos GPU', 'Host the open model on our GPUs']],
      REFACTO: [['Affiner le modèle sur nos données', 'Fine-tune the model on our data']],
    },
    inHouse: {
      INFRA: [
        [
          'Entraîner le modèle maison pendant trois semaines',
          'Train the in-house model for three weeks',
        ],
        ['Louer un cluster de GPU', 'Rent a GPU cluster'],
      ],
    },
    onDevice: {
      REFACTO: [['Compresser le modèle sous 2 Go', 'Shrink the model under 2 GB']],
      BUGFIX: [['Le téléphone s’éteint pendant la réponse', 'Phone shuts down mid-answer']],
    },
  },
};
