import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { usePaged } from '../../components/forms';
import { Text } from '../../components/Text';
import { C, Card, Chip, P, RoundButton, Screen, shortDate } from '../../components/ui';
import { useStore } from '../../lib/store';
import { JOURNAL_KINDS, JournalEntry } from '../../lib/types';

export default function Journal() {
  const { journal } = useStore();
  const [kind, setKind] = useState<JournalEntry['kind'] | 'tous'>('tous');
  const list = journal.filter((e) => kind === 'tous' || e.kind === kind);
  const [shown, more] = usePaged(list);
  return (
    <Screen title="Journal" subtitle={`${journal.length} entrée${journal.length > 1 ? 's' : ''}`} right={<RoundButton icon="plus" dark label="Nouvelle entrée" onPress={() => router.push('/journal/new')} />}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
        <Chip label="Tout" active={kind === 'tous'} onPress={() => setKind('tous')} />
        {(Object.keys(JOURNAL_KINDS) as JournalEntry['kind'][]).map((k) => <Chip key={k} label={JOURNAL_KINDS[k]} active={kind === k} onPress={() => setKind(k)} />)}
      </View>
      {journal.length === 0 ? <Card><P muted>Note ici tes réunions avec l’encadrement, tes lectures marquantes, tes décisions et tes idées. Ces traces nourrissent les rapports annuels et la rédaction.</P></Card> : null}
      {shown.map((e) => (
        <Card key={e.id} onPress={() => router.push(`/journal/${e.id}`)}>
          <Text style={{ fontSize: 12, color: C.muted, letterSpacing: 1.2, textTransform: 'uppercase', fontWeight: '600' }}>{shortDate(e.date)} · {JOURNAL_KINDS[e.kind]}</Text>
          <Text style={{ fontSize: 18, fontWeight: '600', color: C.text, marginTop: 6, letterSpacing: -0.3 }}>{e.title || 'Sans titre'}</Text>
          {e.body ? <P muted style={{ marginTop: 4 }}>{e.body.length > 160 ? e.body.slice(0, 160) + '…' : e.body}</P> : null}
        </Card>
      ))}
      {more}
    </Screen>
  );
}
