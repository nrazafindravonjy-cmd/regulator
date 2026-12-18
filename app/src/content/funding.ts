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
import data from './funding.json';

/**
 * Copie intégrée du répertoire, utilisée hors connexion ou tant que le serveur n’en publie pas.
 * Source unique : funding.json. Pour mettre à jour sans republier l’app : cd api && npm run funding:publish.
 */
export const FUNDING: Funding[] = data as Funding[];
