import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Button, C, Card, H2, P, ProgressBar, formatDate } from '../../components/ui';
import { useStore } from '../../lib/store';
import { PHASES, Step } from '../../lib/types';

const STATUS = {
  todo: { label: 'À faire', color: C.muted, bg: C.border },
  in_progress: { label: 'En cours', color: C.warn, bg: C.warnSoft },
  done: { label: 'Terminé', color: C.success, bg: C.successSoft },
};

function StepRow({ step }: { step: Step }) {
  const done = step.tasks.filter((t) => t.done).length;
  const st = STATUS[step.status];
  return (
    <Pressable onPress={() => router.push(`/step/${step.id}`)}>
      <Card style={{ opacity: step.hidden ? 0.5 : 1 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <Text style={{ fontSize: 16, fontWeight: '600', flex: 1, color: C.text }}>{step.title}</Text>
          <Text style={{ fontSize: 12, color: st.color, backgroundColor: st.bg, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginLeft: 8, overflow: 'hidden' }}>{st.label}</Text>
        </View>
        {step.summary ? <P muted style={{ marginTop: 4 }}>{step.summary}</P> : null}
        <View style={{ flexDirection: 'row', marginTop: 8, gap: 12 }}>
          <Text style={{ fontSize: 13, color: C.muted }}>{done}/{step.tasks.length} tâches</Text>
          {step.dueDate ? (
            <Text style={{ fontSize: 13, color: C.muted }}>Échéance : {formatDate(step.dueDate)}</Text>
          ) : step.suggestedDate ? (
            <Text style={{ fontSize: 13, color: C.muted, fontStyle: 'italic' }}>Vers le {formatDate(step.suggestedDate)}</Text>
          ) : null}
          {step.regulationNotes ? <Text style={{ fontSize: 13, color: C.primary }}>Règlement noté</Text> : null}
        </View>
      </Card>
    </Pressable>
  );
}

export default function Parcours() {
  const { steps, addStep } = useStore();
  const [showHidden, setShowHidden] = useState(false);
  const visible = steps.filter((s) => showHidden || !s.hidden);
  const active = steps.filter((s) => !s.hidden);
  const allTasks = active.flatMap((s) => s.tasks);
  const progress = allTasks.length ? allTasks.filter((t) => t.done).length / allTasks.length : 0;
  const current = active.find((s) => s.status === 'in_progress') ?? active.find((s) => s.status === 'todo');

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <Card>
        <P muted>Avancement global</P>
        <Text style={{ fontSize: 28, fontWeight: '700', color: C.text, marginVertical: 4 }}>{Math.round(progress * 100)} %</Text>
        <ProgressBar value={progress} />
        <P muted style={{ marginTop: 8 }}>{active.filter((s) => s.status === 'done').length} étapes terminées sur {active.length}</P>
      </Card>
      {current ? (
        <Pressable onPress={() => router.push(`/step/${current.id}`)}>
          <Card style={{ backgroundColor: C.primarySoft, borderColor: C.primarySoft }}>
            <P muted>Prochaine étape</P>
            <Text style={{ fontSize: 17, fontWeight: '700', color: C.primary, marginTop: 2 }}>{current.title}</Text>
            {current.tasks.find((t) => !t.done) ? <P style={{ marginTop: 4 }}>→ {current.tasks.find((t) => !t.done)!.title}</P> : null}
          </Card>
        </Pressable>
      ) : null}

      {PHASES.map((ph, i) => {
        const list = visible.filter((s) => s.phase === ph.id);
        return (
          <View key={ph.id} style={{ marginTop: 12 }}>
            <H2>{i + 1}. {ph.label}</H2>
            <P muted style={{ marginBottom: 8 }}>{ph.description}</P>
            {list.map((s) => <StepRow key={s.id} step={s} />)}
            <Button kind="secondary" small title="+ Ajouter une étape personnelle" onPress={() => router.push(`/step/${addStep(ph.id).id}?edit=1`)} />
          </View>
        );
      })}
      <Button kind="secondary" small title={showHidden ? 'Masquer les étapes ignorées' : 'Afficher les étapes ignorées'} onPress={() => setShowHidden(!showHidden)} />
    </ScrollView>
  );
}
