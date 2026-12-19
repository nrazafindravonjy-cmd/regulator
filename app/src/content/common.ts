import { StepTemplate } from '../lib/types';

/**
 * Étapes communes à tous les doctorats, quel que soit le pays.
 * Les étapes administratives propres à chaque pays sont dans france.ts, canada.ts et madagascar.ts.
 */
export const COMMON_STEPS: StepTemplate[] = [
  // ───────────── PRÉPARATION ─────────────
  {
    key: 'sujet',
    phase: 'preparation',
    title: 'Définir le sujet et la question de recherche',
    summary: 'Passer d’un thème d’intérêt à une question de recherche précise, originale et faisable dans la durée du doctorat.',
    timing: '3 à 12 mois avant l’inscription',
    details:
      'Un sujet de thèse n’est pas un thème (« l’agriculture à Madagascar ») mais une question à laquelle personne n’a encore répondu de façon satisfaisante, et à laquelle tu peux répondre avec les moyens et le temps dont tu disposes.\n\n' +
      'Pour y arriver, on part généralement d’un intérêt, puis on lit les travaux récents du domaine pour repérer ce qui manque : une population jamais étudiée, une méthode jamais appliquée à ce terrain, des résultats contradictoires, une limite reconnue par les auteurs eux-mêmes (section « limites » et « perspectives » des articles).\n\n' +
      'Une bonne question de recherche est à la fois originale (elle apporte une connaissance nouvelle), pertinente (elle intéresse la communauté scientifique ou la société), faisable (accès aux données, au terrain, au matériel, compétences, budget) et délimitée (on peut y répondre en 3 à 5 ans).\n\n' +
      'Dans beaucoup de cas, en particulier en sciences expérimentales, le sujet est proposé par un laboratoire avec son financement ; ton travail consiste alors à te l’approprier et à le reformuler avec tes mots.',
    tasks: [
      { key: 't1', title: 'Lister 3 à 5 thèmes qui m’intéressent vraiment', details: 'Tu vas y consacrer plusieurs années : la motivation est le premier facteur de réussite.' },
      { key: 't2', title: 'Lire 10 à 20 articles récents (moins de 5 ans) par thème', details: 'Privilégie les articles de synthèse (« review ») pour avoir une vue d’ensemble rapide.' },
      { key: 't3', title: 'Noter les lacunes et pistes identifiées dans les sections « limites » et « perspectives »' },
      { key: 't4', title: 'Formuler une question de recherche principale en une phrase' },
      { key: 't5', title: 'Décliner 2 à 4 sous-questions ou hypothèses' },
      { key: 't6', title: 'Vérifier la faisabilité : données, terrain, matériel, compétences, budget, durée' },
      { key: 't7', title: 'Vérifier qu’aucune thèse récente ne traite déjà exactement ce sujet', details: 'Bases de thèses : theses.fr (France), Theses Canada et dépôts universitaires (Canada), ProQuest Dissertations, dépôts des universités malgaches.' },
      { key: 't8', title: 'Rédiger une note de projet de 2 à 5 pages', details: 'Contexte, problématique, question, objectifs, méthode envisagée, calendrier, résultats attendus.' },
    ],
    deliverables: ['Question de recherche formulée', 'Note de projet de 2 à 5 pages'],
    tips: [
      'Teste ta question avec la règle « Et alors ? » : si tu ne sais pas expliquer à qui la réponse sera utile, reformule.',
      'Une question trop large est le piège le plus fréquent ; réduire le périmètre (période, lieu, population) rend la thèse faisable.',
      'Présente ta note à 2 ou 3 chercheurs du domaine avant de la figer.',
    ],
    pitfalls: [
      'Choisir un sujet uniquement parce qu’il est « à la mode » ou financé, sans intérêt personnel.',
      'Confondre objectif personnel (« apprendre telle méthode ») et question scientifique.',
    ],
    resources: ['Google Scholar', 'Bases de thèses : theses.fr, Theses Canada, ProQuest Dissertations', 'Bases bibliographiques de ta discipline (Scopus, Web of Science, PubMed, Cairn, Érudit…)'],
  },
  {
    key: 'encadrement',
    phase: 'preparation',
    title: 'Trouver un directeur ou une directrice de thèse et un laboratoire',
    summary: 'Identifier un encadrant habilité, compétent sur ton sujet et disponible, rattaché à un laboratoire et à une école doctorale.',
    timing: '3 à 12 mois avant l’inscription',
    details:
      'La personne qui dirige ta thèse est responsable scientifiquement de ton travail. Elle doit être habilitée à diriger des recherches selon les règles du pays (par exemple l’HDR en France), ou être autorisée par l’établissement. Un co-encadrant ou co-directeur peut s’ajouter.\n\n' +
      'La qualité de la relation d’encadrement est l’un des facteurs les plus déterminants pour terminer sa thèse. Au-delà de la renommée, regarde la disponibilité, le nombre de doctorants déjà encadrés, le taux de soutenance de ses anciens doctorants et la durée moyenne de leurs thèses.\n\n' +
      'Le laboratoire (ou unité de recherche) t’accueille au quotidien : bureau, matériel, séminaires, collègues. Vérifie qu’il est bien rattaché à une école doctorale ou à un programme doctoral qui délivre le diplôme dans ta discipline.',
    tasks: [
      { key: 't1', title: 'Repérer les auteurs qui publient sur mon sujet dans les articles lus' },
      { key: 't2', title: 'Vérifier leur affiliation, leur statut et leur droit à diriger une thèse' },
      { key: 't3', title: 'Consulter les thèses qu’ils ont déjà dirigées (durée, sujets, devenir des docteurs)' },
      { key: 't4', title: 'Envoyer un courriel court et personnalisé avec CV et note de projet', details: 'Montre que tu connais leurs travaux, explique en 3 phrases ton projet et pourquoi eux.' },
      { key: 't5', title: 'Préparer l’entretien : questions sur l’encadrement, les attentes, le financement' },
      { key: 't6', title: 'Échanger, si possible, avec un doctorant actuel du laboratoire' },
      { key: 't7', title: 'Obtenir un accord écrit (courriel ou lettre) de direction de thèse' },
    ],
    deliverables: ['Accord écrit du directeur ou de la directrice de thèse'],
    tips: [
      'Questions utiles en entretien : fréquence des réunions, délai de relecture, attentes en publications, possibilité d’aller en conférence, gestion des congés.',
      'Contacte plusieurs encadrants en parallèle ; les réponses peuvent prendre plusieurs semaines.',
    ],
    pitfalls: [
      'Choisir un encadrant très renommé mais qui n’a jamais le temps.',
      'Ne pas clarifier dès le départ qui financera la thèse.',
    ],
  },

  {
    key: 'dossier-bourse',
    phase: 'preparation',
    title: 'Préparer un dossier de candidature à une bourse',
    summary: 'Construire un dossier solide et réutilisable, et suivre chaque candidature jusqu’à la réponse.',
    timing: '2 à 4 mois avant chaque date limite',
    details:
      'La plupart des bourses demandent les mêmes pièces : un CV académique, un projet de recherche, des lettres de recommandation, des relevés de notes et diplômes, une lettre de motivation, parfois un budget et l’accord du directeur ou de l’établissement d’accueil. Préparer une version « de base » de chaque pièce, puis l’adapter à chaque appel, fait gagner beaucoup de temps.\n\n' +
      'Lis l’appel en entier avant d’écrire : critères d’admissibilité (nationalité, âge, date du dernier diplôme, discipline), pièces exigées, format (nombre de pages, police), et surtout les critères d’évaluation. Ton dossier doit répondre explicitement à chacun de ces critères, avec les mêmes mots que l’appel.\n\n' +
      'Les lettres de recommandation sont souvent l’élément le plus long à obtenir : demande-les au moins un mois avant la date limite, en fournissant à tes référents ton CV, ton projet, l’appel et la date limite. Beaucoup de programmes ont aussi une date limite interne à l’université, plus précoce que celle de l’organisme.\n\n' +
      'Utilise l’onglet Bourses : le répertoire liste des programmes existants, et « Mes candidatures » suit l’avancement, les pièces et les dates limites, avec rappels.',
    tasks: [
      { key: 't1', title: 'Rédiger un CV académique à jour (formations, publications, communications, expériences, langues)' },
      { key: 't2', title: 'Rédiger un projet de recherche de base de 2 à 5 pages', details: 'Contexte, question, objectifs, méthode, calendrier, résultats attendus, intérêt du lieu d’accueil.' },
      { key: 't3', title: 'Identifier 3 référents et leur demander s’ils acceptent de me recommander' },
      { key: 't4', title: 'Scanner diplômes et relevés de notes, et faire faire les traductions certifiées si nécessaire' },
      { key: 't5', title: 'Rédiger une lettre de motivation de base' },
      { key: 't6', title: 'Préparer un budget type (vie, voyage, terrain, assurances)' },
      { key: 't7', title: 'Repérer 3 à 10 financements dans l’onglet Bourses et les ajouter à mes candidatures' },
      { key: 't8', title: 'Pour chaque appel : relire les critères d’évaluation et adapter le dossier' },
      { key: 't9', title: 'Faire relire chaque dossier par le directeur ou un collègue avant envoi' },
    ],
    deliverables: ['Dossier type (CV, projet, lettre, budget)', 'Liste de candidatures suivies dans l’app'],
    tips: [
      'Envoie ta candidature quelques jours avant la date limite : les plateformes sont souvent saturées le dernier jour.',
      'Garde une copie PDF de chaque dossier soumis et de l’accusé de réception.',
      'Un refus n’est pas un jugement définitif : demande les commentaires du jury quand c’est possible et resoumets l’année suivante.',
    ],
    pitfalls: [
      'Envoyer le même dossier à tous les programmes sans l’adapter.',
      'Ignorer un critère d’admissibilité : le dossier est alors rejeté sans être lu.',
      'Payer des frais à un site qui promet une bourse : les vrais programmes ne font pas payer pour une bourse.',
    ],
  },
  // ───────────── DÉMARRAGE ─────────────
  {
    key: 'environnement',
    phase: 'demarrage',
    title: 'Organiser son environnement de travail',
    summary: 'Mettre en place dès le premier mois les outils et routines qui te serviront pendant toute la thèse.',
    timing: 'Mois 1',
    details:
      'Les décisions d’organisation prises au début ont un effet cumulatif sur plusieurs années : des références mal gérées ou des fichiers sans sauvegarde coûtent des semaines au moment de la rédaction.\n\n' +
      'Les quatre piliers sont la gestion bibliographique (un logiciel qui stocke tes références et génère les citations), la prise de notes de lecture structurée, la sauvegarde des données (règle 3-2-1 : trois copies, sur deux supports différents, dont une hors site) et la gestion du temps (planification hebdomadaire et blocs de travail protégés).\n\n' +
      'Cette app sert de tableau de bord ; la recherche, la lecture et la rédaction se font dans tes outils habituels.',
    tasks: [
      { key: 't1', title: 'Installer un gestionnaire de références (Zotero, Mendeley…) et son extension navigateur', details: 'Zotero est gratuit, open source et s’intègre à Word, LibreOffice et Google Docs.' },
      { key: 't2', title: 'Définir une convention de nommage des fichiers', details: 'Exemple : AAAA-MM-JJ_projet_description_v01.ext' },
      { key: 't3', title: 'Mettre en place la sauvegarde 3-2-1 et la tester en restaurant un fichier' },
      { key: 't4', title: 'Choisir un système de notes de lecture (fiche par article : question, méthode, résultats, limites, citation utile)' },
      { key: 't5', title: 'Ouvrir un cahier de laboratoire ou journal de recherche daté', details: 'Tu peux utiliser l’onglet Journal de cette app pour les réunions et décisions.' },
      { key: 't6', title: 'Bloquer dans l’agenda des créneaux fixes de travail profond (lecture, écriture)' },
      { key: 't7', title: 'Créer mon identifiant ORCID', details: 'Identifiant chercheur unique et gratuit, demandé par de nombreuses revues et financeurs.' },
    ],
    deliverables: ['Bibliothèque de références opérationnelle', 'Système de sauvegarde testé', 'Identifiant ORCID'],
    tips: ['Écris un peu chaque jour, même 30 minutes : la rédaction finale sera beaucoup plus facile.'],
    pitfalls: ['Garder ses seules données sur un ordinateur portable sans copie.'],
    resources: ['zotero.org', 'orcid.org'],
  },
  {
    key: 'relation-encadrement',
    phase: 'demarrage',
    title: 'Fixer les règles de collaboration avec l’encadrement',
    summary: 'Clarifier par écrit les attentes mutuelles : réunions, délais, publications, autonomie, communication.',
    timing: 'Mois 1 à 2',
    details:
      'Beaucoup de difficultés en thèse viennent d’attentes implicites jamais discutées. Une réunion de lancement dédiée à ces règles, suivie d’un compte rendu écrit, évite la plupart des malentendus.\n\n' +
      'Sujets à aborder : fréquence et format des réunions, délai attendu pour les relectures, canal de communication, niveau d’autonomie attendu, politique de signature des articles (ordre des auteurs), participation aux conférences, horaires et congés, et la marche à suivre en cas de désaccord.\n\n' +
      'Après chaque réunion, envoie un court compte rendu (décisions, prochaines actions, échéances). Il sert de mémoire commune et de preuve d’avancement.',
    tasks: [
      { key: 't1', title: 'Préparer la liste des points à clarifier' },
      { key: 't2', title: 'Tenir une réunion de lancement avec le(s) encadrant(s)' },
      { key: 't3', title: 'Rédiger et partager un compte rendu des règles convenues' },
      { key: 't4', title: 'Fixer un rythme de réunions régulières dans l’agenda' },
      { key: 't5', title: 'Identifier les personnes ressources en cas de difficulté (référent de l’école doctorale, médiateur, comité de suivi)' },
    ],
    deliverables: ['Compte rendu des règles de collaboration'],
    tips: ['Arrive toujours en réunion avec un ordre du jour et ce que tu as fait depuis la dernière fois.'],
    pitfalls: ['Attendre d’avoir des résultats « parfaits » avant de montrer son travail.'],
  },
  {
    key: 'etat-art',
    phase: 'demarrage',
    title: 'Réaliser l’état de l’art (revue de littérature)',
    summary: 'Cartographier systématiquement ce qui est connu sur ton sujet pour situer ta contribution.',
    timing: 'Mois 1 à 9, puis mise à jour continue',
    details:
      'L’état de l’art n’est pas un résumé article par article : c’est une synthèse organisée par thèmes, débats ou approches, qui montre ce qui est établi, ce qui est discuté et ce qui manque, et qui justifie ta question de recherche.\n\n' +
      'Méthode recommandée : définir des mots-clés et leurs synonymes, interroger plusieurs bases, trier sur titre et résumé, lire en entier les textes retenus, puis suivre les références citées (en amont) et les articles qui citent les textes clés (en aval).\n\n' +
      'Conserve la trace de ta stratégie de recherche (bases, équations de recherche, dates, nombre de résultats) : elle te sera demandée dans le manuscrit et rend ta revue reproductible.\n\n' +
      'Mets en place des alertes pour être averti des nouvelles publications pendant toute la thèse.',
    tasks: [
      { key: 't1', title: 'Lister les concepts clés, leurs synonymes et leurs traductions' },
      { key: 't2', title: 'Construire les équations de recherche (ET, OU, guillemets, troncatures)' },
      { key: 't3', title: 'Interroger au moins 3 bases et noter dates et nombres de résultats' },
      { key: 't4', title: 'Trier les résultats sur titre et résumé, avec des critères d’inclusion écrits' },
      { key: 't5', title: 'Lire et faire une fiche pour chaque texte retenu' },
      { key: 't6', title: 'Explorer les références citées et citantes des articles clés' },
      { key: 't7', title: 'Construire un plan thématique de la revue' },
      { key: 't8', title: 'Rédiger une première version de l’état de l’art (15 à 30 pages)' },
      { key: 't9', title: 'Créer des alertes (Google Scholar, bases, sommaires de revues)' },
    ],
    deliverables: ['Stratégie de recherche documentée', 'Première version rédigée de l’état de l’art'],
    tips: [
      'Un tableau de synthèse (auteur, année, question, méthode, résultats, limites) aide énormément à repérer les tendances.',
      'Fais-toi aider par les bibliothécaires de ton université : la formation à la recherche documentaire fait partie de leur métier.',
    ],
    pitfalls: ['Lire indéfiniment sans écrire : fixe une date de première version.', 'Ne citer que des sources que l’on a soi-même lues.'],
  },
  {
    key: 'gestion-donnees',
    phase: 'demarrage',
    title: 'Rédiger le plan de gestion des données (PGD)',
    summary: 'Décrire quelles données tu vas produire, comment tu vas les stocker, les protéger, les documenter et les partager.',
    timing: 'Mois 3 à 6',
    details:
      'Un plan de gestion des données (en anglais « Data Management Plan ») est un document qui décrit le cycle de vie de tes données de recherche : collecte, formats, stockage, sécurité, confidentialité, documentation, archivage et partage éventuel.\n\n' +
      'Il est de plus en plus exigé par les financeurs et les établissements, et il est indispensable dès que tu traites des données personnelles (entretiens, questionnaires, données de santé), car la réglementation sur la protection des données s’applique.\n\n' +
      'Le principe FAIR (données Faciles à trouver, Accessibles, Interopérables, Réutilisables) sert de référence.',
    tasks: [
      { key: 't1', title: 'Lister les types de données que je vais produire ou réutiliser' },
      { key: 't2', title: 'Choisir des formats ouverts et pérennes (CSV, TXT, PDF/A…) quand c’est possible' },
      { key: 't3', title: 'Identifier si je traite des données personnelles ou sensibles' },
      { key: 't4', title: 'Prévoir anonymisation ou pseudonymisation si nécessaire' },
      { key: 't5', title: 'Rédiger le PGD avec un modèle (DMP OPIDoR, Assistant PGD de l’Alliance, ou modèle de l’établissement)' },
      { key: 't6', title: 'Faire valider le PGD par l’encadrement et, si besoin, par le délégué à la protection des données' },
    ],
    deliverables: ['Plan de gestion des données validé'],
    resources: ['DMP OPIDoR (France)', 'Assistant PGD de l’Alliance de recherche numérique du Canada'],
  },
  {
    key: 'planification',
    phase: 'demarrage',
    title: 'Planifier la thèse sur toute sa durée',
    summary: 'Construire un calendrier réaliste par grandes étapes, avec jalons, et le réviser régulièrement.',
    timing: 'Mois 2 à 4, puis révision tous les 6 mois',
    details:
      'Un calendrier pluriannuel (diagramme de Gantt ou simple tableau par trimestre) rend visibles les dépendances : on ne peut pas analyser des données qui ne sont pas collectées, ni soutenir sans manuscrit validé.\n\n' +
      'Pars de la date de soutenance visée et remonte le temps : soutenance, procédure administrative (souvent 2 à 3 mois), rédaction (6 à 12 mois), analyses, collecte, méthodologie. Ajoute une marge d’au moins 20 % : presque toutes les étapes prennent plus de temps que prévu.\n\n' +
      'Renseigne les échéances clés dans cette app (date d’échéance de chaque étape et tâche) pour recevoir des rappels.',
    tasks: [
      { key: 't1', title: 'Fixer une date de soutenance cible' },
      { key: 't2', title: 'Rétroplanifier les grandes phases à partir de cette date' },
      { key: 't3', title: 'Placer les jalons obligatoires de mon établissement (évaluations annuelles, examens, réinscriptions)' },
      { key: 't4', title: 'Ajouter une marge de sécurité d’au moins 20 %' },
      { key: 't5', title: 'Faire valider le calendrier par l’encadrement' },
      { key: 't6', title: 'Saisir les échéances des étapes dans l’app' },
      { key: 't7', title: 'Programmer une révision du calendrier tous les 6 mois' },
    ],
    deliverables: ['Calendrier pluriannuel validé'],
  },

  // ───────────── RECHERCHE ─────────────
  {
    key: 'methodologie',
    phase: 'recherche',
    title: 'Concevoir la méthodologie',
    summary: 'Choisir et justifier l’approche, le terrain, l’échantillon, les instruments et les méthodes d’analyse.',
    timing: 'Année 1',
    details:
      'La méthodologie relie ta question de recherche à tes données : elle explique comment tu vas obtenir une réponse crédible. Chaque choix doit être justifié par rapport à la question, et non par habitude.\n\n' +
      'Grandes familles : approches quantitatives (mesurer, tester des hypothèses, généraliser), qualitatives (comprendre des sens, des pratiques, des processus) et mixtes. En sciences expérimentales, on parle de protocole expérimental ; en sciences humaines, de terrain et de corpus.\n\n' +
      'Éléments à définir : population et échantillonnage, variables ou catégories d’analyse, instruments (questionnaire, grille d’entretien, protocole, appareils), procédure de collecte, méthode d’analyse, critères de qualité (validité, fiabilité, saturation…) et limites assumées.\n\n' +
      'Une étude pilote à petite échelle permet de tester instruments et procédures avant la collecte principale.',
    tasks: [
      { key: 't1', title: 'Choisir l’approche (quantitative, qualitative, mixte, expérimentale…) et la justifier' },
      { key: 't2', title: 'Définir population, échantillon et mode d’échantillonnage' },
      { key: 't3', title: 'Concevoir les instruments de collecte' },
      { key: 't4', title: 'Définir les méthodes d’analyse et les outils logiciels' },
      { key: 't5', title: 'Lister les limites et biais possibles et comment les réduire' },
      { key: 't6', title: 'Réaliser une étude pilote et ajuster' },
      { key: 't7', title: 'Rédiger le chapitre méthodologique provisoire' },
    ],
    deliverables: ['Protocole ou chapitre méthodologique provisoire', 'Instruments testés'],
    tips: ['Consulte un statisticien ou un méthodologue avant la collecte, pas après.'],
    pitfalls: ['Collecter des données sans savoir comment on les analysera.'],
  },
  {
    key: 'ethique',
    phase: 'recherche',
    title: 'Obtenir les autorisations éthiques et réglementaires',
    summary: 'Faire approuver ta recherche par les instances compétentes avant toute collecte impliquant des humains, des animaux ou des données sensibles.',
    timing: 'Avant toute collecte (prévoir 1 à 3 mois)',
    details:
      'Toute recherche impliquant des participants humains (entretiens, questionnaires, observations, données de santé), des animaux ou certaines ressources biologiques doit en général être examinée par un comité d’éthique avant de commencer. Collecter sans approbation peut rendre les données inutilisables et compromettre la thèse.\n\n' +
      'Les principes communs sont le consentement libre et éclairé, la confidentialité, la minimisation des risques, et une attention particulière aux personnes vulnérables.\n\n' +
      'Les autorisations peuvent aussi concerner l’accès au terrain (autorités locales, administrations, entreprises), l’exportation d’échantillons, ou l’utilisation de ressources génétiques. Renseigne-toi auprès de ton école doctorale ou programme sur les instances compétentes.',
    tasks: [
      { key: 't1', title: 'Vérifier si mon projet nécessite un avis éthique' },
      { key: 't2', title: 'Identifier le comité compétent et son calendrier de séances' },
      { key: 't3', title: 'Rédiger le formulaire de consentement et la notice d’information' },
      { key: 't4', title: 'Déposer le dossier éthique' },
      { key: 't5', title: 'Répondre aux demandes de modification du comité' },
      { key: 't6', title: 'Obtenir les autorisations d’accès au terrain' },
      { key: 't7', title: 'Archiver toutes les approbations (elles seront demandées par les revues)' },
    ],
    deliverables: ['Approbation éthique', 'Autorisations de terrain'],
    pitfalls: ['Commencer la collecte « en attendant » la réponse du comité.'],
  },
  {
    key: 'financement-terrain',
    phase: 'recherche',
    title: 'Financer le terrain, les analyses et les conférences',
    summary: 'Chiffrer les dépenses de recherche et chercher les aides ciblées, distinctes de la bourse principale.',
    timing: '3 à 6 mois avant chaque dépense importante',
    details:
      'Même avec une bourse de thèse, les dépenses de recherche (déplacements de terrain, indemnisation des participants, analyses en laboratoire, transcriptions, logiciels, frais de conférence et de publication) doivent souvent être financées à part.\n\n' +
      'Sources habituelles : budget du laboratoire ou des projets de ton directeur, aides à la mobilité de l’école doctorale, bourses de terrain d’organismes et de fondations, bourses de voyage des sociétés savantes et des conférences, programmes de coopération (pour les séjours à l’étranger).\n\n' +
      'Commence par un budget détaillé de la thèse : c’est ce document que demanderont toutes les sources de financement, et il permet à ton directeur d’anticiper ce que le laboratoire peut prendre en charge.\n\n' +
      'Pour les frais de publication en accès ouvert, renseigne-toi : beaucoup de revues accordent des exonérations aux auteurs de pays à revenu faible, et certaines institutions ont des accords qui couvrent ces frais.',
    tasks: [
      { key: 't1', title: 'Établir le budget détaillé de la recherche, poste par poste' },
      { key: 't2', title: 'Demander au directeur ce que le laboratoire ou les projets peuvent couvrir' },
      { key: 't3', title: 'Identifier les aides à la mobilité et aux conférences de mon ED' },
      { key: 't4', title: 'Chercher des bourses de terrain dans l’onglet Bourses et sur les sites des fondations de ma discipline' },
      { key: 't5', title: 'Repérer les bourses de voyage des conférences visées' },
      { key: 't6', title: 'Vérifier les exonérations de frais de publication des revues ciblées' },
      { key: 't7', title: 'Conserver tous les justificatifs de dépenses' },
    ],
    deliverables: ['Budget de la recherche', 'Financements de terrain et de conférences obtenus'],
  },
  {
    key: 'collecte',
    phase: 'recherche',
    title: 'Collecter les données',
    summary: 'Mener le terrain, les expériences ou la constitution du corpus de façon rigoureuse et documentée.',
    timing: 'Années 1 à 2 (variable selon la discipline)',
    details:
      'La collecte est souvent la phase la plus imprévisible : refus de participants, pannes, météo, délais administratifs. Prévois des solutions de repli et documente tout ce qui s’écarte du protocole.\n\n' +
      'Tiens un journal de terrain ou de laboratoire daté : conditions, incidents, décisions, idées. Ces notes sont précieuses pour la rédaction de la méthodologie et pour expliquer des résultats inattendus.\n\n' +
      'Sauvegarde les données brutes dès leur collecte et ne les modifie jamais : travaille toujours sur des copies.',
    tasks: [
      { key: 't1', title: 'Préparer la logistique (déplacements, matériel, contacts, budget)' },
      { key: 't2', title: 'Définir un plan B pour les principaux risques' },
      { key: 't3', title: 'Collecter les données selon le protocole' },
      { key: 't4', title: 'Tenir un journal de collecte daté' },
      { key: 't5', title: 'Sauvegarder les données brutes après chaque session' },
      { key: 't6', title: 'Faire un point d’étape avec l’encadrement à mi-collecte' },
      { key: 't7', title: 'Documenter les écarts au protocole' },
    ],
    deliverables: ['Données brutes complètes et sauvegardées', 'Journal de collecte'],
  },
  {
    key: 'analyse',
    phase: 'recherche',
    title: 'Analyser les données et interpréter les résultats',
    summary: 'Nettoyer, analyser et interpréter les données en lien avec la question de recherche et la littérature.',
    timing: 'Années 2 à 3',
    details:
      'Commence par la préparation des données : vérification, nettoyage, codage, documentation (dictionnaire des variables ou livre de codes). Toutes les transformations doivent être traçables, idéalement par des scripts plutôt que par des manipulations manuelles.\n\n' +
      'L’analyse suit le plan défini dans la méthodologie ; les analyses exploratoires supplémentaires sont possibles mais doivent être présentées comme telles.\n\n' +
      'L’interprétation consiste à dire ce que signifient les résultats au regard de ta question et de l’état de l’art : confirment-ils, nuancent-ils ou contredisent-ils les travaux existants ? Quelles en sont les limites ?',
    tasks: [
      { key: 't1', title: 'Nettoyer et documenter les données (dictionnaire ou livre de codes)' },
      { key: 't2', title: 'Écrire des scripts d’analyse reproductibles' },
      { key: 't3', title: 'Réaliser les analyses prévues' },
      { key: 't4', title: 'Produire tableaux et figures provisoires' },
      { key: 't5', title: 'Confronter les résultats à l’état de l’art' },
      { key: 't6', title: 'Présenter les résultats à l’encadrement et en séminaire interne' },
      { key: 't7', title: 'Rédiger au fil de l’eau les sections « résultats »' },
    ],
    deliverables: ['Résultats analysés', 'Figures et tableaux', 'Scripts ou procédures d’analyse documentés'],
    tips: ['Garde un fichier « résultats négatifs et impasses » : ils nourrissent la discussion et évitent de refaire les mêmes erreurs.'],
  },
  {
    key: 'integrite',
    phase: 'recherche',
    title: 'Respecter l’intégrité scientifique',
    summary: 'Connaître et appliquer les règles de conduite responsable de la recherche tout au long de la thèse.',
    timing: 'Dès le début, en continu',
    details:
      'L’intégrité scientifique regroupe les règles qui garantissent l’honnêteté et la fiabilité de la recherche. Les manquements graves sont la fabrication de données, la falsification de résultats et le plagiat ; ils peuvent entraîner l’annulation du diplôme.\n\n' +
      'D’autres pratiques sont aussi problématiques : auto-plagiat non signalé, sélection opportuniste des résultats, attribution injustifiée de la qualité d’auteur, non-déclaration de conflits d’intérêts.\n\n' +
      'La plupart des établissements imposent une formation à l’intégrité scientifique pendant le doctorat et soumettent le manuscrit à un logiciel de détection de similitudes avant la soutenance.',
    tasks: [
      { key: 't1', title: 'Suivre la formation à l’intégrité scientifique proposée ou exigée par mon établissement' },
      { key: 't2', title: 'Lire la charte ou le code de conduite de mon établissement' },
      { key: 't3', title: 'Citer systématiquement toutes les sources, y compris mes propres travaux antérieurs' },
      { key: 't4', title: 'Conserver les données brutes et les traces des analyses' },
      { key: 't5', title: 'Discuter tôt de l’ordre des auteurs pour chaque publication' },
    ],
    deliverables: ['Attestation de formation à l’intégrité scientifique'],
  },

  // ───────────── VALORISATION ─────────────
  {
    key: 'publications',
    phase: 'valorisation',
    title: 'Publier des articles scientifiques',
    summary: 'Transformer tes résultats en articles évalués par les pairs, pour faire connaître ton travail et renforcer ton dossier.',
    timing: 'Années 2 à 4',
    details:
      'Les attentes en publications varient beaucoup selon la discipline et l’établissement : certaines écoles doctorales exigent un ou plusieurs articles acceptés avant la soutenance, d’autres non. Vérifie la règle qui s’applique à toi et note-la dans les notes de règlement de cette étape.\n\n' +
      'Le processus type : choix de la revue, rédaction selon ses consignes aux auteurs, soumission, évaluation par les pairs (plusieurs semaines à plusieurs mois), révision et réponse point par point aux évaluateurs, puis acceptation ou refus. Un refus est fréquent et normal ; on améliore l’article et on le soumet ailleurs.\n\n' +
      'Méfie-toi des revues prédatrices : elles sollicitent par courriel, promettent une publication rapide contre paiement et n’effectuent pas de véritable évaluation. Vérifie l’indexation de la revue et demande l’avis de ton encadrement.\n\n' +
      'Certaines thèses sont rédigées « sur articles » (thèse par articles) : les articles publiés constituent les chapitres. Vérifie si ton établissement l’autorise.',
    tasks: [
      { key: 't1', title: 'Vérifier les exigences de publication de mon établissement pour soutenir' },
      { key: 't2', title: 'Identifier 3 à 5 revues cibles adaptées et reconnues' },
      { key: 't3', title: 'Lire les consignes aux auteurs de la revue choisie' },
      { key: 't4', title: 'Rédiger l’article avec les co-auteurs' },
      { key: 't5', title: 'Soumettre l’article' },
      { key: 't6', title: 'Répondre aux évaluateurs point par point et resoumettre' },
      { key: 't7', title: 'Déposer l’article dans une archive ouverte si autorisé (HAL, dépôt institutionnel…)' },
    ],
    deliverables: ['Article(s) soumis ou publié(s)'],
    tips: ['La lettre de réponse aux évaluateurs doit être polie, exhaustive, et indiquer précisément où chaque modification a été faite.'],
    pitfalls: ['Revues prédatrices', 'Attendre la fin de la thèse pour publier.'],
  },
  {
    key: 'conferences',
    phase: 'valorisation',
    title: 'Communiquer en conférences et séminaires',
    summary: 'Présenter tes travaux oralement ou par poster pour obtenir des retours et construire ton réseau.',
    timing: 'Années 2 à 4',
    details:
      'Les conférences permettent de tester tes idées devant des spécialistes, de rencontrer de futurs collègues, membres de jury ou employeurs, et de rester informé des travaux en cours.\n\n' +
      'Le processus habituel : appel à communications, soumission d’un résumé ou d’un article court, sélection, inscription, présentation orale ou poster. Les jeunes chercheurs peuvent souvent obtenir des bourses de voyage ou des frais d’inscription réduits.\n\n' +
      'Commence par les séminaires de ton laboratoire et les journées des doctorants, moins intimidants, puis vise des conférences nationales et internationales.',
    tasks: [
      { key: 't1', title: 'Présenter mon projet au séminaire du laboratoire' },
      { key: 't2', title: 'Lister les conférences de mon domaine et leurs dates limites' },
      { key: 't3', title: 'Chercher des financements (bourses de voyage, budget du laboratoire)' },
      { key: 't4', title: 'Soumettre un résumé' },
      { key: 't5', title: 'Préparer et répéter la présentation ou le poster' },
      { key: 't6', title: 'Noter les contacts et retours reçus dans le Journal' },
    ],
    deliverables: ['Communication(s) orale(s) ou poster(s)'],
  },
  {
    key: 'competences',
    phase: 'valorisation',
    title: 'Se former et développer ses compétences',
    summary: 'Suivre les formations exigées et construire les compétences utiles pour la thèse et l’après-thèse.',
    timing: 'Tout au long de la thèse',
    details:
      'Le doctorat est aussi une expérience professionnelle. La plupart des établissements imposent un volume de formations (scientifiques, méthodologiques, transversales) et demandent d’en garder la trace.\n\n' +
      'Pense à des compétences variées : méthodes et logiciels, langues (l’anglais scientifique est presque indispensable), rédaction, pédagogie (enseignement, encadrement de stagiaires), gestion de projet, communication grand public.\n\n' +
      'Tiens à jour un portfolio ou un tableau de toutes tes activités (formations, enseignements, communications, encadrements), il sera utile pour ton CV et parfois exigé pour la soutenance.',
    tasks: [
      { key: 't1', title: 'Vérifier le volume et les types de formations exigés par mon établissement' },
      { key: 't2', title: 'Établir un plan de formation annuel avec l’encadrement' },
      { key: 't3', title: 'M’inscrire aux formations prioritaires' },
      { key: 't4', title: 'Tenir un tableau de suivi des formations et activités' },
      { key: 't5', title: 'Mettre à jour mon CV de chercheur tous les 6 mois' },
    ],
    deliverables: ['Tableau ou portfolio des compétences à jour'],
  },
  {
    key: 'suivi-annuel',
    phase: 'valorisation',
    title: 'Passer les évaluations annuelles de suivi',
    summary: 'Préparer chaque bilan annuel d’avancement exigé par l’établissement, condition habituelle de la réinscription.',
    timing: 'Chaque année',
    details:
      'Presque tous les programmes doctoraux prévoient un suivi annuel : rapport écrit, entretien ou présentation devant un comité. C’est un moment de contrôle mais aussi une occasion de recevoir des conseils extérieurs et de signaler d’éventuelles difficultés.\n\n' +
      'Un bon rapport annuel présente : l’avancement par rapport au calendrier, les résultats obtenus, les difficultés et les solutions envisagées, les formations et communications réalisées, et le plan pour l’année suivante.\n\n' +
      'Reporte ci-dessous, dans les notes de règlement, le format et les dates exacts demandés par ton établissement.',
    tasks: [
      { key: 't1', title: 'Noter la date de l’évaluation de cette année' },
      { key: 't2', title: 'Rédiger le rapport d’avancement' },
      { key: 't3', title: 'Faire relire le rapport par l’encadrement' },
      { key: 't4', title: 'Préparer la présentation orale (10 à 20 minutes)' },
      { key: 't5', title: 'Passer l’évaluation et noter les recommandations' },
      { key: 't6', title: 'Effectuer la réinscription administrative' },
    ],
    deliverables: ['Rapport annuel', 'Avis du comité', 'Réinscription'],
  },

  // ───────────── RÉDACTION ─────────────
  {
    key: 'plan-manuscrit',
    phase: 'redaction',
    title: 'Construire le plan détaillé du manuscrit',
    summary: 'Définir la structure, l’argument central et le contenu de chaque chapitre avant d’écrire.',
    timing: '6 à 12 mois avant le dépôt',
    details:
      'Le manuscrit raconte une démonstration, pas une chronologie de tes travaux. Formule d’abord ta thèse au sens strict : l’idée principale que tu défends, en 2 ou 3 phrases.\n\n' +
      'Structure classique : introduction générale (contexte, problématique, objectifs, plan), état de l’art, cadre théorique ou conceptuel, méthodologie, résultats (un ou plusieurs chapitres), discussion, conclusion générale (apports, limites, perspectives), bibliographie, annexes. La structure varie selon les disciplines et pour les thèses par articles.\n\n' +
      'Pour chaque chapitre, écris en quelques lignes : son objectif, son contenu, sa contribution à l’argument général et les liens avec les autres chapitres.',
    tasks: [
      { key: 't1', title: 'Formuler la thèse défendue en 2 ou 3 phrases' },
      { key: 't2', title: 'Récupérer le modèle de mise en page et les consignes de l’établissement' },
      { key: 't3', title: 'Rédiger le plan détaillé avec objectif de chaque chapitre' },
      { key: 't4', title: 'Estimer le nombre de pages par chapitre' },
      { key: 't5', title: 'Faire valider le plan par l’encadrement' },
      { key: 't6', title: 'Fixer une échéance par chapitre dans l’app' },
    ],
    deliverables: ['Plan détaillé validé', 'Calendrier de rédaction'],
  },
  {
    key: 'ecriture',
    phase: 'redaction',
    title: 'Rédiger les chapitres',
    summary: 'Écrire régulièrement, chapitre par chapitre, en faisant relire au fur et à mesure.',
    timing: '6 à 12 mois',
    details:
      'La rédaction avance mieux avec une routine quotidienne et des objectifs mesurables (nombre de mots ou de pages) qu’avec de longues sessions irrégulières. Sépare l’écriture du premier jet de la correction.\n\n' +
      'Un ordre souvent efficace : méthodologie et résultats d’abord (les plus concrets), puis discussion, état de l’art mis à jour, et enfin introduction et conclusion générales, écrites quand l’ensemble est stabilisé.\n\n' +
      'Envoie les chapitres à l’encadrement au fur et à mesure plutôt que le manuscrit entier à la fin, et note pour chaque envoi la date et le délai de retour convenu.',
    tasks: [
      { key: 't1', title: 'Fixer un objectif d’écriture quotidien ou hebdomadaire' },
      { key: 't2', title: 'Rédiger le chapitre méthodologie' },
      { key: 't3', title: 'Rédiger le ou les chapitres de résultats' },
      { key: 't4', title: 'Rédiger la discussion' },
      { key: 't5', title: 'Mettre à jour l’état de l’art' },
      { key: 't6', title: 'Rédiger l’introduction générale' },
      { key: 't7', title: 'Rédiger la conclusion générale' },
      { key: 't8', title: 'Rédiger le résumé (dans les langues exigées) et les mots-clés' },
    ],
    deliverables: ['Version complète du manuscrit'],
    tips: ['Termine chaque session au milieu d’une phrase facile : il est plus simple de reprendre le lendemain.'],
  },
  {
    key: 'revision',
    phase: 'redaction',
    title: 'Réviser et finaliser le manuscrit',
    summary: 'Intégrer les relectures, harmoniser, vérifier les références, la forme et l’originalité.',
    timing: '2 à 3 mois avant le dépôt',
    details:
      'La révision se fait en plusieurs passes, chacune avec un objectif : cohérence de l’argument, transitions entre chapitres, clarté du style, exactitude des figures et tableaux, références, puis orthographe et mise en page.\n\n' +
      'Vérifie que chaque référence citée figure dans la bibliographie et inversement, que la numérotation des figures et tableaux est correcte, et que les sigles sont définis.\n\n' +
      'Passe toi-même le manuscrit dans l’outil de détection de similitudes de ton établissement, s’il est accessible, pour corriger les citations oubliées avant le dépôt officiel.',
    tasks: [
      { key: 't1', title: 'Intégrer les retours de l’encadrement' },
      { key: 't2', title: 'Faire relire par au moins une personne extérieure' },
      { key: 't3', title: 'Vérifier la cohérence citations / bibliographie' },
      { key: 't4', title: 'Vérifier figures, tableaux, sigles, numérotation, table des matières' },
      { key: 't5', title: 'Appliquer le modèle de mise en page officiel' },
      { key: 't6', title: 'Passer le manuscrit dans un logiciel de détection de similitudes' },
      { key: 't7', title: 'Obtenir l’accord de l’encadrement pour engager la procédure de soutenance' },
    ],
    deliverables: ['Manuscrit final approuvé par l’encadrement'],
  },

  // ───────────── SOUTENANCE ─────────────
  {
    key: 'preparation-oral',
    phase: 'soutenance',
    title: 'Préparer la présentation orale',
    summary: 'Construire une présentation claire et s’entraîner à répondre aux questions du jury.',
    timing: '1 à 2 mois avant la soutenance',
    details:
      'La présentation dure en général entre 20 et 45 minutes selon les établissements et les disciplines ; elle est suivie de questions du jury qui peuvent durer plus longtemps que l’exposé.\n\n' +
      'L’exposé doit mettre en avant la question, la démarche, les principaux résultats et ta contribution, sans tout répéter du manuscrit. Prévois des diapositives de secours pour les questions probables.\n\n' +
      'Les rapports des évaluateurs, lorsqu’ils te sont transmis avant la soutenance, indiquent les points que le jury risque d’aborder : prépare une réponse à chacune de leurs remarques.',
    tasks: [
      { key: 't1', title: 'Vérifier la durée imposée de l’exposé' },
      { key: 't2', title: 'Construire le plan de la présentation' },
      { key: 't3', title: 'Préparer les diapositives et des diapositives de secours' },
      { key: 't4', title: 'Lister les questions probables et préparer les réponses' },
      { key: 't5', title: 'Faire au moins deux répétitions devant des collègues' },
      { key: 't6', title: 'Organiser la logistique (salle, matériel, visioconférence, pot éventuel)' },
    ],
    deliverables: ['Présentation finale', 'Liste de questions-réponses'],
  },
  {
    key: 'jour-j',
    phase: 'soutenance',
    title: 'Soutenir la thèse',
    summary: 'Le jour de la soutenance : exposé, échanges avec le jury, délibération et proclamation.',
    timing: 'Jour J',
    details:
      'La soutenance se déroule généralement ainsi : ouverture par le président du jury, exposé du candidat, questions de chaque membre du jury, délibération à huis clos, puis annonce de la décision.\n\n' +
      'Pendant les questions, prends le temps de réfléchir, reformule si besoin, reconnais les limites de ton travail sans te dévaloriser. Le jury attend un échange entre chercheurs, pas un examen scolaire.\n\n' +
      'Le jury peut demander des corrections au manuscrit, mineures ou plus importantes, à effectuer dans un délai fixé.',
    tasks: [
      { key: 't1', title: 'Vérifier le matériel une heure avant' },
      { key: 't2', title: 'Avoir avec moi le manuscrit annoté et mes notes de réponses' },
      { key: 't3', title: 'Noter toutes les remarques du jury pendant les questions' },
      { key: 't4', title: 'Récupérer le procès-verbal et la liste des corrections éventuelles' },
    ],
    deliverables: ['Procès-verbal de soutenance'],
  },
  // ───────────── AJOUTS ─────────────
  {
    key: 'antiplagiat',
    phase: 'redaction',
    title: 'Vérifier le manuscrit avec un logiciel de similitude',
    summary: 'Passer le manuscrit dans l’outil de détection de similitudes de l’établissement avant l’envoi aux rapporteurs, puis traiter chaque passage signalé.',
    timing: '1 à 2 mois avant l’envoi aux rapporteurs',
    details:
      'La plupart des établissements soumettent les thèses à un logiciel de détection de similitudes (Compilatio, Turnitin ou équivalent), et beaucoup en font une condition de l’autorisation de soutenance.\n\n' +
      'Le logiciel ne détecte pas le plagiat : il signale des passages identiques ou proches de textes existants. Un taux élevé peut venir de citations correctement référencées, de ta bibliographie ou de tes propres articles déjà publiés ; à l’inverse, un taux faible ne garantit pas l’absence de plagiat. C’est donc l’analyse passage par passage qui compte.\n\n' +
      'Réutiliser ses propres articles publiés est courant dans une thèse, mais il faut le signaler clairement (mention en début de chapitre) et respecter les droits de l’éditeur.',
    tasks: [
      { key: 't1', title: 'Demander à l’ED ou à la bibliothèque quel outil est utilisé et qui lance l’analyse' },
      { key: 't2', title: 'Lancer une analyse sur la version quasi finale du manuscrit' },
      { key: 't3', title: 'Examiner chaque passage signalé et classer : citation correcte, auto-réutilisation, reformulation insuffisante' },
      { key: 't4', title: 'Corriger les reformulations insuffisantes et compléter les références manquantes' },
      { key: 't5', title: 'Signaler la réutilisation de mes articles publiés et vérifier les droits des éditeurs' },
      { key: 't6', title: 'Conserver le rapport final et le transmettre si l’ED l’exige' },
    ],
    deliverables: ['Rapport d’analyse de similitude', 'Manuscrit corrigé'],
    pitfalls: ['Paniquer devant un pourcentage global sans lire le détail', 'Retoucher des citations entre guillemets pour faire baisser le taux'],
  },
  {
    key: 'apres-these',
    phase: 'soutenance',
    title: 'Préparer l’après-thèse : carrière et valorisation',
    summary: 'Anticiper dès la dernière année la suite : postdoctorat, poste académique, emploi hors université, et valorisation du doctorat.',
    timing: 'Dès 12 mois avant la soutenance, puis après',
    details:
      'Les candidatures aux postdoctorats et aux postes se préparent souvent un an à l’avance : les bourses postdoctorales ont des dates limites fixes, parfois avant même la soutenance. Attendre d’avoir soutenu pour chercher crée fréquemment une période sans revenu.\n\n' +
      'Le doctorat ouvre trois grandes voies : la carrière académique (postdoctorat, puis poste d’enseignant-chercheur ou de chercheur), la recherche hors université (entreprises, organismes publics, ONG, organisations internationales) et les métiers où les compétences du doctorat sont recherchées sans être de la recherche (conseil, gestion de projet, analyse de données, politique publique).\n\n' +
      'Dans tous les cas, il faut traduire la thèse en compétences lisibles par un recruteur : gestion d’un projet de plusieurs années, analyse, rédaction, communication, autonomie, et les compétences techniques propres à ton domaine.',
    tasks: [
      { key: 't1', title: 'Choisir la ou les voies visées (académique, recherche hors université, autre)' },
      { key: 't2', title: 'Mettre à jour mon CV académique et rédiger un CV court orienté compétences' },
      { key: 't3', title: 'Repérer les bourses postdoctorales et les offres, avec leurs dates limites' },
      { key: 't4', title: 'Contacter des laboratoires ou équipes d’accueil potentielles' },
      { key: 't5', title: 'Activer mon réseau : encadrants, jury, collègues de conférences, anciens doctorants' },
      { key: 't6', title: 'Créer ou mettre à jour mes profils publics (ORCID, page de laboratoire, réseau professionnel)' },
      { key: 't7', title: 'Valoriser la thèse : articles issus des chapitres restants, version grand public, données ouvertes' },
    ],
    deliverables: ['CV académique et CV court', 'Liste des candidatures avec dates limites'],
    tips: ['Ajoute les postdoctorats et les postes visés dans l’onglet Bourses comme candidatures : tu recevras les rappels.'],
  },
];
