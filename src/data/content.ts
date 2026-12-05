export type Project = {
  repo: string
  title: string
  kind: string
  summary: string
  stack: string[]
  live?: string
  shot?: string
  facts?: [string, string][]
  featured?: boolean
  private?: boolean // dépôt privé : pas de lien vers le code
  links?: string[]
}
export type Stratum = { id: string; label: string; period: string; depth: string; intro: string; projects: Project[] }
export type Repo = [name: string, created: string, lang: string | null, sizeKb: number, note: string]

/* Données du portfolio, tirées de github.com/mike23700 (API publique, 5 déc. 2026).
   Modifie CONFIG pour ton nom, ton e-mail et tes liens : tout le site s'adapte. */

export const CONFIG = {
  name: 'Michel Kengne',
  handle: 'mike23700',
  role: 'Développeur full-stack',
  // À vérifier : déduit des projets (Douala, cycle ICT4D). Laisse vide pour masquer.
  location: 'Cameroun · missions à distance',
  email: '', // ex. 'contact@mondomaine.com' ; vide = bouton masqué
  github: 'https://github.com/mike23700',
  linkedin: '', // URL complète ; vide = masqué
  available: true,
  since: '2025-05-08',
};

/* Projets mis en avant, regroupés par strate (de la plus récente à la plus ancienne). */
export const STRATA: Stratum[] = [
  {
    id: 'surface',
    label: 'Surface',
    period: '2026',
    depth: '2026.12',
    intro:
      'Des sites livrés à de vrais clients, des API Laravel et une plateforme bancaire où chaque centime a une contrepartie.',
    projects: [
      {
        repo: 'SecureBank',
        title: 'SecureBank',
        kind: 'Sécurité · banque fictive',
        summary:
          "Plateforme bancaire d'entraînement construite comme une vraie : grand livre en partie double, écritures append-only verrouillées par triggers PostgreSQL, comptes SQL au moindre privilège, chaîne d'audit hachée. Développée avec une équipe d'agents IA supervisée : architecte, développeur, QA et revue de sécurité indépendantes, preuves par mutation.",
        stack: ['Laravel 12', 'PostgreSQL 16', 'Redis', 'Vue 3', 'Docker', 'PHPUnit', 'GitHub Actions'],
        facts: [
          ['116', 'tests backend'],
          ['4', 'écritures par change de devise'],
          ['0', 'UPDATE possible sur le grand livre'],
        ],
        featured: true,
      },
      {
        repo: 'WiseNkap',
        title: 'WiseNkap',
        kind: 'Produit · app mobile sur Google Play',
        summary:
          'Application de gestion de budget pensée pour le Cameroun, en FCFA : revenus et dépenses, budgets par catégorie avec alertes, épargne et objectifs, transactions récurrentes, transferts entre comptes. Wise IA, un coach financier, fait le bilan du mois et répond par écrit ou à la voix. Publiée sur le Play Store, avec son site vitrine.',
        stack: ['Flutter', 'Dart', 'Supabase', 'Edge Functions', 'PostgreSQL', 'Firebase', 'Hive', 'IA'],
        facts: [
          ['205', 'commits'],
          ['8', 'mois de développement'],
        ],
        live: 'https://play.google.com/store/apps/details?id=com.wisenkap.app',
        shot: '/shots/wisenkap.webp',
        private: true,
      },
      {
        repo: 'EventCenter',
        title: 'Events Etan',
        kind: 'Produit · sites d’événements',
        summary:
          'Sites d’événements sur mesure : six univers graphiques complets (floral, royal, héritage africain…), espace invité, programme et souvenirs. L’un des plus gros chantiers du compte.',
        stack: ['TypeScript'],
        live: 'https://events.etan237.com',
        shot: '/shots/eventsetan.webp',
      },
      {
        repo: 'Proadvisory',
        title: 'Pro Advisor',
        kind: 'Client · sport marketing',
        summary:
          'Site d’une agence de sponsoring et de marketing sportif entre l’Italie et l’Afrique : vidéo plein écran, typographie éditoriale, bilingue FR / EN.',
        stack: ['TypeScript', 'Vercel'],
        live: 'https://proadvisory.vercel.app',
        shot: '/shots/proadvisory.webp',
      },
      {
        repo: 'Savio',
        title: 'Paroisse Saint Dominique Savio',
        kind: 'Client · Douala',
        summary:
          'Site paroissial complet : agenda, actualités, médiathèque avec homélies audio et PDF, espace membres et administration. Frontend issu de Figma, branché sur une API Laravel écrite pour le projet.',
        stack: ['React 19', 'React Router', 'Vite', 'Tailwind 4', 'Laravel', 'Sanctum', 'MySQL'],
        live: 'https://paroissedominiquesavio.com',
        shot: '/shots/savio.webp',
      },
      {
        repo: 'Teint-d-Afrique-Cosm-tiques',
        title: 'Teint d’Afrique Cosmétiques',
        kind: 'Client · e-commerce vitrine',
        summary:
          '« Votre peau vaut de l’or. » Vitrine et panneau d’administration d’une marque camerounaise de cosmétiques naturels : produits, textes riches et ordre des gammes modifiables par glisser-déposer, sans toucher au code.',
        stack: ['React', 'Vite', 'TypeScript', 'Tailwind 4', 'PHP', 'MySQL'],
        live: 'https://teintdafrique.com',
        shot: '/shots/teintdafrique.webp',
      },
      {
        repo: 'Cadoter',
        title: 'Cadoter',
        kind: 'Produit · e-commerce de cadeaux',
        summary:
          '« Le bonheur d’offrir, à sa juste mesure. » Boutique de cadeaux et de cadeaux personnalisés : recherche par envie, budget en FCFA et ville, listes de cadeaux à partager, promotions et inspirations.',
        stack: ['TypeScript'],
        live: 'https://cadoter.com',
        shot: '/shots/cadoter.webp',
      },
      {
        repo: 'Nk_Detailing',
        title: 'NK Detailing Services',
        kind: 'Client · Québec, Canada',
        summary:
          'Site vitrine d’une entreprise de detailing automobile à domicile, pour particuliers et flottes d’entreprise. Site bilingue FR / EN, demande de devis, bandeau de consentement conforme à la Loi 25 du Québec, hébergement Firebase.',
        stack: ['Astro', 'Firebase Hosting'],
        live: 'https://nk-detailing.web.app',
        shot: '/shots/nk.webp',
      },
      {
        repo: 'bankAPI',
        title: 'bankAPI',
        kind: 'Backend · API',
        summary: 'API de gestion bancaire : le premier jet de ce qui deviendra SecureBank.',
        stack: ['JavaScript', 'Node'],
      },
    ],
  },
  {
    id: 'sediment',
    label: 'Sédiment',
    period: 'fin 2025',
    depth: '2025.12',
    intro: 'La fin de licence : des applications métier complètes, un premier produit en ligne, une soutenance.',
    projects: [
      {
        repo: 'AgriMarket',
        title: 'AgriMarket',
        kind: 'Produit · agriculture',
        summary:
          'Vente directe et traçabilité agricole, du producteur à l’acheteur. Frontend en ligne et backend Java séparé (agri_backend).',
        stack: ['JavaScript', 'Java'],
      },
      {
        repo: 'Projet-Soutenance_SSF',
        title: 'Télémédecine (soutenance)',
        kind: 'Académique · projet de fin de licence',
        summary: 'Projet de fin de formation du cycle licence ICT4D : une application de télémédecine.',
        stack: ['ICT4D'],
      },
      {
        repo: 'Gestion-Notes318',
        title: 'Notes & bulletins',
        kind: 'Académique · Java EE',
        summary:
          'Gestion des notes et des délibérations avec trois rôles (enseignant, chef de département, étudiant), mots de passe BCrypt et filtres d’accès.',
        stack: ['Java 17', 'Jakarta EE', 'JSP', 'MySQL', 'Maven', 'BCrypt'],
      },
      {
        repo: 'Gestion-Bibliotheque',
        title: 'Gestion de bibliothèque',
        kind: 'Académique · Java EE',
        summary: 'Application web Java EE de gestion de bibliothèque (projet CRINA 2).',
        stack: ['Java EE', 'JSP', 'Servlets'],
      },
      {
        repo: 'TP_0_ICT301_KENGNE_MICHEL_VANECK',
        title: 'Principes SOLID',
        kind: 'Académique · génie logiciel',
        summary: 'Travail pratique de l’UE ICT301 sur les principes SOLID.',
        stack: ['Java', 'POO'],
      },
    ],
  },
  {
    id: 'fondations',
    label: 'Fondations',
    period: 'mi-2025',
    depth: '2025.05',
    intro:
      'Là où tout a commencé : un plugin Flutter publié, des jeux dans quatre langages, les premières servlets.',
    projects: [
      {
        repo: 'fingerprint_plugin',
        title: 'fingerprint_plugin',
        kind: 'Bibliothèque · Flutter',
        summary:
          'Plugin Flutter d’authentification biométrique pour Android : détection automatique de l’empreinte au lancement, sans bouton, avec retour en temps réel.',
        stack: ['Dart', 'Flutter', 'Android', 'pub.dev'],
        live: 'https://pub.dev/packages/fingerprint_plugin',
      },
      {
        repo: '2048',
        title: 'La salle de jeux',
        kind: 'Jeux · C#, Kotlin, JS',
        summary:
          '2048, Snake et Tic-tac-toe, réécrits dans plusieurs langages pour apprendre chacun : C# sur bureau, Kotlin sur mobile, JavaScript dans le navigateur.',
        stack: ['C#', 'Kotlin', 'JavaScript', 'Vercel'],
        links: ['2048', 'SnakeGame', 'TicTacToe2.0', 'snake_game', '2048Online'],
        live: 'https://2048-online-psi.vercel.app',
        shot: '/shots/2048.webp',
      },
      {
        repo: 'gestionEtudiant',
        title: 'Premiers pas Java EE',
        kind: 'Apprentissage · web',
        summary:
          'Servlets, JSP, JSTL et JDBC : gestion d’étudiants (premier projet de groupe), de personnes, formulaire de contact.',
        stack: ['Java EE', 'Tomcat', 'JDBC', 'MySQL'],
        links: ['gestionEtudiant', 'gestionPerson', 'ContactFormSrvlet'],
      },
    ],
  },
];

