import { CountryPack } from './index';

export const FRANCE: CountryPack = {
  country: 'FR',
  label: 'France',
  intro:
    'Cadre de référence : arrêté du 25 mai 2016 fixant le cadre national de la formation doctorale, modifié en 2022. Durée de référence : 3 ans en équivalent temps plein, 6 ans au plus pour les doctorants qui ne s’y consacrent pas à temps plein. Les écoles doctorales (ED) précisent ces règles : complète toujours avec le règlement de la tienne.',
  steps: [
    {
      key: 'fr-financement',
      phase: 'preparation',
      title: 'Trouver le financement de la thèse',
      summary: 'Obtenir un financement couvrant la durée de la thèse ; la plupart des ED l’exigent pour l’inscription, surtout en sciences.',
      timing: 'Candidatures surtout entre février et juin pour une rentrée en septembre-octobre',
      details:
        'Le contrat doctoral est un contrat de travail de droit public de 3 ans avec un établissement d’enseignement supérieur ou de recherche ; il peut être financé par l’établissement, l’ED, une région, un organisme de recherche ou un projet de recherche. Il est souvent attribué sur concours organisé par l’ED.\n\n' +
        'La convention CIFRE (gérée par l’ANRT) permet de faire sa thèse salarié d’une entreprise, d’une association ou d’une collectivité, en lien avec un laboratoire académique. Le doctorant doit trouver lui-même le couple entreprise-laboratoire et le sujet commun avant le dépôt du dossier.\n\n' +
        'Autres sources : financements des collectivités, d’organismes (par exemple ADEME, Inria, CNRS…), de fondations, d’associations, bourses de gouvernements étrangers (notamment pour les doctorants internationaux), bourses du gouvernement français via Campus France, ou thèse en cotutelle.\n\n' +
        'Sans financement dédié, certaines ED (surtout en sciences humaines et sociales) acceptent une inscription si tu justifies de ressources suffisantes ; vérifie leur règle.',
      tasks: [
        { key: 't1', title: 'Vérifier si mon ED exige un financement et son montant minimal' },
        { key: 't2', title: 'Consulter les offres de thèses financées (site de l’ED, plateformes d’offres de thèses, sites des organismes)' },
        { key: 't3', title: 'Noter les dates des concours de contrats doctoraux de l’ED' },
        { key: 't4', title: 'Étudier la piste CIFRE et rechercher une structure d’accueil', details: 'Les conditions et la procédure sont sur le site de l’ANRT.' },
        { key: 't5', title: 'Explorer les bourses de mon pays d’origine ou de cotutelle si je suis doctorant international' },
        { key: 't6', title: 'Préparer le dossier de candidature (CV, projet, lettres, relevés de notes du master)' },
        { key: 't7', title: 'Préparer l’audition devant le jury de concours (présentation du projet en 10 à 15 minutes)' },
      ],
      deliverables: ['Financement obtenu (contrat, convention, bourse) ou justification de ressources'],
      pitfalls: ['Commencer une thèse sans financement sans en avoir mesuré les conséquences sur la durée et la réussite.'],
      resources: ['Site de ton école doctorale', 'anrt.asso.fr (CIFRE)', 'campusfrance.org'],
    },
    {
      key: 'fr-inscription',
      phase: 'preparation',
      title: 'S’inscrire en doctorat (école doctorale)',
      summary: 'Déposer le dossier auprès de l’ED, signer la charte et la convention de formation, puis effectuer l’inscription administrative.',
      timing: 'Avant le début de la thèse, puis réinscription chaque année',
      details:
        'L’inscription en doctorat se fait chaque année, auprès de l’établissement, sur proposition du directeur de l’ED après avis du directeur de thèse et du directeur de l’unité de recherche. Un diplôme national de master (ou équivalent) est en principe requis ; des dérogations sont possibles.\n\n' +
        'Beaucoup d’établissements utilisent une plateforme en ligne pour le dossier (souvent ADUM). Le dossier comprend généralement le projet de thèse, l’accord du directeur et de l’unité, la preuve du financement, les diplômes.\n\n' +
        'Deux documents sont centraux : la charte du doctorat, qui définit les droits et devoirs de chacun, et la convention de formation, signée par toi, ton directeur de thèse, le directeur de l’unité et le directeur de l’ED. La convention précise notamment l’encadrement, le calendrier, les conditions de financement et le plan de formation ; elle peut être modifiée chaque année.\n\n' +
        'Ton sujet est signalé dans theses.fr au moment de l’inscription.',
      tasks: [
        { key: 't1', title: 'Lire le règlement intérieur de l’ED et noter les points clés dans l’app' },
        { key: 't2', title: 'Créer mon compte sur la plateforme d’inscription de l’établissement' },
        { key: 't3', title: 'Constituer le dossier (projet, accords, financement, diplômes)' },
        { key: 't4', title: 'Signer la charte du doctorat' },
        { key: 't5', title: 'Rédiger et signer la convention de formation' },
        { key: 't6', title: 'Payer les droits et finaliser l’inscription administrative' },
        { key: 't7', title: 'Vérifier le signalement de ma thèse sur theses.fr' },
        { key: 't8', title: 'Si doctorant international : visa, titre de séjour, sécurité sociale' },
      ],
      deliverables: ['Charte signée', 'Convention de formation signée', 'Certificat d’inscription'],
      resources: ['theses.fr', 'Arrêté du 25 mai 2016 sur legifrance.gouv.fr'],
    },
    {
      key: 'fr-formations',
      phase: 'valorisation',
      title: 'Suivre les formations de l’école doctorale et tenir le portfolio',
      summary: 'Valider le volume de formations exigé par l’ED et documenter tes compétences dans le portfolio du doctorant.',
      timing: 'Années 1 à 3',
      details:
        'L’arrêté de 2016 prévoit que l’ED propose des formations utiles au projet de recherche et au projet professionnel, et qu’un portfolio du doctorant recense ses activités de formation, d’enseignement, de diffusion de la culture scientifique et de valorisation.\n\n' +
        'Chaque ED fixe le nombre d’heures ou de crédits à valider avant la soutenance et leur répartition (scientifiques, transversales, insertion professionnelle). Une formation à l’éthique de la recherche et à l’intégrité scientifique est obligatoire.\n\n' +
        'Les missions complémentaires (enseignement, diffusion, expertise) sont possibles, notamment pour les contractuels doctoraux.',
      tasks: [
        { key: 't1', title: 'Noter le nombre d’heures ou crédits exigés par mon ED' },
        { key: 't2', title: 'Suivre la formation obligatoire à l’éthique et à l’intégrité scientifique' },
        { key: 't3', title: 'M’inscrire aux formations de l’année via le catalogue de l’ED' },
        { key: 't4', title: 'Mettre à jour le portfolio après chaque activité' },
        { key: 't5', title: 'Vérifier en dernière année que le quota est atteint' },
      ],
      deliverables: ['Portfolio à jour', 'Attestations de formation'],
    },
    {
      key: 'fr-csi',
      phase: 'valorisation',
      title: 'Préparer le comité de suivi individuel (CSI)',
      summary: 'Entretien annuel avec un comité indépendant de l’encadrement, qui évalue l’avancement et les conditions de la thèse.',
      timing: 'Chaque année, avant la réinscription',
      details:
        'Le comité de suivi individuel veille au bon déroulement de la thèse. Au cours d’un entretien, il évalue tes conditions de formation et l’avancée de tes recherches, puis formule des recommandations et transmet un rapport à l’ED, à toi et à ton directeur de thèse. Ses membres ne participent pas à la direction de ta thèse.\n\n' +
        'Le CSI est aussi chargé d’être attentif à toute forme de conflit, de discrimination ou de harcèlement. Une partie de l’entretien a habituellement lieu sans l’encadrement : c’est le moment d’évoquer d’éventuelles difficultés.\n\n' +
        'La composition, le calendrier et les documents attendus (rapport écrit, présentation) sont fixés par ton ED.',
      tasks: [
        { key: 't1', title: 'Connaître la composition de mon CSI et la date de la réunion' },
        { key: 't2', title: 'Rédiger le rapport d’avancement demandé par l’ED' },
        { key: 't3', title: 'Préparer une présentation courte de l’avancement' },
        { key: 't4', title: 'Lister les difficultés éventuelles à évoquer en entretien individuel' },
        { key: 't5', title: 'Récupérer le rapport du CSI et noter les recommandations dans le Journal' },
        { key: 't6', title: 'Effectuer la réinscription annuelle' },
      ],
      deliverables: ['Rapport du CSI', 'Réinscription annuelle'],
    },
    {
      key: 'fr-procedure-soutenance',
      phase: 'soutenance',
      title: 'Engager la procédure de soutenance',
      summary: 'Proposer rapporteurs et jury, déposer le manuscrit et obtenir l’autorisation de soutenance.',
      timing: 'Commencer 3 à 4 mois avant la date visée',
      details:
        'Le directeur de thèse propose, et le chef d’établissement désigne, au moins deux rapporteurs, sur avis du directeur de l’ED. Ils sont habilités à diriger des recherches ou de rang équivalent (des règles particulières existent pour les spécialistes étrangers) et extérieurs à l’ED et à l’établissement. Ils rendent un rapport écrit au moins 14 jours avant la soutenance ; ces rapports conditionnent l’autorisation de soutenir.\n\n' +
        'Le jury compte entre 4 et 8 membres. Au moins la moitié sont extérieurs à l’ED et à l’établissement, et au moins la moitié sont professeurs ou assimilés. La composition doit permettre une représentation équilibrée des femmes et des hommes. Le président est un professeur ou assimilé. Le directeur de thèse fait partie du jury mais ne prend pas part à la décision.\n\n' +
        'L’établissement fixe les délais de dépôt du manuscrit (souvent sous forme électronique) avant la soutenance, ainsi que les formulaires à remplir. Les délais administratifs sont souvent de deux à trois mois au total : renseigne-toi tôt.',
      tasks: [
        { key: 't1', title: 'Récupérer le calendrier et les formulaires de soutenance de mon établissement' },
        { key: 't2', title: 'Choisir avec l’encadrement les rapporteurs et vérifier leur éligibilité' },
        { key: 't3', title: 'Composer le jury en respectant les règles de composition' },
        { key: 't4', title: 'Contacter rapporteurs et membres du jury pour obtenir leur accord et fixer la date' },
        { key: 't5', title: 'Déposer le manuscrit dans les délais et selon le format demandé' },
        { key: 't6', title: 'Vérifier que les rapports sont reçus au moins 14 jours avant' },
        { key: 't7', title: 'Obtenir l’autorisation de soutenance du chef d’établissement' },
        { key: 't8', title: 'Organiser la logistique et la diffusion de l’annonce' },
      ],
      deliverables: ['Rapports des rapporteurs', 'Autorisation de soutenance'],
      resources: ['Arrêté du 25 mai 2016 modifié (articles sur la soutenance)'],
    },
    {
      key: 'fr-apres-soutenance',
      phase: 'soutenance',
      title: 'Prêter serment, corriger et déposer la version définitive',
      summary: 'Après l’admission : serment d’intégrité, corrections éventuelles, dépôt final et diffusion de la thèse.',
      timing: 'Jour J et dans les 3 mois suivants',
      details:
        'Depuis la réforme de 2022, le docteur prête, à l’issue de la soutenance et si le jury l’admet, un serment d’intégrité scientifique.\n\n' +
        'Si le jury demande des corrections, tu disposes en principe de trois mois pour déposer la version corrigée. Le diplôme n’est délivré qu’après ce dépôt.\n\n' +
        'La version définitive est déposée sous forme électronique ; elle est signalée dans theses.fr et peut être diffusée en ligne, selon l’autorisation que tu donnes et sous réserve de confidentialité éventuelle.',
      tasks: [
        { key: 't1', title: 'Prêter le serment d’intégrité scientifique' },
        { key: 't2', title: 'Effectuer les corrections demandées par le jury' },
        { key: 't3', title: 'Faire valider les corrections par le président du jury ou le directeur, selon la règle de l’établissement' },
        { key: 't4', title: 'Déposer la version définitive et remplir l’autorisation de diffusion' },
        { key: 't5', title: 'Récupérer l’attestation de réussite, puis le diplôme' },
      ],
      deliverables: ['Version définitive déposée', 'Attestation de réussite'],
    },
  ],
  order: [
    'sujet', 'encadrement', 'fr-financement', 'fr-inscription', 'dossier-bourse',
    'environnement', 'relation-encadrement', 'etat-art', 'gestion-donnees', 'planification',
    'methodologie', 'ethique', 'financement-terrain', 'collecte', 'analyse', 'integrite',
    'publications', 'conferences', 'competences', 'fr-formations', 'fr-csi',
    'plan-manuscrit', 'ecriture', 'revision', 'antiplagiat',
    'fr-procedure-soutenance', 'preparation-oral', 'jour-j', 'fr-apres-soutenance', 'apres-these',
  ],
  exclude: ['suivi-annuel'],
  overrides: {
    antiplagiat: {
      detailsAppend: 'En France, la plupart des universités utilisent Compilatio ; l’analyse est souvent lancée par la bibliothèque ou l’ED au moment du dépôt de la thèse avant soutenance. Vérifie le seuil et la procédure dans le règlement de ton ED.',
    },
    'apres-these': {
      detailsAppend: 'En France, candidater aux postes de maître de conférences suppose en principe d’être qualifié par une section du Conseil national des universités (CNU), sauf dérogations prévues depuis la loi de programmation de la recherche de 2020. La campagne se déroule sur l’application Galaxie, avec une inscription à l’automne : vérifie le calendrier de l’année, car il faut souvent s’inscrire avant même d’avoir soutenu. L’Association Bernard Gregory (ABG) et l’Apec publient des offres pour docteurs, et les bourses postdoctorales Marie Skłodowska-Curie financent une mobilité en Europe.',
      tasksAppend: [
        { key: 'fr1', title: 'M’inscrire à la qualification CNU sur Galaxie si je vise un poste de maître de conférences' },
        { key: 'fr2', title: 'Consulter les offres pour docteurs (ABG, Apec, organismes de recherche)' },
      ],
    },
    'gestion-donnees': {
      detailsAppend: 'En France, le traitement de données personnelles relève du RGPD : contacte le délégué à la protection des données (DPO) de ton établissement.',
    },
    ethique: {
      detailsAppend: 'En France, les recherches impliquant la personne humaine au sens du Code de la santé publique nécessitent l’avis d’un comité de protection des personnes (CPP). Les autres projets sont souvent examinés par le comité d’éthique de l’établissement (CER). L’expérimentation animale nécessite une autorisation de projet après avis d’un comité d’éthique en expérimentation animale.',
    },
    interruptions: {
      detailsAppend: 'En France (arrêté du 25 mai 2016) : une césure d’une durée maximale d’un an, insécable, peut être accordée une seule fois, sur demande motivée, avec l’accord de l’employeur le cas échéant. La durée de préparation est prolongée, si le doctorant le demande, après un congé de maternité, de paternité, d’accueil de l’enfant ou d’adoption, un congé parental, un congé de maladie de plus de quatre mois consécutifs ou un congé d’au moins deux mois suite à un accident du travail. Des prolongations d’un an peuvent aussi être accordées à titre dérogatoire.',
    },
    enseignement: {
      detailsAppend: 'En France, les doctorants contractuels peuvent effectuer des activités complémentaires (enseignement, diffusion, valorisation, expertise) dans une limite fixée par la réglementation ; elles sont rémunérées en plus du contrat.',
    },
    'propriete-intellectuelle': {
      detailsAppend: 'En France, la soutenance peut, à titre exceptionnel, se tenir à huis clos si le sujet présente un caractère de confidentialité avéré, sur décision du chef d’établissement. En CIFRE, la propriété des résultats est réglée par le contrat de collaboration entre l’entreprise et le laboratoire.',
    },
    publications: { tasksAppend: [{ key: 'fr1', title: 'Déposer mes publications sur HAL (archive ouverte nationale)' }] },
  },
};
