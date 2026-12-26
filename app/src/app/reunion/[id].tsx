import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { DateField } from '../../components/forms';
import { Icon } from '../../components/Icon';
import { Text } from '../../components/Text';
import { AutoSaveNote, Button, C, Card, Checkbox, Field, Label, P, RoundButton, Screen, shortDate, goBack } from '../../components/ui';
import { celebrate } from '../../lib/feedback';
import { newId } from '../../lib/id';
import { Meeting } from '../../lib/types';
import { useItem } from '../../lib/useItem';

export default function ReunionScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { draft: m, set, remove } = useItem<Meeting>('meeting', id);
  const [action, setAction] = useState('');
  const [due, setDue] = useState<string | null>(null);
  const [dueKey, setDueKey] = useState(0);
  if (!m) return <Screen back><P>Réunion introuvable.</P></Screen>;

  const del = () => Alert.alert('Supprimer cette réunion ?', '', [
    { text: 'Annuler', style: 'cancel' },
    { text: 'Supprimer', style: 'destructive', onPress: () => { remove(); goBack(); } },
  ]);

  return (
    <Screen back right={<RoundButton icon="trash" label="Supprimer" onPress={del} />}>
      <View style={{ paddingHorizontal: 4, marginBottom: 12 }}>
        <Text style={{ fontSize: 28, fontWeight: '700', color: C.text }}>{m.with ? `Réunion avec ${m.with}` : 'Réunion'}</Text>
        <Text style={{ fontSize: 15, color: C.muted, marginTop: 4 }}>{shortDate(m.date)}</Text>
      </View>
      <Card>
        <DateField label="Date" value={m.date} onChange={(v) => v && set('date', v)} />
        <Field label="Avec" value={m.with} onChangeText={(v) => set('with', v)} placeholder="Directeur, comité, co-encadrant…" />
      </Card>

      <View style={{ paddingHorizontal: 6 }}><Label>Avant la réunion</Label></View>
      <Card>
        <Field label="Mes avancées depuis la dernière fois" value={m.progress} onChangeText={(v) => set('progress', v)} multiline />
        <Field label="Mes questions et points de blocage" value={m.questions} onChangeText={(v) => set('questions', v)} multiline hint="Classe-les par priorité : on n’a pas toujours le temps de tout aborder." />
      </Card>

      <View style={{ paddingHorizontal: 6 }}><Label>Après la réunion</Label></View>
      <Card>
        <Field label="Notes" value={m.notes} onChangeText={(v) => set('notes', v)} multiline />
        <Field label="Décisions prises" value={m.decisions} onChangeText={(v) => set('decisions', v)} multiline hint="Une décision par ligne. Envoie-les par courriel à ton encadrant pour garder une trace commune." />
      </Card>

      <View style={{ paddingHorizontal: 6 }}><Label>{`Actions (${m.actions.filter((a) => a.done).length}/${m.actions.length})`}</Label></View>
      <Card>
        {m.actions.map((a) => (
          <View key={a.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
            <Checkbox checked={a.done} onPress={() => {
              const actions = m.actions.map((x) => (x.id === a.id ? { ...x, done: !x.done } : x));
              set('actions', actions);
              if (!a.done && actions.every((x) => x.done)) celebrate({ title: 'Actions bouclées', subtitle: 'Tout ce qui a été décidé est fait.' });
            }} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, color: a.done ? C.muted : C.text, textDecorationLine: a.done ? 'line-through' : 'none' }}>{a.title}</Text>
              {a.dueDate ? <Text style={{ fontSize: 12, color: C.link, marginTop: 2 }}>Pour le {shortDate(a.dueDate)}</Text> : null}
            </View>
            <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Supprimer cette action" onPress={() => set('actions', m.actions.filter((x) => x.id !== a.id))}><Icon name="trash" size={16} color={C.faint} /></Pressable>
          </View>
        ))}
        <View style={{ marginTop: 12 }}>
          <Field value={action} onChangeText={setAction} placeholder="Nouvelle action…" />
          <DateField key={dueKey} label="Échéance (facultatif)" value={due} onChange={setDue} />
          <Button small kind="secondary" title="Ajouter l’action" disabled={!action.trim()} onPress={() => {
            set('actions', [...m.actions, { id: newId(), title: action.trim(), dueDate: due, done: false }]);
            setAction(''); setDue(null); setDueKey((k) => k + 1);
          }} />
        </View>
      </Card>
      <AutoSaveNote />
    </Screen>
  );
}
