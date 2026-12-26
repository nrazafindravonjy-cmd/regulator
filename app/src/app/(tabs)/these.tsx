import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '../../components/Text';
import { Icon } from '../../components/Icon';
import { Badge, Button, C, Card, Label, P, Pill, ProgressBar, Screen, shortDate } from '../../components/ui';
import { useStore } from '../../lib/store';
import { PHASES, Step } from '../../lib/types';

function StepLine({ step, last }: { step: Step; last: boolean }) {
  const done = step.tasks.filter((t) => t.done).length;
  const date = step.dueDate ?? step.suggestedDate;
  const color = step.status === 'done' ? C.primary : step.status === 'in_progress' ? C.warn : C.faint;
  return (
    <Pressable onPress={() => router.push(`/step/${step.id}`)} style={({ pressed }) => ({ opacity: pressed ? 0.6 : step.hidden ? 0.45 : 1 })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: last ? 0 : 1, borderBottomColor: C.border, gap: 12 }}>
        <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: step.status === 'todo' ? 'transparent' : color, borderWidth: 2, borderColor: color }} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 16, color: C.text, textDecorationLine: step.status === 'done' ? 'line-through' : 'none' }}>{step.title}</Text>
          <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>
            {done}/{step.tasks.length} tâches{date ? ` · ${step.dueDate ? '' : 'vers le '}${shortDate(date)}` : ''}{step.regulationNotes ? ' · règlement noté' : ''}
          </Text>
        </View>
        <Icon name="chevron" size={16} color={C.faint} />
      </View>
    </Pressable>
  );
}

export default function These() {
  const { steps, profile, addStep } = useStore();
  const [showHidden, setShowHidden] = useState(false);
  const [openSituations, setOpenSituations] = useState(false);
  const active = steps.filter((s) => !s.hidden && s.phase !== 'situations');
  const tasks = active.flatMap((s) => s.tasks);
  const progress = tasks.length ? tasks.filter((t) => t.done).length / tasks.length : 0;
  const current = active.find((s) => s.status === 'in_progress') ?? active.find((s) => s.status === 'todo');
  const doneSteps = active.filter((s) => s.status === 'done').length;
  const corePhases = PHASES.filter((p) => p.id !== 'situations');
  // Seule la phase en cours est ouverte au départ : l’écran reste lisible.
  // Les étapes peuvent arriver après le premier rendu : l’ouverture par défaut se calcule à chaque rendu.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});
  const isPhaseOpen = (id: string) => toggled[id] ?? id === current?.phase;
  const toggle = (id: string) => setToggled((t) => ({ ...t, [id]: !isPhaseOpen(id) }));

  return (
    <Screen title="Ma thèse" subtitle="Touche une phase pour voir ses étapes.">
      <Card>
        <Text style={{ fontSize: 22, fontWeight: '700', color: C.text }} numberOfLines={2}>{profile?.thesisTitle || 'Ma thèse'}</Text>
        <Text style={{ fontSize: 14, color: C.muted, marginTop: 4, marginBottom: 12 }}>
          {[profile?.discipline, profile?.institution].filter(Boolean).join(' · ') || 'Complète ton profil pour personnaliser ce résumé'}
        </Text>
        {current ? <Pill label={PHASES.find((p) => p.id === current.phase)!.label} /> : <Pill label="Parcours terminé" tone="dark" />}
        <View style={{ marginTop: 16 }}><ProgressBar value={progress} /></View>
        <Text style={{ fontSize: 13, color: C.muted, marginTop: 8 }}>{Math.round(progress * 100)}% des tâches · {doneSteps} étapes terminées sur {active.length}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 4 }} style={{ marginTop: 14 }}>
          {corePhases.map((ph, i) => {
            const list = active.filter((s) => s.phase === ph.id);
            const done = list.filter((s) => s.status === 'done').length;
            return <Badge key={ph.id} value={`${i + 1}`} label={ph.label.split(' ')[0]} progress={list.length ? done / list.length : 0} />;
          })}
        </ScrollView>
      </Card>

      {corePhases.map((ph, i) => {
        const list = steps.filter((s) => s.phase === ph.id && (showHidden || !s.hidden));
        const visible = list.filter((s) => !s.hidden);
        const done = visible.filter((s) => s.status === 'done').length;
        const isOpen = isPhaseOpen(ph.id);
        return (
          <Card key={ph.id} style={{ paddingVertical: 4 }}>
            <Pressable accessibilityRole="button" accessibilityState={{ expanded: isOpen }} onPress={() => toggle(ph.id)}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, opacity: pressed ? 0.6 : 1 })}>
              <View style={{ width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: done === visible.length && visible.length ? C.primary : C.primarySoft }}>
                <Text style={{ fontSize: 14, fontWeight: '700', color: done === visible.length && visible.length ? C.onPrimary : C.glow }}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 17, fontWeight: '700', color: C.text }}>{ph.label}</Text>
                <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{done} étape{done > 1 ? 's' : ''} terminée{done > 1 ? 's' : ''} sur {visible.length}</Text>
              </View>
              <View style={{ transform: [{ rotate: isOpen ? '90deg' : '0deg' }] }}><Icon name="chevron" size={16} color={C.faint} /></View>
            </Pressable>
            {isOpen ? (
              <View style={{ borderTopWidth: 1, borderTopColor: C.border }}>
                {list.map((s, k) => <StepLine key={s.id} step={s} last={false} />)}
                {!list.length ? <P muted style={{ paddingVertical: 14 }}>Cette phase n’a aucune étape.</P> : null}
                <Pressable accessibilityRole="button" onPress={() => router.push(`/step/${addStep(ph.id).id}?edit=1`)} style={({ pressed }) => ({ paddingVertical: 14, opacity: pressed ? 0.6 : 1 })}>
                  <Text style={{ color: C.link, fontSize: 15, fontWeight: '600' }}>+ Ajouter une étape</Text>
                </Pressable>
              </View>
            ) : null}
          </Card>
        );
      })}

      <View style={{ marginTop: 10 }}>
        <View style={{ paddingHorizontal: 6 }}>
          <Label action={openSituations ? 'Masquer' : 'Afficher'} onAction={() => setOpenSituations(!openSituations)}>Situations particulières</Label>
        </View>
        <Card style={{ paddingVertical: openSituations ? 4 : 20 }}>
          {openSituations
            ? steps.filter((s) => s.phase === 'situations' && (showHidden || !s.hidden)).map((s, k, arr) => <StepLine key={s.id} step={s} last={k === arr.length - 1} />)
            : <P muted>Cette section couvre les interruptions, les conflits avec l’encadrement, la thèse par articles, la thèse en travaillant, le bien-être, la confidentialité, l’enseignement et la langue.</P>}
        </Card>
      </View>

      <Button kind="secondary" small title={showHidden ? 'Masquer les étapes ignorées' : 'Afficher les étapes ignorées'} onPress={() => setShowHidden(!showHidden)} />
    </Screen>
  );
}
