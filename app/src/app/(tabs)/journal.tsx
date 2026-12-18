import { router } from 'expo-router';
import { Pressable, ScrollView, Text } from 'react-native';
import { Button, C, Card, P, formatDate } from '../../components/ui';
import { useStore } from '../../lib/store';

import { JOURNAL_KINDS as KINDS } from '../../lib/types';

export default function Journal() {
  const { journal } = useStore();
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Button title="+ Nouvelle entrée" onPress={() => router.push('/journal/new')} />
      {journal.length === 0 ? <Card><P muted>Note ici tes réunions avec l’encadrement, tes lectures marquantes, tes décisions et tes idées. Ces traces te serviront pour les rapports annuels et la rédaction.</P></Card> : null}
      {journal.map((e) => (
        <Pressable key={e.id} onPress={() => router.push(`/journal/${e.id}`)}>
          <Card>
            <Text style={{ color: C.muted, fontSize: 13 }}>{formatDate(e.date)} · {KINDS[e.kind]}</Text>
            <Text style={{ fontSize: 16, fontWeight: '600', color: C.text, marginTop: 2 }}>{e.title || 'Sans titre'}</Text>
            {e.body ? <P muted style={{ marginTop: 4 }}>{e.body.length > 140 ? e.body.slice(0, 140) + '…' : e.body}</P> : null}
          </Card>
        </Pressable>
      ))}
    </ScrollView>
  );
}
