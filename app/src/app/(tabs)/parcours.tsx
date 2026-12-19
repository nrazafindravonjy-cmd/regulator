import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '../../components/Text';
import { Icon } from '../../components/Icon';
import { Badge, Button, C, Card, Label, P, Pill, ProgressBar, RoundButton, Screen, StatRow, shortDate } from '../../components/ui';
import { describeJourney } from '../../content';
import { dailyMessage, dayKey, greeting, streakOf } from '../../lib/ritual';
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

export default function Parcours() {
  const { steps, profile, addStep, activity, focusMinutes } = useStore();
  const [showHidden, setShowHidden] = useState(false);
  const [openSituations, setOpenSituations] = useState(false);
  const active = steps.filter((s) => !s.hidden && s.phase !== 'situations');
  const tasks = active.flatMap((s) => s.tasks);
  const progress = tasks.length ? tasks.filter((t) => t.done).length / tasks.length : 0;
  const current = active.find((s) => s.status === 'in_progress') ?? active.find((s) => s.status === 'todo');
  const nextTask = current?.tasks.find((t) => !t.done);
  const days = profile ? Math.max(0, Math.floor((Date.now() - new Date(profile.startDate).getTime()) / 86400000)) : 0;
  const corePhases = PHASES.filter((p) => p.id !== 'situations');

  const streak = streakOf(activity);
  const todayActive = activity.includes(dayKey());

  return (
    <Screen
      title="Parcours"
      subtitle={profile ? `${describeJourney(profile)} · depuis ${shortDate(profile.startDate)}` : undefined}
      right={<RoundButton icon="calendar" label="Échéances" onPress={() => router.push('/echeances')} />}
    >
      <Card style={{ backgroundColor: C.card2 }}>
        <Text style={{ fontSize: 26, fontWeight: '700', color: C.text }}>{greeting(profile?.name)}</Text>
        <Text style={{ fontSize: 15, color: C.muted, marginTop: 4 }}>
          {`Jour ${days + 1} de ta thèse`}{todayActive ? ' · journée déjà lancée' : ''}
        </Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: streak ? C.warnSoft : C.card, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 }}>
            <Icon name="flame" size={16} color={streak ? C.warn : C.faint} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: streak ? C.warn : C.muted }}>{streak ? `${streak} jour${streak > 1 ? 's' : ''} d’affilée` : 'Lance ta série aujourd’hui'}</Text>
          </View>
          {focusMinutes ? <Text style={{ fontSize: 13, color: C.muted }}>{Math.round(focusMinutes / 60 * 10) / 10} h de focus</Text> : null}
        </View>
        <Text style={{ fontSize: 15, color: C.text, marginTop: 14, fontStyle: 'italic' }}>{dailyMessage()}</Text>
      </Card>

      <View style={{ flexDirection: 'row', gap: 10, marginBottom: 12 }}>
        <Pressable onPress={() => router.push('/carte')} style={({ pressed }) => ({ flex: 1, backgroundColor: C.card, borderRadius: 24, padding: 18, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
          <Icon name="map" size={22} color={C.glow} />
          <Text style={{ fontSize: 16, fontWeight: '700', color: C.text, marginTop: 10 }}>Carte</Text>
          <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>Voir le chemin</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/focus')} style={({ pressed }) => ({ flex: 1, backgroundColor: C.primary, borderRadius: 24, padding: 18, transform: [{ scale: pressed ? 0.97 : 1 }] })}>
          <Icon name="focus" size={22} color="#fff" />
          <Text style={{ fontSize: 16, fontWeight: '700', color: '#fff', marginTop: 10 }}>Focus</Text>
          <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>Séance minutée</Text>
        </Pressable>
      </View>

      <Card>
        <Text style={{ fontSize: 22, fontWeight: '600', color: C.text, letterSpacing: -0.5 }} numberOfLines={2}>{profile?.thesisTitle || 'Ma thèse'}</Text>
        <Text style={{ fontSize: 14, color: C.muted, marginTop: 4, marginBottom: 12 }}>
          {[profile?.discipline, profile?.institution].filter(Boolean).join(' · ') || 'Complète ton profil pour personnaliser ce résumé'}
        </Text>
        {current ? <Pill label={PHASES.find((p) => p.id === current.phase)!.label} /> : <Pill label="Parcours terminé" tone="dark" />}
        <View style={{ marginTop: 16 }}><ProgressBar value={progress} /></View>
      </Card>

      <StatRow items={[
        { value: `${Math.round(progress * 100)}%`, label: 'avancement' },
        { value: active.filter((s) => s.status === 'done').length, label: `étapes sur ${active.length}` },
        { value: days, label: 'jours de thèse' },
      ]} />

      <Card>
        <Label>Phases</Label>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 4 }}>
          {corePhases.map((ph, i) => {
            const list = active.filter((s) => s.phase === ph.id);
            const done = list.filter((s) => s.status === 'done').length;
            return <Badge key={ph.id} value={`${i + 1}`} label={ph.label.split(' ')[0]} progress={list.length ? done / list.length : 0} />;
          })}
        </ScrollView>
      </Card>

      {current ? (
        <Card onPress={() => router.push(`/step/${current.id}`)} style={{ backgroundColor: C.primary }}>
          <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', letterSpacing: 1.6, textTransform: 'uppercase', fontWeight: '600' }}>Prochaine étape</Text>
          <Text style={{ fontSize: 20, color: C.onPrimary, fontWeight: '600', marginTop: 8, letterSpacing: -0.4 }}>{current.title}</Text>
          {nextTask ? (
            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 14, gap: 10 }}>
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: C.onPrimary }} />
              <Text style={{ color: 'rgba(255,255,255,0.88)', fontSize: 15, flex: 1 }}>{nextTask.title}</Text>
            </View>
          ) : null}
        </Card>
      ) : null}

      {corePhases.map((ph, i) => {
        const list = steps.filter((s) => s.phase === ph.id && (showHidden || !s.hidden));
        return (
          <View key={ph.id} style={{ marginTop: 14 }}>
            <View style={{ paddingHorizontal: 6 }}>
              <Label action="+ Ajouter" onAction={() => router.push(`/step/${addStep(ph.id).id}?edit=1`)}>{`${i + 1} · ${ph.label}`}</Label>
            </View>
            <Card style={{ paddingVertical: 4 }}>
              {list.map((s, k) => <StepLine key={s.id} step={s} last={k === list.length - 1} />)}
              {!list.length ? <P muted style={{ paddingVertical: 14 }}>Aucune étape.</P> : null}
            </Card>
          </View>
        );
      })}

      <View style={{ marginTop: 14 }}>
        <View style={{ paddingHorizontal: 6 }}>
          <Label action={openSituations ? 'Masquer' : 'Afficher'} onAction={() => setOpenSituations(!openSituations)}>Situations particulières</Label>
        </View>
        <Card style={{ paddingVertical: openSituations ? 4 : 20 }}>
          {openSituations
            ? steps.filter((s) => s.phase === 'situations' && (showHidden || !s.hidden)).map((s, k, arr) => <StepLine key={s.id} step={s} last={k === arr.length - 1} />)
            : <P muted>Interruptions, conflit avec l’encadrement, thèse par articles, thèse en travaillant, bien-être, confidentialité, enseignement, langue.</P>}
        </Card>
      </View>

      <Button kind="secondary" small title={showHidden ? 'Masquer les étapes ignorées' : 'Afficher les étapes ignorées'} onPress={() => setShowHidden(!showHidden)} />
    </Screen>
  );
}
