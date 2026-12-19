import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { Text } from '../../components/Text';
import { C, Card, Label, P, Screen, StatRow, today } from '../../components/ui';
import { useStore } from '../../lib/store';

type Item = { date: string; title: string; context: string; target: string; kind: string };
const M = ['JANV', 'FÉVR', 'MARS', 'AVR', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'];

function DateBlock({ date, late }: { date: string; late: boolean }) {
  const [y, m, d] = date.split('-').map(Number);
  return (
    <View style={{ width: 56, height: 60, borderRadius: 18, backgroundColor: late ? C.dangerSoft : C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: 20, fontWeight: '700', color: late ? C.danger : C.primary }}>{d}</Text>
      <Text style={{ fontSize: 10, fontWeight: '600', color: late ? C.danger : C.primary, letterSpacing: 1 }}>{M[m - 1]} {String(y).slice(2)}</Text>
    </View>
  );
}

export default function Echeances() {
  const { steps, applications } = useStore();
  const items: Item[] = [];
  for (const s of steps.filter((s) => !s.hidden)) {
    if (s.dueDate && s.status !== 'done') items.push({ date: s.dueDate, title: s.title, context: 'Étape', target: `/step/${s.id}`, kind: 'step' });
    for (const t of s.tasks) if (t.dueDate && !t.done) items.push({ date: t.dueDate, title: t.title, context: s.title, target: `/step/${s.id}`, kind: 'task' });
  }
  for (const a of applications) {
    if (a.deadline && (a.status === 'a_preparer' || a.status === 'en_cours')) items.push({ date: a.deadline, title: a.name || 'Candidature', context: 'Date limite de candidature', target: `/candidature/${a.id}`, kind: 'app' });
  }
  items.sort((a, b) => a.date.localeCompare(b.date));
  const t = today();
  const in30 = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);
  const late = items.filter((i) => i.date < t);
  const upcoming = items.filter((i) => i.date >= t);

  const row = (i: Item, k: number, isLate: boolean) => (
    <Card key={`${i.target}-${k}`} onPress={() => router.push(i.target as never)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 14 }}>
      <DateBlock date={i.date} late={isLate} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: 16, color: C.text, fontWeight: '500' }} numberOfLines={2}>{i.title}</Text>
        <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }} numberOfLines={1}>{i.context}</Text>
      </View>
    </Card>
  );

  return (
    <Screen title="Échéances" subtitle="Étapes, tâches et candidatures datées">
      <StatRow items={[
        { value: late.length, label: 'en retard' },
        { value: upcoming.filter((i) => i.date <= in30).length, label: 'sous 30 jours' },
        { value: upcoming.length, label: 'à venir' },
      ]} />
      {!items.length ? (
        <Card>
          <P muted>Aucune échéance pour l’instant. Dans Profil, « Appliquer les échéances suggérées » date tout ton parcours en un geste ; tu peux aussi dater chaque étape ou tâche.</P>
          <Pressable onPress={() => router.push('/profil')}><Text style={{ color: C.primary, marginTop: 10, fontWeight: '500' }}>Aller au profil</Text></Pressable>
        </Card>
      ) : null}
      {late.length ? <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label>En retard</Label></View> : null}
      {late.map((i, k) => row(i, k, true))}
      {upcoming.length ? <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label>À venir</Label></View> : null}
      {upcoming.map((i, k) => row(i, k, false))}
    </Screen>
  );
}
