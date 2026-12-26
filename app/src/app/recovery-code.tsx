import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Share } from 'react-native';
import { Text } from '../components/Text';
import { Button, C, Card, P, Screen } from '../components/ui';

/** Affiche le code de récupération une seule fois. */
export default function RecoveryCode() {
  const { code } = useLocalSearchParams<{ code: string }>();
  // Page rouverte sans code (rechargement, lien direct) : rien à afficher, on repart.
  if (!code) return <Redirect href="/" />;
  return (
    <Screen title="Code" subtitle="Garde ce code en lieu sûr.">
      <P>Ce code est le seul moyen de retrouver ton compte si tu oublies ton mot de passe. Il ne sera plus jamais affiché.</P>
      <Card style={{ marginTop: 16, alignItems: 'center' }}>
        <Text selectable style={{ fontSize: 24, fontWeight: '700', letterSpacing: 2, color: C.link }}>{code}</Text>
      </Card>
      <P muted>Note-le sur papier ou dans un gestionnaire de mots de passe. Il ne fonctionne qu’une fois : après une récupération, un nouveau code te sera donné.</P>
      <Button kind="secondary" title="Copier ou partager le code" onPress={() => Share.share({ message: `Code de récupération My PhD Journey : ${code}` })} />
      <Button title="J’ai noté mon code" onPress={() => router.replace('/')} />
    </Screen>
  );
}
