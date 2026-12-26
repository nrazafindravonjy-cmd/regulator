import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Linking, View } from 'react-native';
import { DateField } from '../../components/forms';
import { Text } from '../../components/Text';
import { AutoSaveNote, Button, C, Card, Chip, Field, Label, P, RoundButton, Screen, goBack } from '../../components/ui';
import { celebrate } from '../../lib/feedback';
import { PUBLICATION_STATUS, Publication, PublicationStatus } from '../../lib/types';
import { useItem } from '../../lib/useItem';

const ARTICLE: PublicationStatus[] = ['redaction', 'soumis', 'revision', 'accepte', 'publie', 'refuse'];
const CONF: PublicationStatus[] = ['idee', 'redaction', 'soumis', 'accepte', 'presente', 'refuse'];

export default function PublicationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { draft: p, set, remove } = useItem<Publication>('publication', id);
  if (!p) return <Screen back><P>Élément introuvable.</P></Screen>;
  const article = p.type === 'article';

  const setStatus = (s: PublicationStatus) => {
    if ((s === 'accepte' || s === 'publie' || s === 'presente') && !(['accepte', 'publie', 'presente'] as string[]).includes(p.status))
      celebrate({ title: s === 'presente' ? 'Communication présentée !' : s === 'publie' ? 'Article publié !' : 'Accepté !', subtitle: p.title, big: true });
    set('status', s);
  };

  return (
    <Screen back right={<RoundButton icon="trash" label="Supprimer" onPress={() => Alert.alert('Supprimer ?', '', [
      { text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => { remove(); goBack(); } },
    ])} />}>
      <Text style={{ fontSize: 28, fontWeight: '700', color: C.text, paddingHorizontal: 4, marginBottom: 12 }}>{p.title || (article ? 'Nouvel article' : 'Nouvelle conférence')}</Text>
      <Card>
        <Label>Statut</Label>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {(article ? ARTICLE : CONF).map((s) => <Chip key={s} label={PUBLICATION_STATUS[s]} active={p.status === s} onPress={() => setStatus(s)} />)}
        </View>
      </Card>
      <Card>
        <Field label="Titre" value={p.title} onChangeText={(v) => set('title', v)} />
        <Field label={article ? 'Revue' : 'Conférence (nom, lieu)'} value={p.venue} onChangeText={(v) => set('venue', v)} />
        <DateField label={article ? 'Date limite de soumission (numéro spécial…)' : 'Date limite de l’appel à communications'} value={p.deadline} onChange={(v) => set('deadline', v)} />
        <DateField label={article ? 'Réponse attendue' : 'Date de la conférence'} value={p.responseDate} onChange={(v) => set('responseDate', v)}
          hint={article ? 'Une fois soumis, note la date à laquelle relancer la revue si elle n’a pas répondu.' : undefined} />
        <Field label="Lien" value={p.url} onChangeText={(v) => set('url', v)} autoCapitalize="none" keyboardType="url" />
        {p.url ? <Button small kind="secondary" title="Ouvrir le lien" onPress={() => Linking.openURL(p.url)} /> : null}
        <Field label="Notes (co-auteurs, retours des relecteurs…)" value={p.notes} onChangeText={(v) => set('notes', v)} multiline />
      </Card>
      <AutoSaveNote />
    </Screen>
  );
}
