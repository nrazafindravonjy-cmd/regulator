import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { Text } from '../../components/Text';
import { Icon } from '../../components/Icon';
import { Badge, Button, C, Card, Label, P, Pill, ProgressBar, RoundButton, Screen, StatRow, addDays, daysBetween, shortDate, today } from '../../components/ui';
import { describeJourney } from '../../content';
import { dailyMessage, dayKey, greeting, streakOf } from '../../lib/ritual';
import { useStore } from '../../lib/store';
import { Meeting, MOODS, Mood, PHASES, Step } from '../../lib/types';
import { Tile } from '../../components/forms';
import { haptic } from '../../lib/feedback';

const MOOD_COLORS = ['#FF6B81', '#E8B04F', '#8E8E9C', '#B4AAFF', '#7C6CFF'];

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
  const { steps, profile, addStep, activity, focusMinutes, list, saveItem, loggedIn, lastSyncError } = useStore();
  const moods = list<Mood>('mood').sort((a, b) => b.date.localeCompare(a.date));
  const todayMood = moods.find((m) => m.date === dayKey());
  const recent = moods.filter((m) => m.date > addDays(today(), -7));
  const lowMood = recent.length >= 3 && recent.reduce((s, m) => s + m.value, 0) / recent.length <= 2;
  const wellbeing = steps.find((s) => s.templateKey === 'bien-etre');
  const openActions = list<Meeting>('meeting').flatMap((m) => m.actions).filter((a) => !a.done).length;
  const defense = steps.find((s) => s.templateKey === 'jour-j' && s.dueDate);
  const defenseIn = defense?.dueDate && defense.dueDate >= today() ? daysBetween(today(), defense.dueDate) : null;
  const [showHidden, setShowHidden] = useState(false);
  const [openSituations, setOpenSituations] = useState(false);
  const active = steps.filter((s) => !s.hidden && s.phase !== 'situations');
  const tasks = active.flatMap((s) => s.tasks);
  const progress = tasks.length ? tasks.filter((t) => t.done).length / tasks.length : 0;
  const current = active.find((s) => s.status === 'in_progress') ?? active.find((s) => s.status === 'todo');
  const nextTask = current?.tasks.find((t) => !t.done);
  const days = profile ? Math.max(0, daysBetween(profile.startDate, today())) : 0;
  const corePhases = PHASES.filter((p) => p.id !== 'situations');

  const streak = streakOf(activity);
  const todayActive = activity.includes(dayKey());

  const stepDone = current ? current.tasks.filter((t) => t.done).length : 0;
  const doneSteps = active.filter((s) => s.status === 'done').length;

  return (
    <Screen
      title={greeting(profile?.name)}
      subtitle={`Jour ${days + 1} de ta thèse${profile ? ` · ${describeJourney(profile)}` : ''}`}
      right={<RoundButton icon="focus" label="Lancer une séance de focus" onPress={() => router.push('/focus')} />}
    >
      {!loggedIn && profile ? (
        <Card style={{ backgroundColor: C.dangerSoft }} onPress={() => router.push('/login')}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: C.danger }}>Synchronisation en pause</Text>
          <Text style={{ fontSize: 14, color: C.text, marginTop: 4 }}>{lastSyncError ?? 'Reconnecte-toi pour sauvegarder tes données sur le serveur.'} Touche ici pour te reconnecter.</Text>
        </Card>
      ) : null}

      {lowMood ? (
        <Card style={{ backgroundColor: C.warnSoft }} onPress={() => wellbeing && router.push(`/step/${wellbeing.id}`)}>
          <Text style={{ fontSize: 17, fontWeight: '700', color: C.warn }}>Ces derniers jours semblent difficiles</Text>
          <Text style={{ fontSize: 14, color: C.text, marginTop: 6 }}>C’est fréquent pendant une thèse, et tu n’as pas à le traverser seul·e. L’étape « Bien-être » rassemble des ressources et des numéros d’aide.</Text>
        </Card>
      ) : null}

      {defenseIn != null ? (
        <Card style={{ backgroundColor: C.primarySoft, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
          <Text style={{ fontSize: 44, fontWeight: '800', color: C.glow }}>{defenseIn}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 17, fontWeight: '700', color: C.text }}>{defenseIn === 0 ? 'C’est le jour J. Tu es prêt·e.' : `jour${defenseIn > 1 ? 's' : ''} avant ta soutenance`}</Text>
            <Text style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{shortDate(defense!.dueDate!)}</Text>
          </View>
        </Card>
      ) : null}

      {current ? (
        <Card onPress={() => router.push(`/step/${current.id}`)} style={{ backgroundColor: C.primary }}>
          <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.75)', letterSpacing: 1.6, textTransform: 'uppercase', fontWeight: '600' }}>
            {current.status === 'in_progress' ? 'Reprendre là où tu t’es arrêté·e' : 'Prochaine étape'}
          </Text>
          <Text style={{ fontSize: 21, color: C.onPrimary, fontWeight: '700', marginTop: 8 }}>{current.title}</Text>
          {current.tasks.length ? (
            <View style={{ marginTop: 14 }}>
              <View style={{ height: 6, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.25)', overflow: 'hidden' }}>
                <View style={{ height: 6, width: `${(stepDone / current.tasks.length) * 100}%`, backgroundColor: '#fff' }} />
              </View>
              <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.8)', marginTop: 6 }}>{stepDone} sur {current.tasks.length} tâches faites</Text>
            </View>
          ) : null}
          {nextTask ? (
            <Pressable onPress={() => router.push('/focus')} style={({ pressed }) => ({ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.16)', borderRadius: 18, padding: 14, minHeight: 52, opacity: pressed ? 0.8 : 1 })}>
              <Icon name="focus" size={20} color="#fff" />
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#fff', fontSize: 15, fontWeight: '600' }} numberOfLines={2}>{nextTask.title}</Text>
                <Text style={{ color: 'rgba(255,255,255,0.75)', fontSize: 12, marginTop: 2 }}>Toucher pour travailler dessus en mode focus</Text>
              </View>
            </Pressable>
          ) : null}
        </Card>
      ) : (
        <Card style={{ backgroundColor: C.primary }}>
          <Text style={{ fontSize: 21, color: '#fff', fontWeight: '700' }}>Toutes les étapes sont terminées. Félicitations, docteur·e !</Text>
        </Card>
      )}

      <Card>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: streak ? C.warnSoft : C.card2, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 }}>
            <Icon name="flame" size={16} color={streak ? C.warn : C.muted} />
            <Text style={{ fontSize: 14, fontWeight: '700', color: streak ? C.warn : C.muted }}>{streak ? `${streak} jour${streak > 1 ? 's' : ''} d’affilée` : 'Lance ta série aujourd’hui'}</Text>
          </View>
          {focusMinutes ? <Text style={{ fontSize: 13, color: C.muted }}>{Math.round(focusMinutes / 60 * 10) / 10} h de focus</Text> : null}
          {todayActive ? <Text style={{ fontSize: 13, color: C.muted }}>Journée lancée</Text> : null}
        </View>
        <Text style={{ fontSize: 15, color: C.text, marginTop: 12, fontStyle: 'italic' }}>{dailyMessage()}</Text>
        <Text style={{ fontSize: 13, color: C.muted, marginTop: 16, marginBottom: 8, fontWeight: '600', letterSpacing: 1, textTransform: 'uppercase' }}>{todayMood ? 'Humeur notée — modifiable' : 'Comment vas-tu aujourd’hui ?'}</Text>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          {MOODS.map((m, i) => {
            const on = todayMood?.value === i + 1;
            return (
              <Pressable key={m} accessibilityRole="button" accessibilityState={{ selected: on }} accessibilityLabel={`Humeur : ${m}`}
                onPress={() => { haptic(); saveItem<Mood>('mood', { id: `mood-${dayKey()}`, date: dayKey(), value: (i + 1) as Mood['value'] }); }}
                style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 56, borderRadius: 14, backgroundColor: on ? C.primarySoft : C.card2, borderWidth: on ? 1.5 : 0, borderColor: C.primary }}>
                <View style={{ width: 8 + i * 3, height: 8 + i * 3, borderRadius: 10, backgroundColor: MOOD_COLORS[i], marginBottom: 6 }} />
                <Text style={{ fontSize: 12, color: on ? C.text : C.muted, fontWeight: on ? '700' : '500' }}>{m}</Text>
              </Pressable>
            );
          })}
        </View>
      </Card>

      <View style={{ paddingHorizontal: 6, marginTop: 6 }}><Label>Outils</Label></View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, marginBottom: 12 }}>
        <Tile icon="map" title="Carte" subtitle={`${doneSteps}/${active.length} jalons`} href="/carte" />
        <Tile icon="people" title="Réunions" subtitle={openActions ? `${openActions} à faire` : 'Préparer'} href="/reunions" />
        <Tile icon="pen" title="Rédaction" subtitle="Rythme" href="/redaction" />
        <Tile icon="book" title="Publications" subtitle="Articles" href="/publications" />
        <Tile icon="contact" title="Contacts" subtitle="Relances" href="/contacts" />
        <Tile icon="folder" title="Documents" subtitle="Coffre" href="/documents" />
        <Tile icon="wallet" title="Budget" subtitle="Financement" href="/budget" />
        <Tile icon="chart" title="Bilan" subtitle="Le mois" href="/bilan" />
        <Tile icon="calendar" title="Échéances" subtitle="Tout daté" href="/echeances" />
      </View>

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
