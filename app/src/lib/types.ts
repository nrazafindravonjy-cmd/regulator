export type Country = 'FR' | 'CA' | 'MG';

export type Phase =
  | 'preparation'
  | 'demarrage'
  | 'recherche'
  | 'valorisation'
  | 'redaction'
  | 'soutenance'
  | 'situations';

export const PHASES: { id: Phase; label: string; description: string }[] = [
  { id: 'preparation', label: 'Préparation et admission', description: 'Avant l’inscription : projet, encadrement, financement, dossier.' },
  { id: 'demarrage', label: 'Démarrage (1re année)', description: 'Installer le cadre de travail et poser les fondations scientifiques.' },
  { id: 'recherche', label: 'Cœur de la recherche', description: 'Méthodologie, éthique, collecte et analyse des données.' },
  { id: 'valorisation', label: 'Valorisation et suivi', description: 'Publier, communiquer, se former et passer les jalons d’évaluation.' },
  { id: 'redaction', label: 'Rédaction du manuscrit', description: 'Planifier, écrire, réviser et finaliser la thèse.' },
  { id: 'soutenance', label: 'Soutenance', description: 'Procédure administrative, évaluation, défense et dépôt final.' },
  { id: 'situations', label: 'Situations particulières', description: 'À consulter si besoin : interruptions, conflits, formes de thèse, travail en parallèle, bien-être, confidentialité, enseignement, langue.' },
];

/** Contenu de référence d’une tâche, livré avec l’app. */
export type TaskTemplate = { key: string; title: string; details?: string };

/** Contenu de référence d’une étape, livré avec l’app. */
export type StepTemplate = {
  key: string;
  phase: Phase;
  title: string;
  summary: string;
  /** Explication détaillée (paragraphes séparés par une ligne vide). */
  details: string;
  /** Durée indicative ou moment typique dans le parcours. */
  timing?: string;
  tasks: TaskTemplate[];
  deliverables?: string[];
  tips?: string[];
  pitfalls?: string[];
  resources?: string[];
  /** Pays concernés ; absent = tous. */
  countries?: Country[];
};

export type Task = {
  id: string;
  title: string;
  details: string;
  done: boolean;
  dueDate: string | null; // AAAA-MM-JJ
  custom: boolean;
  /** Jour où la tâche a été cochée (pour le bilan mensuel). */
  doneAt?: string | null;
};

export type StepStatus = 'todo' | 'in_progress' | 'done';

/** Étape de l’utilisateur : copie modifiable du modèle, synchronisée. */
export type Step = {
  id: string;
  templateKey: string | null;
  phase: Phase;
  order: number;
  title: string;
  summary: string;
  details: string;
  timing: string;
  tasks: Task[];
  deliverables: string[];
  tips: string[];
  pitfalls: string[];
  resources: string[];
  /** Règles propres à ton école doctorale / université, saisies par toi. */
  regulationNotes: string;
  personalNotes: string;
  status: StepStatus;
  dueDate: string | null;
  /** Échéance indicative calculée à partir de la date de début. */
  suggestedDate?: string | null;
  hidden: boolean;
};

/** simple : un seul pays ; cotutelle : deux pays en même temps ; transfert : début dans un pays, suite dans un autre. */
export type MobilityMode = 'simple' | 'cotutelle' | 'transfert';

export type JourneyConfig = { country: Country; mode?: MobilityMode; partnerCountry?: Country | null; startDate?: string };

export type Profile = {
  id: 'profile';
  /** Pays principal ; en transfert, pays de départ. */
  country: Country;
  /** Nom affiché (facultatif). */
  name?: string;
  /** Photo (data URI JPEG, ~256 px) ou avatar prédéfini « preset:N ». */
  avatar?: string;
  mode?: MobilityMode;
  /** Pays partenaire (cotutelle) ou pays d’arrivée (transfert). */
  partnerCountry?: Country | null;
  startDate: string;
  discipline: string;
  institution: string;
  doctoralSchool: string;
  supervisor: string;
  thesisTitle: string;
  /** Version du contenu de référence déjà appliquée au parcours. */
  contentVersion?: number;
  /** Règlement général de l’établissement, saisi par toi. */
  generalRegulation: string;
  /** Budget : devise, montant mensuel du financement et date de fin. */
  currency?: string;
  monthlyFunding?: number | null;
  fundingEnd?: string | null;
  /** Unité de suivi de la rédaction. */
  writingUnit?: 'pages' | 'mots';
};

