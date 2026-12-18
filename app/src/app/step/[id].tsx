import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, Text, View } from 'react-native';
import { Button, C, Card, Chip, Field, H1, H2, P, isValidDate } from '../../components/ui';
import { newId } from '../../lib/id';
import { useStore } from '../../lib/store';
import { PHASES, Step, StepStatus, Task } from '../../lib/types';

const STATUSES: { id: StepStatus; label: string; color: string }[] = [
  { id: 'todo', label: 'À faire', color: C.muted },
  { id: 'in_progress', label: 'En cours', color: C.warn },
  { id: 'done', label: 'Terminé', color: C.success },
];

function List({ title, items, color }: { title: string; items: string[]; color?: string }) {
  if (!items.length) return null;
  return (
    <Card>
      <H2>{title}</H2>
      {items.map((it, i) => (
        <View key={i} style={{ flexDirection: 'row', marginBottom: 6 }}>
          <Text style={{ color: color ?? C.primary, marginRight: 8 }}>•</Text>
          <P style={{ flex: 1 }}>{it}</P>
        </View>
      ))}
    </Card>
  );
}

function TaskRow({ task, onChange, onDelete, editing }: { task: Task; onChange: (t: Task) => void; onDelete: () => void; editing: boolean }) {
  const [open, setOpen] = useState(false);
  const [due, setDue] = useState(task.dueDate ?? '');
  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: C.border, paddingVertical: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: task.done }}
          onPress={() => onChange({ ...task, done: !task.done })}
          style={{ width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: task.done ? C.success : C.muted, backgroundColor: task.done ? C.success : '#fff', alignItems: 'center', justifyContent: 'center', marginRight: 10, marginTop: 1 }}
        >
          {task.done ? <Text style={{ color: '#fff', fontWeight: '700' }}>✓</Text> : null}
        </Pressable>
        <Pressable style={{ flex: 1 }} onPress={() => setOpen(!open)}>
          <Text style={{ fontSize: 15, color: task.done ? C.muted : C.text, textDecorationLine: task.done ? 'line-through' : 'none' }}>{task.title}</Text>
          {task.dueDate ? <Text style={{ fontSize: 12, color: C.primary, marginTop: 2 }}>Échéance : {task.dueDate}</Text> : null}
          {!open && task.details ? <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>Détails ▾</Text> : null}
        </Pressable>
      </View>
      {open ? (
        <View style={{ marginTop: 8, marginLeft: 34 }}>
          {editing ? (
            <>
              <Field label="Intitulé" value={task.title} onChangeText={(title) => onChange({ ...task, title })} />
              <Field label="Détails" value={task.details} onChangeText={(details) => onChange({ ...task, details })} multiline />
            </>
          ) : task.details ? <P muted>{task.details}</P> : null}
          <Field
            label="Échéance"
            value={due}
            placeholder="AAAA-MM-JJ"
            onChangeText={(v) => { setDue(v); if (v === '' || isValidDate(v)) onChange({ ...task, dueDate: v || null }); }}
          />
          {editing ? <Button kind="danger" small title="Supprimer la tâche" onPress={onDelete} /> : null}
        </View>
      ) : null}
    </View>
  );
}

const lines = (a: string[]) => a.join('\n');
const unlines = (s: string) => s.split('\n').map((x) => x.trim()).filter(Boolean);

