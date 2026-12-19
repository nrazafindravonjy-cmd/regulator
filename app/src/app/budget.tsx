import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';
import { DateField, NumberField, usePaged } from '../components/forms';
import { Icon } from '../components/Icon';
import { Text } from '../components/Text';
import { Button, C, Card, Chip, Field, Label, P, Screen, StatRow, daysBetween, shortDate, today } from '../components/ui';
import { newId } from '../lib/id';
import { useStore } from '../lib/store';
import { EXPENSE_CATEGORIES, Expense } from '../lib/types';

const DEFAULT_CURRENCY: Record<string, string> = { FR: 'EUR', CA: 'CAD', MG: 'MGA' };
const num = (n: number) => new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(Math.round(n) || 0);
const fmt = (n: number, cur: string) => {
  n = Math.round(n) || 0;
  try { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n); }
  catch { return `${Math.round(n)} ${cur}`; }
};

export default function Budget() {
  const { list, saveItem, deleteItem, profile, saveProfile } = useStore();
  const cur = profile?.currency || DEFAULT_CURRENCY[profile?.country ?? 'FR'];
  const entries = list<Expense>('expense').sort((a, b) => b.date.localeCompare(a.date));
  const [label, setLabel] = useState('');
  const [amount, setAmount] = useState<number | null>(null);
  const [income, setIncome] = useState(false);
  const [category, setCategory] = useState('Terrain');
  const [formKey, setFormKey] = useState(0);
  const [settings, setSettings] = useState(!profile?.fundingEnd);
  const [shownEntries, more] = usePaged(entries, 50);

  const t = today();
  const month = t.slice(0, 7);
  const balance = entries.reduce((s, e) => s + e.amount, 0);
  const spentMonth = -entries.filter((e) => e.date.startsWith(month) && e.amount < 0).reduce((s, e) => s + e.amount, 0);
  const end = profile?.fundingEnd;
  const monthsLeft = end ? Math.max(0, Math.floor(daysBetween(t, end) / 30.44)) : null;
  const alert = monthsLeft != null && monthsLeft <= 6;

  const add = () => {
    if (!amount) return;
    saveItem('expense', { id: newId(), date: t, label: label.trim() || category, amount: income ? Math.abs(amount) : -Math.abs(amount), category: income ? 'Bourse / salaire' : category });
    setLabel(''); setAmount(null); setFormKey((k) => k + 1);
  };

  return (
    <Screen back title="Budget" subtitle="Financement, frais de terrain et missions">
      {alert ? (
        <Card style={{ backgroundColor: C.warnSoft }}>
          <Text style={{ fontSize: 17, fontWeight: '700', color: C.warn }}>{monthsLeft === 0 ? 'Ton financement se termine ce mois-ci' : `Ton financement se termine dans ${monthsLeft} mois`}</Text>
          <P muted>Anticipe la suite : prolongation, contrat d’ATER ou d’assistant, bourse de fin de thèse, emploi à temps partiel. Regarde l’onglet Bourses.</P>
        </Card>
      ) : null}
      <StatRow items={[
        { value: num(balance), label: `${cur} de solde suivi` },
        { value: num(spentMonth), label: `${cur} dépensés ce mois` },
        { value: monthsLeft == null ? '—' : monthsLeft, label: 'mois de financement' },
      ]} />

      <View style={{ paddingHorizontal: 6 }}><Label action={settings ? 'Masquer' : 'Modifier'} onAction={() => setSettings(!settings)}>Mon financement</Label></View>
      {settings && profile ? (
        <Card>
          <Field label="Devise (code ISO : EUR, CAD, MGA…)" value={profile.currency ?? cur} autoCapitalize="characters" maxLength={3}
            onChangeText={(v) => saveProfile({ ...profile, currency: v.toUpperCase() })} />
          <NumberField label="Montant mensuel du financement" value={profile.monthlyFunding ?? null} onChange={(v) => saveProfile({ ...profile, monthlyFunding: v })} />
          <DateField label="Date de fin du financement" value={profile.fundingEnd ?? null} onChange={(v) => saveProfile({ ...profile, fundingEnd: v })} hint="Rappels 6 mois, 3 mois, 1 mois et 1 semaine avant." />
        </Card>
      ) : (
        <Card>
          <P muted>{profile?.monthlyFunding ? `${fmt(profile.monthlyFunding, cur)} par mois` : 'Montant mensuel non renseigné'}{end ? ` · jusqu’au ${shortDate(end)}` : ''}</P>
        </Card>
      )}

      <View style={{ paddingHorizontal: 6 }}><Label>Nouvelle opération</Label></View>
      <Card key={formKey}>
        <View style={{ flexDirection: 'row', marginBottom: 6 }}>
          <Chip label="Dépense" active={!income} onPress={() => setIncome(false)} />
          <Chip label="Rentrée" active={income} onPress={() => setIncome(true)} />
        </View>
        {!income ? (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginBottom: 6 }}>
            {EXPENSE_CATEGORIES.filter((c) => c !== 'Bourse / salaire').map((c) => <Chip key={c} label={c} active={category === c} onPress={() => setCategory(c)} />)}
          </View>
        ) : null}
        <Field label="Libellé" value={label} onChangeText={setLabel} placeholder={income ? 'Versement de la bourse…' : 'Billet de train, carburant…'} />
        <NumberField label={`Montant (${cur})`} value={amount} onChange={setAmount} />
        <Button title="Enregistrer" disabled={!amount} onPress={add} />
      </Card>

      <View style={{ paddingHorizontal: 6 }}><Label>Historique</Label></View>
      <Card style={{ paddingVertical: entries.length ? 4 : 20 }}>
        {!entries.length ? <P muted>Aucune opération.</P> : null}
        {shownEntries.map((e) => (
          <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.border }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, color: C.text }} numberOfLines={1}>{e.label}</Text>
              <Text style={{ fontSize: 12, color: C.muted, marginTop: 2 }}>{shortDate(e.date)} · {e.category}</Text>
            </View>
            <Text style={{ fontSize: 15, fontWeight: '700', color: e.amount >= 0 ? C.glow : C.text }}>{e.amount >= 0 ? '+' : ''}{fmt(e.amount, cur)}</Text>
            <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel={`Supprimer ${e.label}`} onPress={() => Alert.alert('Supprimer cette opération ?', e.label, [
              { text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => deleteItem('expense', e.id) },
            ])}><Icon name="trash" size={16} color={C.faint} /></Pressable>
          </View>
        ))}
        {more}
      </Card>
    </Screen>
  );
}
