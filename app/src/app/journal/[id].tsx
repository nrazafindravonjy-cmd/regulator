import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { Button, Chip, Field, isValidDate, today } from '../../components/ui';
import { newId } from '../../lib/id';
import { useStore } from '../../lib/store';
import { JOURNAL_KINDS, JournalEntry } from '../../lib/types';

export default function JournalEntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { journal, saveJournal, deleteJournal } = useStore();
  const existing = journal.find((e) => e.id === id);
  const [e, setE] = useState<JournalEntry>(existing ?? { id: newId(), date: today(), kind: 'reunion', title: '', body: '' });

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
        {(Object.keys(JOURNAL_KINDS) as JournalEntry['kind'][]).map((k) => (
          <Chip key={k} label={JOURNAL_KINDS[k]} active={e.kind === k} onPress={() => setE({ ...e, kind: k })} />
        ))}
      </View>
      <Field label="Date" value={e.date} onChangeText={(date) => setE({ ...e, date })} placeholder="AAAA-MM-JJ" />
      <Field label="Titre" value={e.title} onChangeText={(title) => setE({ ...e, title })} />
      <Field
        label="Contenu"
        value={e.body}
        onChangeText={(body) => setE({ ...e, body })}
        multiline
        style={{ minHeight: 220 }}
        placeholder={e.kind === 'reunion' ? 'Points abordés, décisions, prochaines actions, échéances…' : ''}
      />
      <Button title="Enregistrer" disabled={!isValidDate(e.date)} onPress={() => { saveJournal(e); router.back(); }} />
      {existing ? (
        <Button
          kind="danger"
          title="Supprimer"
          onPress={() => Alert.alert('Supprimer cette entrée ?', '', [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Supprimer', style: 'destructive', onPress: () => { deleteJournal(e.id); router.back(); } },
          ])}
        />
      ) : null}
    </ScrollView>
  );
}
