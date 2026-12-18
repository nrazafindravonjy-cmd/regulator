import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Linking, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, C, Card, Chip, Field, H2, P, isValidDate } from '../../components/ui';
import { newId } from '../../lib/id';
import { useStore } from '../../lib/store';
import { APPLICATION_STATUS, Application, ApplicationStatus } from '../../lib/types';

export default function CandidatureScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { applications, saveApplication, deleteApplication } = useStore();
  const stored = applications.find((a) => a.id === id);
  const [a, setA] = useState<Application | undefined>(stored);
  const [deadline, setDeadline] = useState(stored?.deadline ?? '');
  const [item, setItem] = useState('');
  const first = useRef(true);

  useEffect(() => {
    if (!a && stored) setA(stored);
  }, [stored]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!a) return;
    const t = setTimeout(() => saveApplication(a), 600);
    return () => clearTimeout(t);
  }, [a]);

  if (!a) return <View style={{ padding: 16 }}><P>Candidature introuvable.</P></View>;
  const set = <K extends keyof Application>(k: K, v: Application[K]) => setA({ ...a, [k]: v });

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <Field label="Bourse ou financement" value={a.name} onChangeText={(v) => set('name', v)} />
      <Field label="Organisme" value={a.organization} onChangeText={(v) => set('organization', v)} />
      <Field label="Site de l’appel" value={a.url} onChangeText={(v) => set('url', v)} autoCapitalize="none" />
      {a.url ? <Button small kind="secondary" title="Ouvrir le site" onPress={() => Linking.openURL(a.url)} /> : null}
      <Field
        label="Date limite (la plus précoce : interne ou de l’organisme)"
        value={deadline}
        placeholder="AAAA-MM-JJ"
        hint="Rappels 30, 14, 7 et 2 jours avant, puis le jour même."
        onChangeText={(v) => { setDeadline(v); if (v === '' || isValidDate(v)) set('deadline', v || null); }}
      />
      <P muted>Statut</P>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
        {(Object.keys(APPLICATION_STATUS) as ApplicationStatus[]).map((s) => <Chip key={s} label={APPLICATION_STATUS[s]} active={a.status === s} onPress={() => set('status', s)} />)}
      </View>
      <Card>
        <H2>Pièces et étapes ({a.checklist.filter((c) => c.done).length}/{a.checklist.length})</H2>
        {a.checklist.map((c) => (
          <View key={c.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.border }}>
            <Pressable
              accessibilityRole="checkbox"
              accessibilityState={{ checked: c.done }}
              onPress={() => set('checklist', a.checklist.map((x) => (x.id === c.id ? { ...x, done: !x.done } : x)))}
              style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: c.done ? C.success : C.muted, backgroundColor: c.done ? C.success : '#fff', alignItems: 'center', justifyContent: 'center', marginRight: 10 }}
            >
              {c.done ? <Text style={{ color: '#fff', fontWeight: '700' }}>✓</Text> : null}
            </Pressable>
            <Text style={{ flex: 1, fontSize: 15, color: c.done ? C.muted : C.text }}>{c.title}</Text>
            <Pressable onPress={() => set('checklist', a.checklist.filter((x) => x.id !== c.id))}><Text style={{ color: C.danger, padding: 4 }}>✕</Text></Pressable>
          </View>
        ))}
        <View style={{ marginTop: 10 }}>
          <Field value={item} onChangeText={setItem} placeholder="Ajouter une pièce exigée par l’appel…" />
          <Button small kind="secondary" title="Ajouter" disabled={!item.trim()} onPress={() => { set('checklist', [...a.checklist, { id: newId(), title: item.trim(), done: false }]); setItem(''); }} />
        </View>
      </Card>
      <Field label="Notes (critères d’évaluation, contacts, référents, résultat)" value={a.notes} onChangeText={(v) => set('notes', v)} multiline style={{ minHeight: 140 }} />
      <Button kind="danger" title="Supprimer cette candidature" onPress={() => Alert.alert('Supprimer cette candidature ?', '', [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => { deleteApplication(a.id); router.back(); } },
      ])} />
    </ScrollView>
  );
}
