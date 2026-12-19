import { CountryPack } from './index';

export const MADAGASCAR: CountryPack = {
  country: 'MG',
  label: 'Madagascar',
  intro:
    'Les universités publiques malgaches (Antananarivo, Antsiranana, Fianarantsoa, Mahajanga, Toamasina, Toliara) appliquent le système LMD (Licence-Master-Doctorat). Le doctorat est préparé au sein d’une école doctorale, en principe en 3 ans après le master. Les règles (publications exigées, pré-soutenance, délais) varient selon l’université et l’école doctorale : renseigne-les dans chaque étape à partir du règlement de ton ED.',
  steps: [
    {
      key: 'mg-admission',
      phase: 'preparation',
      title: 'Être admis dans une école doctorale',
      summary: 'Obtenir l’accord d’un directeur de thèse et l’admission de l’école doctorale, puis s’inscrire chaque année.',
      timing: 'Selon le calendrier d’appel à candidatures de l’ED',
      details:
        'L’accès au doctorat requiert en principe un master (souvent un master recherche) ou un diplôme équivalent. L’école doctorale publie un appel à candidatures ou examine les dossiers au fil de l’eau selon son règlement.\n\n' +
        'Le dossier comprend généralement : le projet de thèse, l’accord écrit du directeur de thèse et de l’équipe d’accueil, les diplômes et relevés de notes, un CV. Une audition devant le conseil ou une commission de l’ED est fréquente.\n\n' +
        'L’inscription se renouvelle chaque année, souvent après avis du directeur de thèse sur l’avancement.',
      tasks: [
        { key: 't1', title: 'Identifier l’école doctorale et l’équipe d’accueil correspondant à mon sujet' },
        { key: 't2', title: 'Obtenir le règlement intérieur de l’ED et le noter dans l’app' },
        { key: 't3', title: 'Obtenir l’accord écrit du directeur de thèse' },
        { key: 't4', title: 'Constituer et déposer le dossier de candidature' },
        { key: 't5', title: 'Préparer l’audition éventuelle' },
        { key: 't6', title: 'Payer les droits et finaliser l’inscription' },
        { key: 't7', title: 'Noter la procédure et la date de réinscription annuelle' },
      ],
      deliverables: ['Admission à l’ED', 'Certificat d’inscription'],
    },
    {
      key: 'mg-financement',
      phase: 'preparation',
      title: 'Trouver un financement ou organiser l’autofinancement',
      summary: 'Identifier bourses, projets de recherche et cotutelles qui peuvent financer la thèse, le terrain et les séjours.',
      timing: 'Avant et pendant la thèse',
      details:
        'Les financements dédiés au doctorat étant rares, beaucoup de doctorants combinent plusieurs sources : bourses nationales, projets de recherche des laboratoires, partenariats avec des organismes de recherche ou des ONG, bourses de coopération internationale (par exemple via les ambassades, l’AUF, l’IRD ou Campus France), et activité professionnelle.\n\n' +
        'La cotutelle internationale permet de préparer la thèse sous la direction conjointe d’un établissement malgache et d’un établissement étranger, avec des séjours dans chaque pays et souvent un double diplôme. Elle facilite l’accès à certaines bourses et à du matériel.\n\n' +
        'Même sans bourse complète, cherche des financements ciblés pour le terrain, les analyses de laboratoire et les conférences.',
      tasks: [
        { key: 't1', title: 'Établir le budget de la thèse (vie, terrain, analyses, conférences)' },
        { key: 't2', title: 'Lister les bourses et appels à projets ouverts aux doctorants malgaches' },
        { key: 't3', title: 'Étudier la possibilité d’une cotutelle avec mon directeur' },
        { key: 't4', title: 'Demander si le laboratoire a des projets pouvant financer mon terrain' },
        { key: 't5', title: 'Préparer un dossier type réutilisable (projet, CV, lettres)' },
      ],
      deliverables: ['Plan de financement'],
    },
    {
      key: 'mg-seminaires',
      phase: 'valorisation',
      title: 'Participer aux séminaires et à l’évaluation annuelle de l’ED',
      summary: 'Présenter régulièrement l’avancement devant l’ED ou l’équipe, et valider les activités exigées pour la réinscription.',
      timing: 'Chaque année',
      details:
        'Les écoles doctorales organisent généralement des séminaires doctoraux et des présentations d’avancement. Ces exposés permettent d’être évalué, de recevoir des conseils d’autres enseignants-chercheurs et de préparer la réinscription.\n\n' +
        'Note dans la zone « règlement » les activités et le nombre de présentations exigés par ton ED.',
      tasks: [
        { key: 't1', title: 'Connaître le calendrier des séminaires de l’ED' },
        { key: 't2', title: 'Préparer la présentation annuelle d’avancement' },
        { key: 't3', title: 'Rédiger le rapport d’avancement si demandé' },
        { key: 't4', title: 'Noter les recommandations reçues dans le Journal' },
        { key: 't5', title: 'Effectuer la réinscription' },
      ],
      deliverables: ['Présentation annuelle', 'Réinscription'],
    },
    {
      key: 'mg-procedure-soutenance',
      phase: 'soutenance',
      title: 'Engager la procédure de soutenance (pré-soutenance, rapporteurs, jury)',
      summary: 'Remplir les conditions de l’ED (publications, formations), passer la pré-soutenance éventuelle, puis faire désigner rapporteurs et jury.',
      timing: 'Commencer 3 à 6 mois avant la date visée',
      details:
        'De nombreuses écoles doctorales exigent, avant la soutenance, un ou plusieurs articles publiés ou acceptés dans des revues à comité de lecture. Vérifie le nombre exigé et le type de revue admis, car c’est souvent l’étape la plus longue.\n\n' +
        'Une pré-soutenance (présentation devant une commission de l’ED ou de l’équipe) est souvent organisée pour vérifier que le travail est prêt ; elle donne lieu à des recommandations à intégrer.\n\n' +
        'Ensuite, des rapporteurs, en général des enseignants-chercheurs habilités et dont certains peuvent être extérieurs à l’université, évaluent le manuscrit. Sur la base de leurs rapports favorables, l’université autorise la soutenance devant un jury composé selon le règlement.',
      tasks: [
        { key: 't1', title: 'Vérifier les conditions de soutenance (publications, formations, durée minimale)' },
        { key: 't2', title: 'Rassembler les preuves de publication' },
        { key: 't3', title: 'Passer la pré-soutenance et intégrer les remarques' },
        { key: 't4', title: 'Proposer rapporteurs et jury avec le directeur' },
        { key: 't5', title: 'Déposer les exemplaires du manuscrit selon les règles' },
        { key: 't6', title: 'Obtenir l’autorisation de soutenance' },
      ],
      deliverables: ['Rapports favorables', 'Autorisation de soutenance'],
    },
    {
      key: 'mg-depot-final',
      phase: 'soutenance',
      title: 'Corriger et déposer la version définitive',
      summary: 'Intégrer les corrections du jury et déposer la thèse à la bibliothèque universitaire et à l’ED.',
      timing: 'Dans le délai fixé par l’ED',
      details:
        'Après la soutenance, le jury peut demander des corrections. La version définitive est ensuite déposée selon les règles de l’université (bibliothèque universitaire, ED, éventuellement dépôt numérique), condition pour obtenir l’attestation puis le diplôme.',
      tasks: [
        { key: 't1', title: 'Effectuer les corrections demandées' },
        { key: 't2', title: 'Faire valider les corrections' },
        { key: 't3', title: 'Déposer les exemplaires définitifs' },
        { key: 't4', title: 'Récupérer l’attestation de réussite' },
      ],
      deliverables: ['Version définitive déposée', 'Attestation de réussite'],
    },
  ],
  order: [
    'sujet', 'encadrement', 'mg-admission', 'mg-financement', 'dossier-bourse',
    'environnement', 'relation-encadrement', 'etat-art', 'gestion-donnees', 'planification',
    'methodologie', 'ethique', 'financement-terrain', 'collecte', 'analyse', 'integrite',
    'publications', 'conferences', 'competences', 'mg-seminaires',
    'plan-manuscrit', 'ecriture', 'revision', 'antiplagiat',
    'mg-procedure-soutenance', 'preparation-oral', 'jour-j', 'mg-depot-final', 'apres-these',
  ],
  exclude: ['suivi-annuel'],
  overrides: {
    antiplagiat: {
      detailsAppend: 'À Madagascar, demande à ton ED si une vérification de similitude est exigée et quel outil est disponible ; en cotutelle, l’établissement partenaire peut imposer sa propre procédure.',
    },
    'apres-these': {
      detailsAppend: 'À Madagascar, les postes d’enseignant-chercheur dans les universités publiques et les postes dans les centres nationaux de recherche sont ouverts par recrutement selon les procédures du ministère de l’Enseignement supérieur et de la Recherche scientifique ; renseigne-toi auprès de ton ED et de ton université sur les prochains recrutements. Les organismes internationaux présents dans le pays recrutent aussi des docteurs. Si ta bourse t’impose un retour ou un engagement de service, vérifie-en les conditions avant de candidater ailleurs.',
      tasksAppend: [
        { key: 'mg1', title: 'Me renseigner sur les recrutements d’enseignants-chercheurs et de chercheurs prévus' },
        { key: 'mg2', title: 'Vérifier si ma bourse impose un retour ou un engagement de service' },
      ],
    },
    ethique: {
      detailsAppend: 'À Madagascar, renseigne-toi auprès de ton ED sur le comité d’éthique compétent (notamment pour la recherche biomédicale) et sur les autorisations nécessaires pour la recherche dans les aires protégées, l’accès aux ressources génétiques ou l’exportation d’échantillons.',
    },
    'doctorat-salarie': {
      detailsAppend: 'À Madagascar, beaucoup de doctorants sont enseignants ou travaillent en parallèle : vérifie auprès de l’ED la durée maximale admise et les justificatifs demandés.',
    },
    publications: {
      detailsAppend: 'À Madagascar, l’exigence d’articles publiés avant la soutenance est fréquente : planifie la première soumission dès la deuxième année.',
    },
  },
};
