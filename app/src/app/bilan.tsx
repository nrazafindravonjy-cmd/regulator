import { useState } from 'react';
import { View } from 'react-native';
import { Text } from '../components/Text';
import { Button, C, Card, Chip, Field, Label, P, Screen, StatRow } from '../components/ui';
import { celebrate } from '../lib/feedback';
import { useStore } from '../lib/store';
import { Chapter, JournalEntry, Meeting, MOODS, Mood } from '../lib/types';

const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const QUESTIONS = [
  'Qu’est-ce qui a le mieux avancé ce mois-ci ?',
  'Qu’est-ce qui m’a bloqué ou ralenti, et pourquoi ?',
  'Quelle est ma priorité pour le mois prochain ?',
];

export default function Bilan() {
  const { steps, journal, list, focusLog, saveJournal } = useStore();
  const now = new Date();
  const [offset, setOffset] = useState(0);
  const d = new Date(now.getFullYear(), now.getMonth() + offset, 1);
  const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  const label = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  const id = `bilan-${key}`;
  const existing = journal.find((j) => j.id === id);
  const parse = (body?: string) => QUESTIONS.map((q) => body?.split(`## ${q}\n`)[1]?.split('\n## ')[0]?.trim() ?? '');
  const [answers, setAnswers] = useState<string[]>(parse(existing?.body));
  const [shownKey, setShownKey] = useState(key);
  if (shownKey !== key) { setShownKey(key); setAnswers(parse(existing?.body)); }

  const inMonth = (s?: string | null) => !!s && s.startsWith(key);
  const tasksDone = steps.flatMap((s) => s.tasks).filter((t) => inMonth(t.doneAt)).length;
  const focus = Object.entries(focusLog).filter(([k]) => inMonth(k)).reduce((s, [, v]) => s + v, 0);
  const entries = journal.filter((j) => inMonth(j.date) && !j.id.startsWith('bilan-')).length;
  const meetings = list<Meeting>('meeting').filter((m) => inMonth(m.date)).length;
  const moods = list<Mood>('mood').filter((m) => inMonth(m.date));
  const avgMood = moods.length ? moods.reduce((s, m) => s + m.value, 0) / moods.length : null;
  const written = list<Chapter>('chapter').reduce((sum, c) => {
    const before = c.log.filter((l) => l.date < `${key}-01`).pop()?.value ?? 0;
    const after = c.log.filter((l) => l.date.slice(0, 7) <= key).pop()?.value ?? before;
    return sum + Math.max(0, after - before);
  }, 0);

  const save = () => {
    const body = QUESTIONS.map((q, i) => `## ${q}\n${answers[i].trim()}`).join('\n\n')
      + `\n\n---\n${tasksDone} tâches faites · ${Math.round(focus / 60 * 10) / 10} h de focus · ${meetings} réunion(s) · ${written} unité(s) rédigée(s)`;
    const entry: JournalEntry = { id, date: `${key}-${String(new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()).padStart(2, '0')}`, kind: 'autre', title: `Bilan de ${label}`, body };
    saveJournal(entry);
    celebrate({ title: 'Bilan enregistré', subtitle: `Retrouve-le dans ton journal.` });
  };

  return (
    <Screen back title="Bilan" subtitle={`Le mois de ${label}`}>
      <View style={{ flexDirection: 'row', marginBottom: 8 }}>
        <Chip label="‹ Mois précédent" onPress={() => setOffset(offset - 1)} />
        {offset < 0 ? <Chip label="Mois suivant ›" onPress={() => setOffset(offset + 1)} /> : null}
      </View>
      <StatRow items={[
        { value: tasksDone, label: 'tâches faites' },
        { value: `${Math.round(focus / 60 * 10) / 10} h`, label: 'de focus' },
        { value: entries, label: 'notes au journal' },
      ]} />
      <StatRow items={[
        { value: meetings, label: 'réunions' },
        { value: written, label: 'pages ou mots rédigés' },
        { value: avgMood == null ? '—' : MOODS[Math.round(avgMood) - 1], label: 'humeur moyenne' },
      ]} />
      <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label>Prendre du recul</Label></View>
      <Card>
        {QUESTIONS.map((q, i) => (
          <Field key={`${key}-${i}`} label={q} value={answers[i]} multiline onChangeText={(v) => setAnswers(answers.map((a, k) => (k === i ? v : a)))} />
        ))}
        <Button title={existing ? 'Mettre à jour le bilan' : 'Enregistrer dans le journal'} disabled={!answers.some((a) => a.trim())} onPress={save} />
      </Card>
      {tasksDone === 0 && focus === 0 ? (
        <Card><Text style={{ fontSize: 14, color: C.muted }}>Un mois sans activité notée arrive à tout le monde. Ce qui compte, c’est de repartir : une seule tâche suffit.</Text></Card>
      ) : null}
      <P muted>Les tâches sont comptées à partir de leur date de validation, enregistrée depuis cette version de l’app.</P>
    </Screen>
  );
}
