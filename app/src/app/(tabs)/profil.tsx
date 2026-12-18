import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { Button, C, Card, Field, H2, P } from '../../components/ui';
import { COUNTRY_PACKS } from '../../content';
import { useStore } from '../../lib/store';
import { Profile } from '../../lib/types';

export default function ProfilScreen() {
  const { profile, saveProfile, sync, syncing, lastSyncError, logout } = useStore();
  const [p, setP] = useState<Profile | null>(profile);
  useEffect(() => setP(profile), [profile]);
  if (!p) return null;
  const set = (k: keyof Profile) => (v: string) => setP({ ...p, [k]: v });
  const dirty = JSON.stringify(p) !== JSON.stringify(profile);

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
      <Card>
        <P muted>Pays du parcours</P>
        <P style={{ fontWeight: '700' }}>{COUNTRY_PACKS[p.country].label}</P>
        <P muted style={{ marginTop: 6 }}>{COUNTRY_PACKS[p.country].intro}</P>
      </Card>
      <H2>Ma thèse</H2>
      <Field label="Titre provisoire" value={p.thesisTitle} onChangeText={set('thesisTitle')} multiline />
      <Field label="Discipline" value={p.discipline} onChangeText={set('discipline')} />
      <Field label="Établissement" value={p.institution} onChangeText={set('institution')} />
      <Field label="École doctorale ou programme" value={p.doctoralSchool} onChangeText={set('doctoralSchool')} />
      <Field label="Direction de thèse" value={p.supervisor} onChangeText={set('supervisor')} />
      <Field label="Date de début" value={p.startDate} onChangeText={set('startDate')} placeholder="AAAA-MM-JJ" />
      <H2>Règlement de mon établissement</H2>
      <Field
        value={p.generalRegulation}
        onChangeText={set('generalRegulation')}
        multiline
        placeholder="Durée, formations exigées, publications requises, calendrier des réinscriptions, contacts de l’ED…"
        hint="Règles générales. Les règles propres à une étape se notent dans l’étape elle-même."
      />
      <Button title="Enregistrer" onPress={() => saveProfile(p)} disabled={!dirty} />

      <H2>Synchronisation</H2>
      <Card>
        <P muted>{syncing ? 'Synchronisation en cours…' : lastSyncError ? `Dernière erreur : ${lastSyncError}` : 'Tes données sont synchronisées automatiquement.'}</P>
        <Button kind="secondary" small title="Synchroniser maintenant" onPress={sync} disabled={syncing} />
      </Card>
      <Button
        kind="danger"
        title="Se déconnecter"
        onPress={() =>
          Alert.alert('Se déconnecter ?', 'Les modifications non synchronisées sur cet appareil seront perdues.', [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Se déconnecter', style: 'destructive', onPress: async () => { await logout(); router.replace('/login'); } },
          ])
        }
      />
      <P muted style={{ textAlign: 'center', marginTop: 12, color: C.muted, fontSize: 12 }}>
        Les contenus de l’app sont des repères généraux : le règlement de ton établissement fait toujours foi.
      </P>
    </ScrollView>
  );
}
