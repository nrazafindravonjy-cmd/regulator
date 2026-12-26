import { router, useLocalSearchParams } from 'expo-router';
import { Alert, Linking, View } from 'react-native';
import { DateField, NumberField } from '../../components/forms';
import { Text } from '../../components/Text';
import { AutoSaveNote, Button, C, Card, Field, P, RoundButton, Screen, shortDate, goBack } from '../../components/ui';
import { dayKey } from '../../lib/ritual';
import { Contact } from '../../lib/types';
import { useItem } from '../../lib/useItem';
import { followUpDate } from '../../lib/deadlines';

export default function ContactScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { draft: c, set, remove } = useItem<Contact>('contact', id);
  if (!c) return <Screen back><P>Contact introuvable.</P></Screen>;
  const next = followUpDate(c);

  return (
    <Screen back right={<RoundButton icon="trash" label="Supprimer" onPress={() => Alert.alert('Supprimer ce contact ?', '', [
      { text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => { remove(); goBack(); } },
    ])} />}>
      <Text style={{ fontSize: 28, fontWeight: '700', color: C.text, paddingHorizontal: 4 }}>{c.name || 'Nouveau contact'}</Text>
      <Text style={{ fontSize: 15, color: C.muted, paddingHorizontal: 4, marginTop: 4, marginBottom: 12 }}>
        {c.lastContact ? `Dernier échange le ${shortDate(c.lastContact)}` : 'Tu n’as noté aucun échange.'}{next ? ` · relance le ${shortDate(next)}` : ''}
      </Text>
      <View style={{ flexDirection: 'row', gap: 8, marginBottom: 4 }}>
        <View style={{ flex: 1 }}><Button title="Échange aujourd’hui" onPress={() => set('lastContact', dayKey())} /></View>
        {c.email ? <View style={{ flex: 1 }}><Button kind="secondary" title="Écrire" onPress={() => Linking.openURL(`mailto:${c.email}`)} /></View> : null}
        {c.phone ? <View style={{ flex: 1 }}><Button kind="secondary" title="Appeler" onPress={() => Linking.openURL(`tel:${c.phone.replace(/\s/g, '')}`)} /></View> : null}
      </View>
      <Card>
        <Field label="Nom" value={c.name} onChangeText={(v) => set('name', v)} />
        <Field label="Rôle" value={c.role} onChangeText={(v) => set('role', v)} placeholder="Directeur, membre du CSI, rapporteur, gestionnaire ED…" />
        <Field label="Établissement" value={c.institution} onChangeText={(v) => set('institution', v)} />
        <Field label="Courriel" value={c.email} onChangeText={(v) => set('email', v)} autoCapitalize="none" keyboardType="email-address" />
        <Field label="Téléphone" value={c.phone} onChangeText={(v) => set('phone', v)} keyboardType="phone-pad" />
      </Card>
      <Card>
        <DateField key={c.lastContact ?? 'none'} label="Dernier échange" value={c.lastContact} onChange={(v) => set('lastContact', v)} />
        <NumberField label="Me rappeler de relancer tous les … jours" value={c.followUpDays} onChange={(v) => set('followUpDays', v && v > 0 ? Math.round(v) : null)} hint="Laisse vide pour ne pas être relancé." />
        <Field label="Notes" value={c.notes} onChangeText={(v) => set('notes', v)} multiline />
      </Card>
      <AutoSaveNote />
    </Screen>
  );
}
