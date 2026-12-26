import { Redirect } from 'expo-router';

/** Adresse inconnue (lien ancien ou mal tapé) : retour à l’accueil. */
export default function NotFound() {
  return <Redirect href="/" />;
}
