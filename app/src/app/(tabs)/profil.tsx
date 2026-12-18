import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Linking, ScrollView, Share } from 'react-native';
import { JourneyPicker } from '../../components/JourneyPicker';
import { Button, C, Card, Field, H2, P, isValidDate } from '../../components/ui';
import { describeJourney } from '../../content';
import * as api from '../../lib/api';
import { exportAll, exportYear } from '../../lib/export';
import { useStore } from '../../lib/store';
import { Profile } from '../../lib/types';

type Pending = null | 'password' | 'recovery' | 'delete';

export default function ProfilScreen() {
  const store = useStore();
  const { profile, steps, journal, applications, saveProfile, updateJourney, applySuggestedDates, sync, syncing, lastSyncError, logout, wipeLocal } = store;
  const [p, setP] = useState<Profile | null>(profile);
  const [editJourney, setEditJourney] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  const [pwd, setPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => setP(profile), [profile]);
  if (!p || !profile) return null;
  const set = (k: keyof Profile) => (v: string) => setP({ ...p, [k]: v });
  const dirty = JSON.stringify(p) !== JSON.stringify(profile);

  const save = () => {
    // Une nouvelle date de début recalcule les échéances suggérées.
    if (p.startDate !== profile.startDate && isValidDate(p.startDate)) updateJourney(p);
    else saveProfile(p);
  };

  const runAccount = async () => {
    setBusy(true);
    try {
      if (pending === 'password') {
        await api.changePassword(pwd, newPwd);
        Alert.alert('Mot de passe modifié', 'Tes autres appareils devront se reconnecter.');
      } else if (pending === 'recovery') {
        const code = await api.regenerateRecovery(pwd);
        router.push({ pathname: '/recovery-code', params: { code } });
      } else if (pending === 'delete') {
        await api.deleteAccount(pwd);
        await wipeLocal();
        router.replace('/login');
      }
      setPending(null);
      setPwd('');
      setNewPwd('');
    } catch (e) {
      Alert.alert('Erreur', e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 48 }} keyboardShouldPersistTaps="handled">
      <Card>
        <P muted>Parcours</P>
        <P style={{ fontWeight: '700' }}>{describeJourney(profile)}</P>
        <Button kind="secondary" small title={editJourney ? 'Annuler' : 'Changer : cotutelle, transfert, pays'} onPress={() => { setP(profile); setEditJourney(!editJourney); }} />
      </Card>
      {editJourney ? (
        <>
          <JourneyPicker
            country={p.country}
            mode={p.mode ?? 'simple'}
            partner={p.partnerCountry ?? null}
            onChange={(v) => setP({ ...p, country: v.country, mode: v.mode, partnerCountry: v.partner })}
          />
          <Button
            title="Mettre à jour mon parcours"
            onPress={() => {
              const added = updateJourney(p);
              setEditJourney(false);
              Alert.alert('Parcours mis à jour', `${added} étape(s) ajoutée(s). Tes étapes existantes, notes et tâches sont conservées ; masque celles qui ne te concernent plus via « Modifier ».`);
            }}
          />
        </>
      ) : null}

      <H2>Ma thèse</H2>
      <Field label="Titre provisoire" value={p.thesisTitle} onChangeText={set('thesisTitle')} multiline />
      <Field label="Discipline" value={p.discipline} onChangeText={set('discipline')} />
      <Field label="Établissement" value={p.institution} onChangeText={set('institution')} />
      <Field label="École doctorale ou programme" value={p.doctoralSchool} onChangeText={set('doctoralSchool')} />
      <Field label="Direction de thèse" value={p.supervisor} onChangeText={set('supervisor')} />
      <Field label="Date de début" value={p.startDate} onChangeText={set('startDate')} placeholder="AAAA-MM-JJ" hint="Sert à calculer les échéances suggérées." />
      <H2>Règlement de mon établissement</H2>
      <Field
        value={p.generalRegulation}
        onChangeText={set('generalRegulation')}
        multiline
        placeholder="Durée, formations exigées, publications requises, calendrier des réinscriptions, contacts de l’ED…"
        hint="Règles générales. Les règles propres à une étape se notent dans l’étape elle-même."
      />
      <Button title="Enregistrer" onPress={save} disabled={!dirty || !isValidDate(p.startDate)} />

      <H2>Échéances</H2>
      <Card>
        <P muted>Chaque étape a une échéance indicative calculée à partir de ta date de début et de la durée habituelle du doctorat. Tu peux les reporter toutes d’un coup comme échéances réelles, puis les ajuster une par une.</P>
        <Button kind="secondary" small title="Appliquer les échéances suggérées" onPress={() => {
          const n = applySuggestedDates();
          Alert.alert('Échéances appliquées', `${n} étape(s) ont reçu une échéance. Les étapes qui avaient déjà une date n’ont pas été modifiées.`);
        }} />
      </Card>

      <H2>Exporter</H2>
      <Card>
        <P muted>Texte à copier dans un e-mail, un document ou un rapport annuel.</P>
        <Button kind="secondary" small title="Bilan des 12 derniers mois" onPress={() => Share.share({ message: exportYear(profile, steps, journal) })} />
        <Button kind="secondary" small title="Tout mon parcours" onPress={() => Share.share({ message: exportAll(profile, steps, journal, applications) })} />
      </Card>

      <H2>Synchronisation</H2>
      <Card>
        <P muted>{syncing ? 'Synchronisation en cours…' : lastSyncError ? `Dernière erreur : ${lastSyncError}` : 'Tes données sont synchronisées automatiquement.'}</P>
        <Button kind="secondary" small title="Synchroniser maintenant" onPress={sync} disabled={syncing} />
      </Card>

      <H2>Compte</H2>
      <Card>
        {pending ? (
          <>
            <Field label={pending === 'password' ? 'Mot de passe actuel' : 'Mot de passe'} value={pwd} onChangeText={setPwd} secureTextEntry />
            {pending === 'password' ? <Field label="Nouveau mot de passe" value={newPwd} onChangeText={setNewPwd} secureTextEntry hint="8 caractères minimum." /> : null}
            {pending === 'delete' ? <P style={{ color: C.danger, marginBottom: 8 }}>Ton compte et toutes tes données seront supprimés définitivement, sur le serveur et sur cet appareil.</P> : null}
            <Button
              kind={pending === 'delete' ? 'danger' : 'primary'}
              title={busy ? 'Patiente…' : pending === 'password' ? 'Changer le mot de passe' : pending === 'recovery' ? 'Générer le code' : 'Supprimer définitivement'}
              disabled={busy || !pwd || (pending === 'password' && newPwd.length < 8)}
              onPress={runAccount}
            />
            <Button kind="secondary" small title="Annuler" onPress={() => { setPending(null); setPwd(''); setNewPwd(''); }} />
          </>
        ) : (
          <>
            <Button kind="secondary" small title="Changer mon mot de passe" onPress={() => setPending('password')} />
            <Button kind="secondary" small title="Nouveau code de récupération" onPress={() => setPending('recovery')} />
            <Button kind="secondary" small title="Politique de confidentialité" onPress={async () => Linking.openURL(await api.privacyUrl())} />
            <Button kind="danger" small title="Supprimer mon compte" onPress={() => setPending('delete')} />
          </>
        )}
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
      <P muted style={{ textAlign: 'center', marginTop: 12, fontSize: 12 }}>
        Les contenus de l’app sont des repères généraux : le règlement de ton établissement fait toujours foi.
      </P>
    </ScrollView>
  );
}
