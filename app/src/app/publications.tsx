import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ItemRow, ListCard } from '../components/forms';
import { Button, C, Card, Chip, Label, Screen, StatRow } from '../components/ui';
import { newId } from '../lib/id';
import { useStore } from '../lib/store';
import { PUBLICATION_OPEN, PUBLICATION_STATUS, Publication, PublicationType } from '../lib/types';

const COLOR: Record<string, string> = { accepte: C.primary, publie: C.primary, presente: C.primary, refuse: C.danger, soumis: C.warn, revision: C.warn };

export default function Publications() {
  const { list, saveItem } = useStore();
  const [type, setType] = useState<PublicationType>('article');
  const all = list<Publication>('publication');
  const items = all.filter((p) => p.type === type).sort((a, b) => (a.deadline ?? a.responseDate ?? '9').localeCompare(b.deadline ?? b.responseDate ?? '9'));
  const open = items.filter((p) => PUBLICATION_OPEN.includes(p.status));
  const closed = items.filter((p) => !PUBLICATION_OPEN.includes(p.status));

  const create = () => {
    const p: Publication = { id: newId(), type, title: '', venue: '', status: type === 'article' ? 'redaction' : 'idee', deadline: null, responseDate: null, url: '', notes: '' };
    saveItem('publication', p);
    router.push(`/publication/${p.id}`);
  };
  const row = (p: Publication, i: number, arr: Publication[]) => (
    <ItemRow key={p.id} title={p.title || (p.type === 'article' ? 'Article sans titre' : 'Communication sans titre')} subtitle={p.venue}
      tag={PUBLICATION_STATUS[p.status]} tagColor={COLOR[p.status]} date={PUBLICATION_OPEN.includes(p.status) ? p.deadline ?? p.responseDate : null}
      onPress={() => router.push(`/publication/${p.id}`)} last={i === arr.length - 1} />
  );

  return (
    <Screen back title="Publications" subtitle="Articles et conférences, de l’idée à l’acceptation">
      <StatRow items={[
        { value: all.filter((p) => p.type === 'article' && (p.status === 'accepte' || p.status === 'publie')).length, label: 'articles acceptés' },
        { value: all.filter((p) => p.status === 'soumis' || p.status === 'revision').length, label: 'en attente' },
        { value: all.filter((p) => p.type === 'conference' && (p.status === 'accepte' || p.status === 'presente')).length, label: 'conférences' },
      ]} />
      <View style={{ flexDirection: 'row', marginBottom: 8 }}>
        <Chip label="Articles" active={type === 'article'} onPress={() => setType('article')} />
        <Chip label="Conférences" active={type === 'conference'} onPress={() => setType('conference')} />
      </View>
      <Card><Button title={type === 'article' ? 'Ajouter un article' : 'Ajouter une conférence ou un appel'} onPress={create} /></Card>
      <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label>En cours</Label></View>
      <ListCard empty={type === 'article' ? 'Aucun article en cours.' : 'Aucun appel à communications suivi.'}>{open.map(row)}</ListCard>
      {closed.length ? <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label>Terminés</Label></View> : null}
      {closed.length ? <ListCard empty="">{closed.map(row)}</ListCard> : null}
    </Screen>
  );
}
