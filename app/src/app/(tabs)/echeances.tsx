import { router } from 'expo-router';
import { Alert, Pressable, View } from 'react-native';
import { usePaged } from '../../components/forms';
import { Text } from '../../components/Text';
import { C, Card, Label, P, RoundButton, Screen, StatRow, addDays, today } from '../../components/ui';
import { exportCalendar } from '../../lib/ics';
import { Deadline } from '../../lib/deadlines';
import { useStore } from '../../lib/store';

type Item = Deadline;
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
  const { deadlines } = useStore();
  const items: Item[] = deadlines;
  const t = today();
  const in30 = addDays(t, 30);
  const late = items.filter((i) => i.date < t);
  const upcoming = items.filter((i) => i.date >= t);
  const [shownUpcoming, more] = usePaged(upcoming);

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
    <Screen title="Échéances" right={<RoundButton icon="share" label="Exporter vers l’agenda" onPress={() => exportCalendar(deadlines).then((m) => m && Alert.alert('Agenda', m))} />} subtitle="Tout ce qui est daté, au même endroit">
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
      {shownUpcoming.map((i, k) => row(i, k, false))}
      {more}
    </Screen>
  );
}
