import { router } from 'expo-router';
import { View, useWindowDimensions } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { ItemRow, ListCard } from '../components/forms';
import { Text } from '../components/Text';
import { Button, C, Card, Chip, Label, P, ProgressBar, Screen, StatRow, shortDate, today } from '../components/ui';
import { newId } from '../lib/id';
import { useStore } from '../lib/store';
import { Chapter } from '../lib/types';

const DAY = 86400000;
const ts = (d: string) => new Date(d + 'T00:00:00').getTime();

/** Total rédigé à une date : dernière valeur connue de chaque chapitre à ce jour. */
function totalAt(chapters: Chapter[], date: string) {
  return chapters.reduce((sum, c) => {
    const known = c.log.filter((l) => l.date <= date);
    return sum + (known.length ? known[known.length - 1].value : 0);
  }, 0);
}

export default function Redaction() {
  const { list, saveItem, profile, saveProfile, steps } = useStore();
  const { width } = useWindowDimensions();
  const chapters = list<Chapter>('chapter').sort((a, b) => a.order - b.order);
  const unit = profile?.writingUnit ?? 'pages';
  const target = chapters.reduce((s, c) => s + (c.target || 0), 0);
  const current = chapters.reduce((s, c) => s + (c.current || 0), 0);
  const defense = steps.find((s) => s.templateKey === 'jour-j');
  const revision = steps.find((s) => s.templateKey === 'revision');
  const deadline = revision?.dueDate ?? revision?.suggestedDate ?? defense?.dueDate ?? defense?.suggestedDate ?? null;
  const t = today();
  const daysLeft = deadline ? Math.max(0, Math.round((ts(deadline) - ts(t)) / DAY)) : null;
  const perWeek = daysLeft ? Math.max(0, (target - current) / Math.max(1, daysLeft / 7)) : null;

  // Courbe : avancement réel depuis la première saisie, comparé au rythme nécessaire.
  const dates = [...new Set(chapters.flatMap((c) => c.log.map((l) => l.date)))].sort();
  const start = dates[0];
  const W = Math.min(width, 560) - 72;
  const H = 150;
  let chart = null;
  if (start && deadline && target > 0 && ts(deadline) > ts(start)) {
    const span = ts(deadline) - ts(start);
    const x = (d: string) => Math.min(W, Math.max(0, ((ts(d) - ts(start)) / span) * W));
    const y = (v: number) => H - (Math.min(v, target) / target) * H;
    const pts = [...dates.filter((d) => d <= t), t].map((d) => `${x(d).toFixed(1)},${y(totalAt(chapters, d)).toFixed(1)}`);
    const startTotal = totalAt(chapters, start);
    const ahead = current >= startTotal + ((target - startTotal) * (ts(t) - ts(start))) / span;
    chart = (
      <Card>
        <Label>Rythme</Label>
        <Svg width={W} height={H + 22}>
          <Line x1={0} y1={H} x2={W} y2={H} stroke={C.border} strokeWidth={1} />
          <Line x1={x(start)} y1={y(startTotal)} x2={W} y2={y(target)} stroke={C.faint} strokeWidth={2} strokeDasharray="4 6" />
          <Path d={`M${pts.join(' L')}`} stroke={C.primary} strokeWidth={3} fill="none" strokeLinejoin="round" strokeLinecap="round" />
          <Circle cx={x(t)} cy={y(current)} r={5} fill={C.primary} />
          <SvgText x={0} y={H + 18} fill={C.muted} fontSize={11}>{shortDate(start)}</SvgText>
          <SvgText x={W} y={H + 18} fill={C.muted} fontSize={11} textAnchor="end">{shortDate(deadline)}</SvgText>
        </Svg>
        <P muted style={{ marginTop: 8 }}>{ahead ? 'Tu es au-dessus du rythme nécessaire (pointillés). Continue ainsi.' : 'Tu es sous le rythme nécessaire (pointillés) : ajuste ton planning ou ton objectif.'}</P>
      </Card>
    );
  }

  const create = () => {
    const c: Chapter = { id: newId(), title: `Chapitre ${chapters.length + 1}`, order: chapters.length, target: unit === 'pages' ? 40 : 12000, current: 0, log: [] };
    saveItem('chapter', c);
    router.push(`/chapitre/${c.id}`);
  };

  return (
    <Screen back title="Rédaction" subtitle={deadline ? `Ton manuscrit doit être prêt vers le ${shortDate(deadline)}.` : 'Ajoute une date à l’étape « Réviser et finaliser ».'}>
      <View style={{ flexDirection: 'row', marginBottom: 8 }}>
        {(['pages', 'mots'] as const).map((u) => <Chip key={u} label={`En ${u}`} active={unit === u} onPress={() => profile && saveProfile({ ...profile, writingUnit: u })} />)}
      </View>
      <StatRow items={[
        { value: target ? `${Math.round((current / target) * 100)}%` : '—', label: 'du manuscrit' },
        { value: current, label: `${unit} écrites` },
        { value: perWeek == null ? '—' : Math.ceil(perWeek), label: `${unit} / semaine à tenir` },
      ]} />
      {chart}
      <View style={{ paddingHorizontal: 6, marginTop: 8 }}><Label action="+ Chapitre" onAction={create}>Chapitres</Label></View>
      <ListCard empty="Ajoute tes chapitres avec un objectif pour suivre ton avancement.">
        {chapters.map((c, i) => (
          <View key={c.id}>
            <ItemRow title={c.title} subtitle={`${c.current} / ${c.target} ${unit}`} tag={c.target ? `${Math.round((c.current / c.target) * 100)}%` : undefined} tagColor={C.glow}
              onPress={() => router.push(`/chapitre/${c.id}`)} last />
            <View style={{ marginBottom: 12, marginTop: -4 }}><ProgressBar value={c.target ? c.current / c.target : 0} /></View>
            {i < chapters.length - 1 ? <View style={{ height: 1, backgroundColor: C.border }} /> : null}
          </View>
        ))}
      </ListCard>
      {!chapters.length ? <Button title="Ajouter un premier chapitre" onPress={create} /> : null}
      {!deadline ? <Card><Text style={{ fontSize: 14, color: C.muted }}>Pour calculer le rythme, donne une échéance à l’étape « Réviser et finaliser le manuscrit » ou applique les échéances suggérées dans Profil.</Text></Card> : null}
    </Screen>
  );
}
