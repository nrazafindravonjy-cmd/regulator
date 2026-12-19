import { CountryPack } from './index';

export const CANADA: CountryPack = {
  country: 'CA',
  label: 'Canada',
  intro:
    'Au Canada, l’éducation relève des provinces et chaque université fixe ses propres règles. Un doctorat (Ph. D.) dure souvent 4 à 6 ans et comprend généralement des cours, un examen de synthèse (« comprehensive » ou « qualifying exam »), une proposition de thèse, la thèse et une soutenance avec un examinateur externe. Complète chaque étape avec le règlement de ta faculté des études supérieures.',
  steps: [
    {
      key: 'ca-admission',
      phase: 'preparation',
      title: 'Candidater et être admis au programme de doctorat',
      summary: 'Déposer une demande d’admission au programme, généralement avec l’appui d’un superviseur déjà identifié.',
      timing: 'Dates limites souvent 6 à 12 mois avant le début du programme',
      details:
        'L’admission se fait par programme, auprès de l’école ou faculté des études supérieures de l’université. Beaucoup de programmes exigent ou recommandent fortement d’avoir trouvé un superviseur qui accepte de te diriger avant de déposer la demande.\n\n' +
        'Le dossier comprend habituellement : relevés de notes, diplôme de maîtrise (ou passage accéléré de la maîtrise au doctorat dans certains programmes), lettres de recommandation, lettre de motivation ou énoncé de recherche, CV, et pour les candidats non francophones ou non anglophones, un test de langue.\n\n' +
        'Les étudiants internationaux doivent obtenir un permis d’études ; au Québec, il faut d’abord un Certificat d’acceptation du Québec (CAQ). Les délais peuvent être longs : commence dès la réception de l’offre d’admission.',
      tasks: [
        { key: 't1', title: 'Choisir les programmes et noter leurs dates limites' },
        { key: 't2', title: 'Obtenir l’accord d’un superviseur' },
        { key: 't3', title: 'Demander 2 à 3 lettres de recommandation au moins un mois avant la date limite' },
        { key: 't4', title: 'Rédiger l’énoncé de recherche et la lettre de motivation' },
        { key: 't5', title: 'Faire évaluer mes diplômes étrangers si demandé' },
        { key: 't6', title: 'Passer le test de langue si exigé' },
        { key: 't7', title: 'Déposer la demande et payer les frais' },
        { key: 't8', title: 'Étudiant international : CAQ (Québec), permis d’études, assurance santé' },
      ],
      deliverables: ['Lettre d’admission', 'Permis d’études (si international)'],
    },
    {
      key: 'ca-financement',
      phase: 'preparation',
      title: 'Obtenir du financement',
      summary: 'Combiner bourses, financement du superviseur et assistanats pour couvrir la durée du doctorat.',
      timing: 'Concours de bourses souvent à l’automne pour l’année suivante',
      details:
        'Le financement combine souvent plusieurs sources : bourses des organismes fédéraux (CRSH, CRSNG, IRSC), bourses provinciales (par exemple les Fonds de recherche du Québec, FRQ), bourses de l’université, financement versé par le superviseur sur ses subventions, et contrats d’auxiliaire d’enseignement ou de recherche.\n\n' +
        'L’admissibilité aux bourses fédérales et provinciales dépend souvent de la citoyenneté ou de la résidence permanente ; les étudiants internationaux doivent vérifier chaque programme. Certaines provinces et universités accordent aussi des exemptions de frais majorés.\n\n' +
        'Les demandes de bourses prestigieuses sont compétitives et passent souvent par une présélection interne de l’université, avec une date limite antérieure à celle de l’organisme.',
      tasks: [
        { key: 't1', title: 'Clarifier avec le superviseur le financement garanti et sa durée' },
        { key: 't2', title: 'Lister les bourses auxquelles je suis admissible et leurs dates limites internes' },
        { key: 't3', title: 'Préparer le dossier de bourse (proposition, CV commun canadien si exigé, lettres)' },
        { key: 't4', title: 'Postuler à des postes d’auxiliaire d’enseignement ou de recherche' },
        { key: 't5', title: 'Établir un budget annuel' },
      ],
      deliverables: ['Plan de financement pluriannuel'],
      resources: ['CRSH / SSHRC', 'CRSNG / NSERC', 'IRSC / CIHR', 'Fonds de recherche du Québec (FRQ)', 'Mitacs'],
    },
    {
      key: 'ca-cours',
      phase: 'demarrage',
      title: 'Suivre les cours obligatoires du programme',
      summary: 'Valider les cours et séminaires exigés, généralement durant la première année.',
      timing: 'Année 1 (parfois année 2)',
      details:
        'Contrairement à d’autres pays, la plupart des doctorats canadiens comportent une scolarité : cours de méthodologie, séminaires disciplinaires, parfois un cours d’éthique ou de pédagogie. Le nombre de crédits et la note minimale exigée varient selon le programme.\n\n' +
        'Choisis tes cours optionnels en fonction de ton projet : ils sont l’occasion d’avancer sur ton état de l’art et ta méthodologie.',
      tasks: [
        { key: 't1', title: 'Noter le nombre de crédits exigés et la note minimale' },
        { key: 't2', title: 'Choisir les cours avec le superviseur' },
        { key: 't3', title: 'M’inscrire aux cours à chaque session' },
        { key: 't4', title: 'Utiliser les travaux de cours pour avancer sur mon projet' },
      ],
      deliverables: ['Scolarité validée'],
    },
    {
      key: 'ca-comite',
      phase: 'demarrage',
      title: 'Former le comité de supervision',
      summary: 'Constituer, avec le superviseur, un comité de 2 à 4 professeurs qui suivra la thèse.',
      timing: 'Année 1',
      details:
        'La plupart des programmes demandent un comité de supervision ou comité conseil, composé du superviseur et d’autres professeurs. Il participe aux évaluations annuelles, à l’examen de synthèse ou à la proposition de thèse, et souvent à l’évaluation finale.\n\n' +
        'Choisis des membres complémentaires (méthode, terrain, théorie) et disponibles.',
      tasks: [
        { key: 't1', title: 'Discuter des membres possibles avec le superviseur' },
        { key: 't2', title: 'Contacter les professeurs pressentis' },
        { key: 't3', title: 'Faire approuver la composition par le programme' },
        { key: 't4', title: 'Fixer une première réunion du comité' },
      ],
      deliverables: ['Comité de supervision approuvé'],
    },
    {
      key: 'ca-examen-synthese',
      phase: 'recherche',
      title: 'Réussir l’examen de synthèse (« comprehensive » ou « qualifying exam »)',
      summary: 'Démontrer la maîtrise de ton domaine et ta capacité à mener la recherche, condition pour devenir candidat au doctorat.',
      timing: 'Souvent entre la fin de l’année 1 et l’année 3',
      details:
        'L’examen de synthèse évalue tes connaissances du domaine et ta préparation à la recherche. Sa forme varie : examen écrit sur des listes de lectures, travail de synthèse, examen oral devant le comité, ou combinaison. Dans certains programmes, il inclut la défense de la proposition de thèse.\n\n' +
        'Après réussite, tu deviens généralement « candidat au doctorat » (Ph. D. candidate). Un échec peut souvent être repris une fois, mais un second échec entraîne en général l’exclusion du programme : prépare-le sérieusement.',
      tasks: [
        { key: 't1', title: 'Obtenir les règles exactes : format, délai maximal, critères' },
        { key: 't2', title: 'Établir les listes de lectures avec le comité' },
        { key: 't3', title: 'Planifier un calendrier de révision de plusieurs mois' },
        { key: 't4', title: 'Faire un examen blanc avec des collègues' },
        { key: 't5', title: 'Passer l’examen et noter les recommandations' },
      ],
      deliverables: ['Réussite de l’examen de synthèse (statut de candidat)'],
    },
    {
      key: 'ca-proposition',
      phase: 'recherche',
      title: 'Défendre la proposition de thèse',
      summary: 'Présenter au comité le projet détaillé (question, état de l’art, méthode, calendrier) et le faire approuver.',
      timing: 'Années 2 à 3',
      details:
        'La proposition de thèse (« thesis proposal ») est un document de plusieurs dizaines de pages qui expose la problématique, la revue de littérature, le cadre théorique, la méthodologie, le plan de travail et les résultats attendus. Elle est évaluée par le comité, souvent lors d’une présentation orale.\n\n' +
        'Son approbation est en général nécessaire avant de déposer la demande éthique et de commencer la collecte.',
      tasks: [
        { key: 't1', title: 'Rédiger la proposition selon le gabarit du programme' },
        { key: 't2', title: 'La soumettre au superviseur pour relecture' },
        { key: 't3', title: 'La transmettre au comité dans les délais' },
        { key: 't4', title: 'Présenter et défendre la proposition' },
        { key: 't5', title: 'Intégrer les modifications demandées' },
      ],
      deliverables: ['Proposition de thèse approuvée'],
    },
    {
      key: 'ca-soutenance',
      phase: 'soutenance',
      title: 'Déposer la thèse pour évaluation et organiser la soutenance',
      summary: 'Soumettre la thèse à la faculté, qui la transmet au jury dont un examinateur externe, puis soutenir.',
      timing: 'Prévoir 2 à 4 mois entre le dépôt initial et la soutenance',
      details:
        'Quand le superviseur juge la thèse prête, tu la déposes officiellement auprès de l’école ou faculté des études supérieures. Le jury comprend habituellement le superviseur, des membres du comité, au moins un examinateur interne à l’université et un examinateur externe, souvent d’une autre université.\n\n' +
        'Dans plusieurs universités, les membres du jury doivent d’abord juger la thèse « soutenable » par écrit avant que la soutenance ne soit autorisée. La soutenance est en général publique.\n\n' +
        'Les décisions possibles sont typiquement : acceptée telle quelle, avec corrections mineures, avec corrections majeures, ou refusée.',
      tasks: [
        { key: 't1', title: 'Vérifier les règles de présentation et les formulaires de dépôt initial' },
        { key: 't2', title: 'Proposer le jury et l’examinateur externe avec le superviseur' },
        { key: 't3', title: 'Déposer la thèse pour évaluation' },
        { key: 't4', title: 'Recevoir l’autorisation de soutenance' },
        { key: 't5', title: 'Fixer la date, la salle ou la visioconférence' },
      ],
      deliverables: ['Autorisation de soutenance'],
    },
    {
      key: 'ca-depot-final',
      phase: 'soutenance',
      title: 'Faire les corrections et le dépôt final',
      summary: 'Corriger selon les exigences du jury puis déposer la version finale dans le dépôt institutionnel.',
      timing: 'Délai fixé par l’université après la soutenance',
      details:
        'Après la soutenance, les corrections sont validées selon les règles de l’université (par le superviseur, un membre désigné ou le jury entier). La version finale est déposée électroniquement dans le dépôt institutionnel de l’université et, dans de nombreuses universités, transmise à Bibliothèque et Archives Canada (Thèses Canada).\n\n' +
        'Tu devras signer une licence de diffusion et peux, dans certains cas, demander un embargo temporaire (brevet, publication en cours).',
      tasks: [
        { key: 't1', title: 'Effectuer les corrections demandées' },
        { key: 't2', title: 'Obtenir la validation des corrections' },
        { key: 't3', title: 'Déposer la version finale et signer la licence' },
        { key: 't4', title: 'Vérifier mon admissibilité à la collation des grades' },
      ],
      deliverables: ['Thèse finale déposée'],
      resources: ['Thèses Canada (Bibliothèque et Archives Canada)'],
    },
  ],
  order: [
    'sujet', 'encadrement', 'ca-admission', 'ca-financement', 'dossier-bourse',
    'environnement', 'relation-encadrement', 'ca-cours', 'ca-comite', 'etat-art', 'gestion-donnees', 'planification',
    'ca-examen-synthese', 'methodologie', 'ca-proposition', 'ethique', 'financement-terrain', 'collecte', 'analyse', 'integrite',
    'publications', 'conferences', 'competences', 'suivi-annuel',
    'plan-manuscrit', 'ecriture', 'revision', 'antiplagiat',
    'ca-soutenance', 'preparation-oral', 'jour-j', 'ca-depot-final', 'apres-these',
  ],
  overrides: {
    antiplagiat: {
      detailsAppend: 'Au Canada, de nombreuses universités donnent accès à Turnitin ou à un outil équivalent ; renseigne-toi auprès de la bibliothèque ou de la faculté des études supérieures sur leur utilisation pour la thèse.',
    },
    'apres-these': {
      detailsAppend: 'Au Canada, les principaux financements postdoctoraux sont les bourses postdoctorales Banting, les bourses postdoctorales des trois organismes (CRSH, CRSNG, IRSC) et, au Québec, celles des Fonds de recherche du Québec (FRQ) ; leurs dates limites tombent souvent un an avant le début du financement. Si tu es étudiant international, vérifie sur le site d’IRCC ton admissibilité au permis de travail postdiplôme (PTPD) et le délai pour le demander, qui court à partir de la confirmation de fin de programme.',
      tasksAppend: [
        { key: 'ca1', title: 'Repérer les dates limites Banting, CRSH, CRSNG, IRSC ou FRQ' },
        { key: 'ca2', title: 'Vérifier mon admissibilité au permis de travail postdiplôme (étudiant international)' },
      ],
    },
    encadrement: {
      detailsAppend: 'Au Canada, on parle de directeur ou directrice de recherche, ou de superviseur (« supervisor »). Le premier contact se fait souvent avant même la demande d’admission.',
    },
    ethique: {
      detailsAppend: 'Au Canada, la recherche avec des êtres humains dans les établissements financés par les organismes fédéraux suit l’Énoncé de politique des trois conseils (EPTC 2) et doit être approuvée par le comité d’éthique de la recherche (CER / REB) de l’université. La formation en ligne gratuite FER EPTC 2 (« TCPS 2: CORE ») est souvent exigée. Des exigences particulières s’appliquent à la recherche avec les Premières Nations, les Inuits et les Métis (chapitre 9 de l’EPTC 2).',
      tasksAppend: [{ key: 'ca1', title: 'Suivre la formation en ligne FER EPTC 2 et conserver le certificat' }],
    },
    'gestion-donnees': {
      detailsAppend: 'La Politique des trois organismes sur la gestion des données de recherche encourage les plans de gestion des données ; certaines demandes de financement l’exigent.',
    },
    interruptions: {
      detailsAppend: 'Au Canada, les universités prévoient en général des congés (parental, maladie, raisons personnelles) pendant lesquels l’inscription est suspendue et les délais du programme sont prolongés d’autant. Les organismes de bourses ont aussi leurs propres règles de congé payé ou non payé : préviens-les.',
    },
    'these-articles': {
      detailsAppend: 'Au Canada, la thèse par articles est répandue ; les facultés des études supérieures publient des règles précises (nombre d’articles, déclaration de contribution, autorisation des coauteurs).',
    },
    'suivi-annuel': {
      detailsAppend: 'Au Canada, ce suivi prend souvent la forme d’un rapport annuel de progrès signé par le superviseur et le comité, et conditionne la poursuite du financement.',
    },
  },
};
