import { router, useLocalSearchParams } from 'expo-router';
import { Alert, View } from 'react-native';
import { NumberField } from '../../components/forms';
import { Text } from '../../components/Text';
import { AutoSaveNote, Button, C, Card, Field, Label, P, ProgressBar, RoundButton, Screen, shortDate } from '../../components/ui';
import { celebrate } from '../../lib/feedback';
import { dayKey } from '../../lib/ritual';
import { useStore } from '../../lib/store';
import { Chapter } from '../../lib/types';
import { useItem } from '../../lib/useItem';

export default function ChapitreScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useStore();
  const { draft: c, set, setDraft, remove } = useItem<Chapter>('chapter', id);
  if (!c) return <Screen back><P>Chapitre introuvable.</P></Screen>;
  const unit = profile?.writingUnit ?? 'pages';

  const update = (value: number | null) => {
    if (value == null) return;
    const d = dayKey();
    const log = [...c.log.filter((l) => l.date !== d), { date: d, value }].sort((a, b) => a.date.localeCompare(b.date));
    if (c.target && c.current < c.target && value >= c.target) celebrate({ title: 'Chapitre écrit !', subtitle: c.title, big: true });
    setDraft({ ...c, current: value, log });
  };

  return (
    <Screen back right={<RoundButton icon="trash" label="Supprimer" onPress={() => Alert.alert('Supprimer ce chapitre ?', '', [
      { text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => { remove(); router.back(); } },
    ])} />}>
      <Text style={{ fontSize: 28, fontWeight: '700', color: C.text, paddingHorizontal: 4, marginBottom: 12 }}>{c.title}</Text>
      <Card>
        <ProgressBar value={c.target ? c.current / c.target : 0} />
        <Text style={{ fontSize: 15, color: C.muted, marginTop: 10, marginBottom: 12 }}>{c.current} / {c.target} {unit}</Text>
        <NumberField label={`Où j’en suis aujourd’hui (${unit})`} value={c.current} onChange={update} hint="Saisis le total actuel du chapitre, pas ce que tu as ajouté." />
      </Card>
      <Card>
        <Field label="Titre" value={c.title} onChangeText={(v) => set('title', v)} />
        <NumberField label={`Objectif (${unit})`} value={c.target} onChange={(v) => set('target', v ?? 0)} />
        <NumberField label="Position dans le manuscrit" value={c.order + 1} onChange={(v) => v && set('order', v - 1)} />
      </Card>
      {c.log.length ? (
        <>
          <View style={{ paddingHorizontal: 6 }}><Label>Historique</Label></View>
          <Card>
            {[...c.log].reverse().slice(0, 20).map((l) => (
              <View key={l.date} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 }}>
                <Text style={{ fontSize: 15, color: C.muted }}>{shortDate(l.date)}</Text>
                <Text style={{ fontSize: 15, color: C.text, fontWeight: '600' }}>{l.value} {unit}</Text>
              </View>
            ))}
          </Card>
        </>
      ) : null}
      <Button kind="secondary" title="Retour à la rédaction" onPress={() => router.back()} />
      <AutoSaveNote />
    </Screen>
  );
}