export default function StepScreen() {
  const { id, edit } = useLocalSearchParams<{ id: string; edit?: string }>();
  const { steps, saveStep, deleteStep } = useStore();
  const stored = steps.find((s) => s.id === id);
  const [draft, setDraft] = useState<Step | undefined>(stored);
  const [editing, setEditing] = useState(edit === '1');
  const [newTask, setNewTask] = useState('');
  const [stepDue, setStepDue] = useState(stored?.dueDate ?? '');
  const first = useRef(true);

  // Enregistrement automatique, 600 ms après la dernière modification.
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!draft) return;
    const t = setTimeout(() => saveStep(draft), 600);
    return () => clearTimeout(t);
  }, [draft]);

  if (!draft) return <View style={{ padding: 16 }}><P>Étape introuvable.</P></View>;
  const set = <K extends keyof Step>(k: K, v: Step[K]) => setDraft({ ...draft, [k]: v });
  const phase = PHASES.find((p) => p.id === draft.phase)!;
  const done = draft.tasks.filter((t) => t.done).length;

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: phase.label, headerRight: () => (
        <Pressable onPress={() => setEditing(!editing)}><Text style={{ color: C.primary, fontSize: 16 }}>{editing ? 'Terminer' : 'Modifier'}</Text></Pressable>
      ) }} />

      {editing ? (
        <Card style={{ backgroundColor: C.warnSoft, borderColor: C.warnSoft }}>
          <P>Mode modification : adapte le contenu à ton établissement. Les listes se saisissent avec un élément par ligne.</P>
        </Card>
      ) : null}

      {editing ? (
        <>
          <Field label="Titre" value={draft.title} onChangeText={(v) => set('title', v)} />
          <Text style={{ fontSize: 13, fontWeight: '600', color: C.muted, marginBottom: 4 }}>Phase</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 8 }}>
            {PHASES.map((p) => <Chip key={p.id} label={p.label} active={draft.phase === p.id} onPress={() => set('phase', p.id)} />)}
          </View>
          <Field label="Résumé" value={draft.summary} onChangeText={(v) => set('summary', v)} multiline />
          <Field label="Moment / durée indicative" value={draft.timing} onChangeText={(v) => set('timing', v)} />
          <Field label="Explications détaillées" value={draft.details} onChangeText={(v) => set('details', v)} multiline style={{ minHeight: 200 }} />
        </>
      ) : (
        <>
          <H1>{draft.title}</H1>
          {draft.timing ? <P muted style={{ marginBottom: 8 }}>⏱ {draft.timing}</P> : null}
          {draft.summary ? <P style={{ fontWeight: '600', marginBottom: 12 }}>{draft.summary}</P> : null}
        </>
      )}

      <Card>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {STATUSES.map((s) => <Chip key={s.id} label={s.label} color={s.color} active={draft.status === s.id} onPress={() => set('status', s.id)} />)}
        </View>
        <Field
          label="Échéance de l’étape"
          value={stepDue}
          placeholder="AAAA-MM-JJ"
          hint="Rappels 7 jours, 1 jour et le jour même."
          onChangeText={(v) => { setStepDue(v); if (v === '' || isValidDate(v)) set('dueDate', v || null); }}
        />
        {draft.suggestedDate && draft.suggestedDate !== draft.dueDate ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <P muted style={{ flex: 1 }}>Suggérée d’après ta date de début : {draft.suggestedDate}</P>
            <Button small kind="secondary" title="Adopter" onPress={() => { setStepDue(draft.suggestedDate!); set('dueDate', draft.suggestedDate!); }} />
          </View>
        ) : null}
      </Card>

      {!editing && draft.details ? (
        <Card>
          <H2>Comprendre l’étape</H2>
          {draft.details.split(/\n\s*\n/).map((para, i) => <P key={i} style={{ marginBottom: 10 }}>{para}</P>)}
        </Card>
      ) : null}

      <Card>
        <H2>Tâches ({done}/{draft.tasks.length})</H2>
        {draft.tasks.map((t) => (
          <TaskRow
            key={t.id}
            task={t}
            editing={editing}
            onChange={(nt) => set('tasks', draft.tasks.map((x) => (x.id === t.id ? nt : x)))}
            onDelete={() => set('tasks', draft.tasks.filter((x) => x.id !== t.id))}
          />
        ))}
        <View style={{ marginTop: 12 }}>
          <Field value={newTask} onChangeText={setNewTask} placeholder="Ajouter une tâche…" />
          <Button small kind="secondary" title="Ajouter" disabled={!newTask.trim()} onPress={() => {
            set('tasks', [...draft.tasks, { id: newId(), title: newTask.trim(), details: '', done: false, dueDate: null, custom: true }]);
            setNewTask('');
          }} />
        </View>
      </Card>

      <Card style={{ borderColor: C.primary }}>
        <H2>Règlement de mon établissement</H2>
        <P muted style={{ marginBottom: 8 }}>Note ici les règles précises de ton école doctorale ou université pour cette étape : dates, documents, formulaires, contacts.</P>
        <Field value={draft.regulationNotes} onChangeText={(v) => set('regulationNotes', v)} multiline placeholder="ex. Dossier à déposer sur la plateforme avant le 30 septembre…" />
      </Card>

      {editing ? (
        <>
          <Field label="Livrables (un par ligne)" value={lines(draft.deliverables)} onChangeText={(v) => set('deliverables', unlines(v))} multiline />
          <Field label="Conseils (un par ligne)" value={lines(draft.tips)} onChangeText={(v) => set('tips', unlines(v))} multiline />
          <Field label="Pièges à éviter (un par ligne)" value={lines(draft.pitfalls)} onChangeText={(v) => set('pitfalls', unlines(v))} multiline />
          <Field label="Ressources (une par ligne)" value={lines(draft.resources)} onChangeText={(v) => set('resources', unlines(v))} multiline />
        </>
      ) : (
        <>
          <List title="Livrables attendus" items={draft.deliverables} color={C.success} />
          <List title="Conseils" items={draft.tips} />
          <List title="Pièges à éviter" items={draft.pitfalls} color={C.danger} />
          <List title="Ressources" items={draft.resources} />
        </>
      )}

      <Card>
        <H2>Mes notes</H2>
        <Field value={draft.personalNotes} onChangeText={(v) => set('personalNotes', v)} multiline placeholder="Idées, questions pour la prochaine réunion…" />
      </Card>

      {editing ? (
        <>
          <Button kind="secondary" title={draft.hidden ? 'Réintégrer cette étape au parcours' : 'Ignorer cette étape (ne me concerne pas)'} onPress={() => set('hidden', !draft.hidden)} />
          <Button kind="danger" title="Supprimer définitivement l’étape" onPress={() => Alert.alert('Supprimer cette étape ?', 'Cette action est irréversible.', [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Supprimer', style: 'destructive', onPress: () => { deleteStep(draft.id); router.back(); } },
          ])} />
        </>
      ) : null}
    </ScrollView>
  );
}
