import { Country } from '../lib/types';

export type FundingType = 'these' | 'mobilite' | 'terrain' | 'conference' | 'plateforme';

export type Funding = {
  id: string;
  name: string;
  organization: string;
  /** Pays où l’on fait (ou passe une partie de) la thèse. */
  studyIn: Country[] | 'tous';
  /** Profils admissibles, en clair. */
  eligibility: string;
  type: FundingType;
  description: string;
  /** Période de candidature habituelle, à vérifier chaque année. */
  period?: string;
  /** Vide quand il n’y a pas de site unique (ex. ton établissement). */
  url: string;
  forCotutelle?: boolean;
  forMalagasy?: boolean;
};

export const FUNDING_TYPES: Record<FundingType, string> = {
  these: 'Financement de thèse',
  mobilite: 'Mobilité / séjour',
  terrain: 'Terrain et recherche',
  conference: 'Conférences',
  plateforme: 'Sites d’offres',
};

/**
 * Répertoire de programmes existants. Les montants et dates changent chaque année :
 * l’app n’affiche volontairement aucun montant ; toujours vérifier sur le site officiel.
 */
export const FUNDING: Funding[] = [
  // ── France
  {
    id: 'fr-contrat-doctoral', name: 'Contrat doctoral', organization: 'Établissements et écoles doctorales', studyIn: ['FR'], type: 'these',
    eligibility: 'Toutes nationalités, titulaire d’un master ou équivalent, sur concours de l’école doctorale.',
    description: 'Contrat de travail de 3 ans avec un établissement d’enseignement supérieur ou de recherche. Les sujets financés sont publiés par les ED et les laboratoires ; l’attribution se fait souvent sur audition.',
    period: 'Surtout de mars à juin pour une rentrée à l’automne', url: 'https://www.enseignementsup-recherche.gouv.fr',
  },
  {
    id: 'fr-cifre', name: 'Convention CIFRE', organization: 'ANRT', studyIn: ['FR'], type: 'these',
    eligibility: 'Doctorant recruté par une entreprise, une association ou une collectivité implantée en France, en partenariat avec un laboratoire.',
    description: 'Thèse réalisée en tant que salarié de la structure d’accueil, qui reçoit une subvention de l’ANRT. Le candidat doit trouver lui-même le trio entreprise, laboratoire et sujet.',
    period: 'Dépôt possible toute l’année', url: 'https://www.anrt.asso.fr',
  },
  {
    id: 'fr-eiffel', name: 'Bourse d’excellence Eiffel (volet doctorat)', organization: 'Ministère de l’Europe et des Affaires étrangères / Campus France', studyIn: ['FR'], type: 'mobilite', forCotutelle: true, forMalagasy: true,
    eligibility: 'Étudiants étrangers, candidature présentée par un établissement français, pour une mobilité doctorale en cotutelle ou codirection.',
    description: 'Finance un séjour de recherche en France dans le cadre d’une cotutelle ou d’une codirection. Le dossier est déposé par l’établissement français, pas par le candidat.',
    period: 'Appel annuel, souvent à l’automne ; vérifier le calendrier de l’établissement', url: 'https://www.campusfrance.org/fr/eiffel',
  },
  {
    id: 'fr-bgf', name: 'Bourses du gouvernement français (BGF)', organization: 'Ambassades de France', studyIn: ['FR'], type: 'mobilite', forCotutelle: true, forMalagasy: true,
    eligibility: 'Ressortissants étrangers, selon les priorités de chaque ambassade.',
    description: 'Bourses gérées par le service de coopération de chaque ambassade ; elles financent souvent des séjours en France dans le cadre de thèses en cotutelle. Pour Madagascar, se renseigner auprès de l’Ambassade de France à Madagascar et de Campus France Madagascar.',
    period: 'Variable selon l’ambassade', url: 'https://www.campusfrance.org',
  },
  {
    id: 'fr-loreal', name: 'Prix Jeunes Talents Pour les Femmes et la Science', organization: 'Fondation L’Oréal et UNESCO', studyIn: 'tous', type: 'terrain', forMalagasy: true,
    eligibility: 'Doctorantes et post-doctorantes en sciences ; programmes nationaux (dont France) et régionaux (dont Afrique subsaharienne).',
    description: 'Prix accompagnés d’une dotation et d’une formation, attribués à des jeunes chercheuses en sciences. Vérifie l’édition ouverte pour ta région.',
    url: 'https://www.forwomeninscience.com',
  },

  // ── Canada
  {
    id: 'ca-tri', name: 'Bourses d’études supérieures doctorales des trois organismes (CRSH, CRSNG, IRSC)', organization: 'Gouvernement du Canada', studyIn: ['CA'], type: 'these',
    eligibility: 'Principalement citoyens canadiens et résidents permanents ; vérifier les exceptions.',
    description: 'Bourses fédérales de doctorat. Le programme a été restructuré à partir de 2024-2025 (regroupement de plusieurs bourses, dont Vanier) : vérifie l’intitulé, l’admissibilité et le calendrier en vigueur. Les candidatures passent souvent par une présélection interne de l’université.',
    period: 'Automne, avec date limite interne de l’université plus tôt', url: 'https://www.nserc-crsng.gc.ca',
  },
  {
    id: 'ca-frq', name: 'Bourses de doctorat en recherche', organization: 'Fonds de recherche du Québec (FRQ)', studyIn: ['CA'], type: 'these',
    eligibility: 'Conditions de citoyenneté ou de résidence propres au FRQ ; vérifier pour chaque concours.',
    description: 'Bourses provinciales pour les doctorants inscrits dans une université québécoise, dans tous les grands domaines.',
    period: 'Concours annuel, généralement à l’automne', url: 'https://frq.gouv.qc.ca',
  },
  {
    id: 'ca-pbeee', name: 'Programme de bourses d’excellence pour étudiants étrangers (PBEEE)', organization: 'Fonds de recherche du Québec', studyIn: ['CA'], type: 'these', forMalagasy: true,
    eligibility: 'Étudiants étrangers inscrits ou admis dans une université québécoise, sur proposition de l’université.',
    description: 'Bourses d’excellence pour les doctorants internationaux au Québec. La candidature passe par l’université d’accueil.',
    url: 'https://frq.gouv.qc.ca',
  },
  {
    id: 'ca-exemption', name: 'Exemptions des droits de scolarité majorés', organization: 'Universités québécoises / gouvernement du Québec', studyIn: ['CA'], type: 'these', forMalagasy: true,
    eligibility: 'Étudiants internationaux, selon les ententes et les critères de chaque université.',
    description: 'Réduisent les droits de scolarité au niveau payé par les étudiants québécois. Certains pays ont des ententes bilatérales ; les universités attribuent aussi des exemptions au mérite.',
    url: 'https://www.quebec.ca/education/etudier-quebec',
  },
  {
    id: 'ca-ogs', name: 'Bourse d’études supérieures de l’Ontario (BESO / OGS)', organization: 'Gouvernement de l’Ontario et universités', studyIn: ['CA'], type: 'these',
    eligibility: 'Étudiants inscrits dans une université ontarienne ; un nombre limité de bourses est ouvert aux étudiants internationaux.',
    description: 'Bourse au mérite gérée par chaque université ontarienne.',
    url: 'https://www.ontario.ca',
  },
  {
    id: 'ca-trudeau', name: 'Bourses doctorales de la Fondation Pierre Elliott Trudeau', organization: 'Fondation Pierre Elliott Trudeau', studyIn: ['CA'], type: 'these',
    eligibility: 'Doctorants en sciences humaines et sociales ; conditions détaillées sur le site.',
    description: 'Bourse prestigieuse incluant une allocation de voyage et un programme de leadership.',
    url: 'https://fondationtrudeau.ca',
  },
  {
    id: 'ca-crdi', name: 'Bourses de recherche doctorale du CRDI', organization: 'Centre de recherches pour le développement international (CRDI)', studyIn: ['CA'], type: 'terrain', forMalagasy: false,
    eligibility: 'Doctorants inscrits dans une université canadienne, menant un terrain dans un pays en développement ; vérifier les conditions de citoyenneté.',
    description: 'Finance la recherche de terrain doctorale dans les pays du Sud.',
    url: 'https://idrc-crdi.ca',
  },
  {
    id: 'ca-mitacs', name: 'Mitacs Accélération et Globalink', organization: 'Mitacs', studyIn: ['CA'], type: 'mobilite',
    eligibility: 'Doctorants inscrits au Canada (Accélération : stage avec un partenaire) et étudiants de pays partenaires (Globalink).',
    description: 'Accélération finance des stages de recherche avec une entreprise ou un organisme ; Globalink finance des séjours de recherche internationaux.',
    url: 'https://www.mitacs.ca',
  },

  // ── International, Afrique, Madagascar
  {
    id: 'int-ird-arts', name: 'Allocations de recherche pour une thèse au Sud (ARTS)', organization: 'IRD (Institut de recherche pour le développement)', studyIn: ['MG', 'FR'], type: 'mobilite', forCotutelle: true, forMalagasy: true,
    eligibility: 'Doctorants ressortissants de pays partenaires de l’IRD, encadrés en partie par un chercheur de l’IRD.',
    description: 'Finance des séjours en France pour des doctorants du Sud dont la thèse associe une équipe de l’IRD. L’IRD est présent à Madagascar.',
    url: 'https://www.ird.fr',
  },
  {
    id: 'int-auf', name: 'Bourses et appels de l’AUF', organization: 'Agence universitaire de la Francophonie', studyIn: 'tous', type: 'mobilite', forCotutelle: true, forMalagasy: true,
    eligibility: 'Doctorants des établissements membres de l’AUF ; conditions propres à chaque appel régional.',
    description: 'Appels réguliers pour des mobilités doctorales, des cotutelles ou des projets, souvent gérés par les directions régionales (Océan Indien pour Madagascar).',
    url: 'https://www.auf.org',
  },
  {
    id: 'int-daad', name: 'Bourses DAAD In-Country / In-Region (Afrique subsaharienne)', organization: 'DAAD (Office allemand d’échanges universitaires)', studyIn: ['MG'], type: 'these', forMalagasy: true,
    eligibility: 'Ressortissants d’Afrique subsaharienne inscrits dans une université de leur pays ou de leur région, dans les programmes et pays retenus chaque année.',
    description: 'Financement d’un doctorat dans son pays ou un pays voisin ; la liste des universités et programmes change selon les appels.',
    url: 'https://www.daad.de',
  },
  {
    id: 'int-owsd', name: 'OWSD PhD Fellowships', organization: 'Organization for Women in Science for the Developing World', studyIn: 'tous', type: 'these', forMalagasy: true,
    eligibility: 'Femmes ressortissantes de pays éligibles (dont Madagascar), en sciences, pour un doctorat dans un autre pays du Sud.',
    description: 'Bourses « sandwich » ou complètes pour des doctorantes scientifiques des pays les moins avancés.',
    url: 'https://owsd.net',
  },
  {
    id: 'int-twas', name: 'Bourses doctorales TWAS', organization: 'TWAS (Académie mondiale des sciences) et partenaires', studyIn: 'tous', type: 'these', forMalagasy: true,
    eligibility: 'Ressortissants de pays en développement, pour un doctorat dans un pays partenaire du Sud.',
    description: 'Programmes Sud-Sud en partenariat avec des organismes de plusieurs pays (par exemple Brésil, Chine, Inde). Disciplines scientifiques principalement.',
    url: 'https://twas.org',
  },
  {
    id: 'int-erasmus', name: 'Erasmus+ mobilité internationale de crédits', organization: 'Union européenne (via les universités)', studyIn: ['FR', 'MG'], type: 'mobilite', forCotutelle: true, forMalagasy: true,
    eligibility: 'Doctorants d’universités ayant un accord Erasmus+ avec une université européenne.',
    description: 'Finance des séjours courts entre une université européenne et une université partenaire hors Europe. Demande au service des relations internationales si un accord existe.',
    url: 'https://erasmus-plus.ec.europa.eu',
  },
  {
    id: 'int-msca', name: 'Réseaux doctoraux Marie Skłodowska-Curie (MSCA Doctoral Networks)', organization: 'Union européenne', studyIn: ['FR'], type: 'these',
    eligibility: 'Toutes nationalités ; règle de mobilité (ne pas avoir résidé longtemps dans le pays d’accueil récemment).',
    description: 'Postes doctoraux financés dans des réseaux européens, publiés sur Euraxess.',
    url: 'https://marie-sklodowska-curie-actions.ec.europa.eu',
  },
  {
    id: 'mg-organismes', name: 'Projets d’organismes de recherche présents à Madagascar', organization: 'IRD, CIRAD, Institut Pasteur de Madagascar, ONG et projets de coopération', studyIn: ['MG'], type: 'terrain', forMalagasy: true,
    eligibility: 'Selon les projets ; souvent ouverts aux doctorants des universités malgaches partenaires.',
    description: 'Ces organismes conduisent des projets de recherche qui recrutent ou financent parfois des doctorants pour le terrain et les analyses. Rapproche-toi des équipes travaillant sur ton thème.',
    url: 'https://www.ird.fr',
  },

  // ── Plateformes d’offres
  { id: 'pf-campusfrance', name: 'Campus Bourses', organization: 'Campus France', studyIn: ['FR'], type: 'plateforme', eligibility: 'Étudiants étrangers.', description: 'Moteur de recherche des bourses pour étudier en France, filtrable par nationalité et niveau.', url: 'https://campusbourses.campusfrance.org', forMalagasy: true },
  { id: 'pf-abg', name: 'Offres de thèses ABG', organization: 'Association Bernard Gregory', studyIn: ['FR'], type: 'plateforme', eligibility: 'Tous.', description: 'Offres de thèses financées et de postes pour docteurs.', url: 'https://www.abg.asso.fr' },
  { id: 'pf-euraxess', name: 'Euraxess', organization: 'Commission européenne', studyIn: 'tous', type: 'plateforme', eligibility: 'Tous.', description: 'Offres de postes doctoraux et de financements en Europe et ailleurs.', url: 'https://euraxess.ec.europa.eu' },
  { id: 'pf-ed', name: 'Site de ton école doctorale', organization: 'Ton établissement', studyIn: 'tous', type: 'plateforme', eligibility: 'Tous.', description: 'Source n° 1 : sujets financés, concours de contrats doctoraux, aides à la mobilité et aux conférences propres à l’établissement.', url: '' },

  // ── Conférences
  { id: 'conf-labo', name: 'Aides du laboratoire et de l’école doctorale', organization: 'Ton établissement', studyIn: 'tous', type: 'conference', eligibility: 'Doctorants inscrits.', description: 'La plupart des laboratoires et ED financent une partie des frais de conférence ; demande la procédure et le budget annuel disponible.', url: '' },
  { id: 'conf-societes', name: 'Bourses de voyage des sociétés savantes', organization: 'Sociétés savantes de ta discipline', studyIn: 'tous', type: 'conference', eligibility: 'Souvent réservées aux membres étudiants.', description: 'De nombreuses associations scientifiques et conférences offrent des bourses de voyage ou des inscriptions gratuites aux doctorants, en particulier ceux de pays à revenu faible.', url: '' },
];
