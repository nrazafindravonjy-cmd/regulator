import { router } from 'expo-router';
import { View } from 'react-native';
import { ItemRow, ListCard } from '../components/forms';
import { Button, Card, Label, P, Screen, today } from '../components/ui';
import { newId } from '../lib/id';
import { useStore } from '../lib/store';
import { Meeting } from '../lib/types';

export default function Reunions() {
  const { list, saveItem, profile } = useStore();
  const meetings = list<Meeting>('meeting').sort((a, b) => b.date.localeCompare(a.date));
  const t = today();
  const upcoming = meetings.filter((m) => m.date >= t).reverse();
  const past = meetings.filter((m) => m.date < t);
  const openActions = meetings.flatMap((m) => m.actions.filter((a) => !a.done)).length;

  const create = () => {
    const m: Meeting = { id: newId(), date: t, with: profile?.supervisor ?? '', questions: '', progress: '', notes: '', decisions: '', actions: [] };
    saveItem('meeting', m);
    router.push(`/reunion/${m.id}`);
  };
  const row = (m: Meeting, i: number, arr: Meeting[]) => {
    const open = m.actions.filter((a) => !a.done).length;
    return <ItemRow key={m.id} title={m.with ? `Avec ${m.with}` : 'Réunion'} date={m.date}
      subtitle={open ? `${open} action${open > 1 ? 's' : ''} à faire` : m.decisions.split('\n')[0] || 'Tu n’as noté aucune décision.'}
      onPress={() => router.push(`/reunion/${m.id}`)} last={i === arr.length - 1} />;
  };

  return (
    <Screen back title="Réunions" subtitle={`${openActions} action${openActions > 1 ? 's' : ''} en cours`}>
      <Card>
        <P muted>Avant chaque rendez-vous, prépare tes questions et tes avancées. Après, note les décisions et les actions : elles rejoignent les échéances et les rappels.</P>
        <Button title="Nouvelle réunion" onPress={create} />
      </Card>
      <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label>À venir</Label></View>
      <ListCard empty="Aucune réunion prévue.">{upcoming.map(row)}</ListCard>
      <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label>Passées</Label></View>
      <ListCard empty="Aucune réunion passée.">{past.map(row)}</ListCard>
    </Screen>
  );
}
