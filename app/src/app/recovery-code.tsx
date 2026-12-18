import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, Share, Text } from 'react-native';
import { Button, C, Card, H1, P } from '../components/ui';

/** Affiche le code de récupération une seule fois. */
export default function RecoveryCode() {
  const { code } = useLocalSearchParams<{ code: string }>();
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <H1>Ton code de récupération</H1>
      <P>Ce code est le seul moyen de retrouver ton compte si tu oublies ton mot de passe. Il ne sera plus jamais affiché.</P>
      <Card style={{ marginTop: 16, alignItems: 'center' }}>
        <Text selectable style={{ fontSize: 24, fontWeight: '700', letterSpacing: 2, color: C.primary }}>{code}</Text>
      </Card>
      <P muted>Note-le sur papier ou dans un gestionnaire de mots de passe. Il ne fonctionne qu’une fois : après une récupération, un nouveau code te sera donné.</P>
      <Button kind="secondary" title="Copier ou partager le code" onPress={() => Share.share({ message: `Code de récupération Thésard : ${code}` })} />
      <Button title="J’ai noté mon code" onPress={() => router.replace('/')} />
    </ScrollView>
  );
}