/* Les 34 dépôts publics (date de création, langage, taille en Ko). */
export const REPOS: Repo[] = [
  ['AR-Snake-', '2025-05-22', 'Dart', 1440, 'Snake en Flutter'],
  ['immunoWarrriors', '2025-05-23', 'Dart', 561, 'Jeu Flutter'],
  ['fingerprint_plugin', '2025-06-06', 'Dart', 67, 'Plugin biométrique Flutter'],
  ['MNotes', '2025-07-11', 'JavaScript', 290, 'Notes et tâches (React Native)'],
  ['snake_game', '2025-07-11', 'Kotlin', 22950, 'Snake en Kotlin'],
  ['Gestion-Notes', '2025-07-11', 'Java', 161, 'Gestion des notes scolaires'],
  ['2048Online', '2025-07-11', 'JavaScript', 2, '2048 dans le navigateur (en ligne)'],
  ['2048', '2025-07-11', 'C#', 95, '2048 sur bureau'],
  ['SnakeGame', '2025-07-11', 'C#', 116, 'Snake en C#'],
  ['Java-Projects', '2025-07-11', 'Java', 2, 'Exercices Java'],
  ['TicTacToe', '2025-07-11', 'C#', 109, 'Tic-tac-toe à deux'],
  ['TicTacToe2.0', '2025-07-11', 'C#', 109, 'Tic-tac-toe, design revu'],
  ['TP205', '2025-07-11', 'HTML', 3607, 'Travail pratique web'],
  ['CalculerMGP', '2025-07-11', 'PHP', 3, 'Calcul de moyenne (MGP)'],
  ['ContactFormSrvlet', '2025-07-25', 'Java', 769, 'Servlet et JSP'],
  ['gestionPerson', '2025-07-29', 'Java', 17, 'CRUD Java EE'],
  ['gestionEtudiant', '2025-07-30', 'Java', 105, 'Gestion d’étudiants'],
  ['papierOK', '2025-07-31', 'TypeScript', 249, 'Rappels d’expiration de documents'],
  ['Gestion-Bibliotheque', '2025-08-13', 'Java', 31154, 'Bibliothèque Java EE'],
  ['Projet-Soutenance_SSF', '2025-12-12', null, 0, 'Télémédecine, fin de licence'],
  ['TP_0_ICT301_KENGNE_MICHEL_VANECK', '2025-12-16', 'Java', 730, 'Principes SOLID'],
  ['AgriMarket', '2025-12-25', 'JavaScript', 4659, 'Vente directe agricole'],
  ['agri_backend', '2026-01-04', 'Java', 38, 'Backend AgriMarket'],
  ['bankAPI', '2026-04-22', 'JavaScript', 8319, 'API bancaire'],
  ['Gestion-Notes318', '2026-04-28', 'Java', 53970, 'Notes et bulletins'],
  ['wisepng', '2026-05-27', null, 17, 'Expérimentation'],
  ['EventCenter', '2026-09-02', 'TypeScript', 38833, 'Sites d’événements'],
  ['Nk_Detailing', '2026-09-05', 'Astro', 11928, 'Detailing automobile, Québec'],
  ['Teint-d-Afrique-Cosm-tiques', '2026-09-21', 'TypeScript', 2119, 'Cosmétiques naturels'],
  ['D_Savio', '2026-09-22', 'TypeScript', 3117, 'Paroisse Savio (variante)'],
  ['Savio', '2026-09-22', 'TypeScript', 4214, 'Paroisse Saint Dominique Savio'],
  ['Cadoter', '2026-10-21', 'TypeScript', 6118, 'Boutique de cadeaux en ligne'],
  ['Proadvisory', '2026-11-11', 'TypeScript', 2288, 'Agence sport marketing'],
  ['SecureBank', '2026-12-05', 'Blade', 414, 'Banque fictive sécurisée'],
];

