import { router } from 'expo-router';
import { View } from 'react-native';
import { ItemRow, ListCard } from '../components/forms';
import { Button, C, Card, Label, Screen, today } from '../components/ui';
import { followUpDate } from '../lib/deadlines';
import { newId } from '../lib/id';
import { useStore } from '../lib/store';
import { Contact } from '../lib/types';

export default function Contacts() {
  const { list, saveItem } = useStore();
  const t = today();
  const contacts = list<Contact>('contact').sort((a, b) => a.name.localeCompare(b.name));
  const due = contacts.filter((c) => { const f = followUpDate(c); return f && f <= t; });

  const create = () => {
    const c: Contact = { id: newId(), name: '', role: '', institution: '', email: '', phone: '', lastContact: null, followUpDays: null, notes: '' };
    saveItem('contact', c);
    router.push(`/contact/${c.id}`);
  };
  const row = (c: Contact, i: number, arr: Contact[]) => {
    const f = followUpDate(c);
    return <ItemRow key={c.id} title={c.name || 'Sans nom'} subtitle={[c.role, c.institution].filter(Boolean).join(' · ')}
      tag={f && f <= t ? 'À relancer' : undefined} tagColor={C.warn} onPress={() => router.push(`/contact/${c.id}`)} last={i === arr.length - 1} />;
  };

  return (
    <Screen back title="Contacts" subtitle="Garde les coordonnées de ton encadrement et de ton comité.">
      <Card><Button title="Ajouter un contact" onPress={create} /></Card>
      {due.length ? <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label>À relancer</Label></View> : null}
      {due.length ? <ListCard empty="">{due.map(row)}</ListCard> : null}
      <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label>Tous</Label></View>
      <ListCard empty="Aucun contact pour l’instant.">{contacts.map(row)}</ListCard>
    </Screen>
  );
}
