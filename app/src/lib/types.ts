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

export type RecordKind = 'profile' | 'step' | 'journal' | 'application';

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