/* Couleur de chaque langage, dans la palette terre du site. */
export const LANG_COLORS: Record<string, string> = {
  TypeScript: '#c2491d',
  Java: '#2f4a3a',
  JavaScript: '#d9a441',
  'C#': '#6b4f3a',
  Dart: '#4f7a8a',
  Kotlin: '#8a5a7a',
  PHP: '#7d7a4a',
  Blade: '#a8321a',
  Astro: '#3d3530',
  HTML: '#b88a5a',
  null: '#a59c8e',
};

export const SKILLS = [
  { group: 'Web front', items: ['React 19', 'Vue 3', 'TypeScript', 'Vite', 'Tailwind 4', 'Astro', 'Figma → code'] },
  { group: 'Backend', items: ['Laravel 12', 'Sanctum', 'PHP 8', 'Java / Jakarta EE', 'Node', 'API REST'] },
  { group: 'Données', items: ['PostgreSQL 16', 'MySQL', 'Redis', 'Triggers & contraintes', 'Migrations'] },
  { group: 'Sécurité', items: ['Moindre privilège SQL', 'CSRF / sessions SPA', 'Anti-énumération', 'Audit append-only', 'CSP', 'Argon2id / BCrypt'] },
  { group: 'Mobile', items: ['Flutter', 'Dart', 'Kotlin', 'React Native', 'Expo'] },
  { group: 'Outillage', items: ['Docker Compose', 'GitHub Actions', 'PHPUnit', 'Vitest', 'Vercel', 'Firebase', 'Agents IA supervisés'] },
];