export type JournalEntry = {
  id: string;
  date: string;
  kind: 'reunion' | 'lecture' | 'decision' | 'idee' | 'autre';
  title: string;
  body: string;
};

export type ApplicationStatus = 'a_preparer' | 'en_cours' | 'soumise' | 'acceptee' | 'refusee';

export const APPLICATION_STATUS: Record<ApplicationStatus, string> = {
  a_preparer: 'À préparer', en_cours: 'En cours', soumise: 'Soumise', acceptee: 'Acceptée', refusee: 'Refusée',
};

/** Candidature à une bourse ou un financement, suivie par l’utilisateur. */
export type Application = {
  id: string;
  fundingId: string | null;
  name: string;
  organization: string;
  url: string;
  deadline: string | null;
  status: ApplicationStatus;
  checklist: { id: string; title: string; done: boolean }[];
  notes: string;
};

export type RecordKind = 'profile' | 'step' | 'journal' | 'application' | 'meeting' | 'chapter' | 'publication' | 'contact' | 'expense' | 'mood';

export type ActionItem = { id: string; title: string; dueDate: string | null; done: boolean };

/** Réunion avec l’encadrement : préparation avant, décisions et actions après. */
export type Meeting = {
  id: string;
  date: string;
  with: string;
  questions: string;
  progress: string;
  notes: string;
  decisions: string;
  actions: ActionItem[];
};

/** Chapitre du manuscrit, avec objectif et historique d’avancement. */
export type Chapter = {
  id: string;
  title: string;
  order: number;
  target: number;
  current: number;
  log: { date: string; value: number }[];
};

export type PublicationType = 'article' | 'conference';
export type PublicationStatus = 'idee' | 'redaction' | 'soumis' | 'revision' | 'accepte' | 'publie' | 'presente' | 'refuse';
export const PUBLICATION_STATUS: Record<PublicationStatus, string> = {
  idee: 'Idée / appel repéré', redaction: 'En rédaction', soumis: 'Soumis', revision: 'En révision',
  accepte: 'Accepté', publie: 'Publié', presente: 'Présenté', refuse: 'Refusé',
};
export const PUBLICATION_OPEN: PublicationStatus[] = ['idee', 'redaction', 'soumis', 'revision', 'accepte'];

/** Article de revue ou communication en conférence. */
export type Publication = {
  id: string;
  type: PublicationType;
  title: string;
  venue: string;
  status: PublicationStatus;
  /** Date limite de soumission (appel à communications, numéro spécial…). */
  deadline: string | null;
  /** Date de réponse attendue ou date de la conférence. */
  responseDate: string | null;
  url: string;
  notes: string;
};

export type Contact = {
  id: string;
  name: string;
  role: string;
  institution: string;
  email: string;
  phone: string;
  lastContact: string | null;
  /** Relance souhaitée tous les N jours (vide : pas de relance). */
  followUpDays: number | null;
  notes: string;
};

/** Mouvement d’argent : positif pour une rentrée, négatif pour une dépense. */
export type Expense = { id: string; date: string; label: string; amount: number; category: string };
export const EXPENSE_CATEGORIES = ['Bourse / salaire', 'Terrain', 'Mission / conférence', 'Matériel', 'Inscription / frais', 'Publication', 'Vie courante', 'Autre'];

export type Mood = { id: string; date: string; value: 1 | 2 | 3 | 4 | 5 };
export const MOODS = ['Difficile', 'Bof', 'Correct', 'Bien', 'Super'];

export type SyncRecord = {
  id: string;
  kind: RecordKind;
  data: unknown;
  deleted: boolean;
  updatedAt: number; // horodatage client (ms)
};

export const JOURNAL_KINDS: Record<JournalEntry['kind'], string> = {
  reunion: 'Réunion', lecture: 'Lecture', decision: 'Décision', idee: 'Idée', autre: 'Autre',
};
