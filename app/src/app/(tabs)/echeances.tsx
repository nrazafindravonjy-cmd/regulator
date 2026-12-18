import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { C, Card, H2, P, formatDate, today } from '../../components/ui';
import { useStore } from '../../lib/store';

type Item = { date: string; title: string; stepTitle: string; stepId: string; kind: 'Étape' | 'Tâche' };

export default function Echeances() {
  const { steps } = useStore();
  const items: Item[] = [];
  for (const s of steps.filter((s) => !s.hidden)) {
    if (s.dueDate && s.status !== 'done') items.push({ date: s.dueDate, title: s.title, stepTitle: '', stepId: s.id, kind: 'Étape' });
    for (const t of s.tasks) if (t.dueDate && !t.done) items.push({ date: t.dueDate, title: t.title, stepTitle: s.title, stepId: s.id, kind: 'Tâche' });
  }
  items.sort((a, b) => a.date.localeCompare(b.date));
  const t = today();
  const late = items.filter((i) => i.date < t);
  const upcoming = items.filter((i) => i.date >= t);

  const row = (i: Item, idx: number, isLate: boolean) => (
    <Pressable key={idx} onPress={() => router.push(`/step/${i.stepId}`)}>
      <Card style={isLate ? { borderColor: C.danger } : undefined}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <Text style={{ fontWeight: '700', color: isLate ? C.danger : C.primary }}>{formatDate(i.date)}</Text>
          <Text style={{ color: C.muted, fontSize: 13 }}>{i.kind}</Text>
        </View>
        <P style={{ marginTop: 4 }}>{i.title}</P>
        {i.stepTitle ? <P muted>{i.stepTitle}</P> : null}
      </Card>
    </Pressable>
  );

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      {items.length === 0 ? (
        <Card><P muted>Aucune échéance. Ouvre une étape et renseigne une date d’échéance pour l’étape ou ses tâches : tu recevras des rappels.</P></Card>
      ) : null}
      {late.length ? <H2>En retard</H2> : null}
      {late.map((i, k) => row(i, k, true))}
      {upcoming.length ? <H2>À venir</H2> : null}
      {upcoming.map((i, k) => row(i, k, false))}
    </ScrollView>
  );
}
