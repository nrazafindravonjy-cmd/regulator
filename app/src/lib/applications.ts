import { Funding } from '../content/funding';
import { newId } from './id';
import { Application } from './types';

const DEFAULT_CHECKLIST = [
  'Vérifier les critères d’admissibilité',
  'CV académique adapté',
  'Projet de recherche adapté à l’appel',
  'Lettre de motivation',
  'Lettres de recommandation demandées',
  'Lettres de recommandation reçues',
  'Diplômes et relevés de notes (traductions si besoin)',
  'Accord du directeur / de l’établissement d’accueil',
  'Budget',
  'Relecture du dossier complet',
  'Dossier soumis et accusé de réception conservé',
];

export function newApplication(f?: Funding): Application {
  return {
    id: `app-${newId()}`,
    fundingId: f?.id ?? null,
    name: f?.name ?? '',
    organization: f?.organization ?? '',
    url: f?.url ?? '',
    deadline: null,
    status: 'a_preparer',
    checklist: DEFAULT_CHECKLIST.map((title) => ({ id: newId(), title, done: false })),
    notes: f?.period ? `Période habituelle : ${f.period}` : '',
  };
}

