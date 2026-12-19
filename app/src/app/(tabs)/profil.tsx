import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { Alert, Linking, Share, View } from 'react-native';
import { Text } from '../../components/Text';
import { JourneyPicker } from '../../components/JourneyPicker';
import { Button, C, Card, Field, Label, P, Pill, Row, Screen, StatRow, daysBetween, isValidDate, shortDate, today } from '../../components/ui';
import { describeJourney } from '../../content';
import * as api from '../../lib/api';
import { exportAll, exportYear } from '../../lib/export';
import { DateField } from '../../components/forms';
import { exportCalendar } from '../../lib/ics';
import { shareTextFile } from '../../lib/shareFile';
import { ensurePermission } from '../../lib/notifications';
import { useStore } from '../../lib/store';
import { Profile } from '../../lib/types';

type Pending = null | 'password' | 'recovery' | 'delete';

export default function ProfilScreen() {
  const store = useStore();
  const { profile, steps, journal, applications, saveProfile, updateJourney, applySuggestedDates, sync, syncing, lastSyncError, logout, wipeLocal, deadlines, loggedIn } = store;
  const [p, setP] = useState<Profile | null>(profile);
  const [editJourney, setEditJourney] = useState(false);
  const [editThesis, setEditThesis] = useState(false);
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
    setEditThesis(false);
  };
  const initials = (profile.name || 'Moi').split(/\s+/).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const days = Math.max(0, daysBetween(profile.startDate, today()));
  const doneTasks = steps.flatMap((s) => s.tasks).filter((t) => t.done).length;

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
    <Screen title="Profil" subtitle={`${profile.name || 'Doctorant·e'} · thèse débutée le ${shortDate(profile.startDate)}`}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <LinearGradient colors={[C.primary, '#9C8CFF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: C.onPrimary, fontSize: 24, fontWeight: '600' }}>{initials}</Text>
        </LinearGradient>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 22, fontWeight: '600', color: C.text, letterSpacing: -0.5 }} numberOfLines={1}>{profile.name || 'Ajoute ton nom'}</Text>
          <Text style={{ fontSize: 14, color: C.muted, marginVertical: 4 }} numberOfLines={1}>{[profile.discipline, profile.institution].filter(Boolean).join(' · ') || 'Discipline · établissement'}</Text>
          <Pill label={describeJourney(profile)} />
        </View>
      </Card>

      <StatRow items={[
        { value: days, label: 'jours de thèse' },
        { value: doneTasks, label: 'tâches faites' },
        { value: applications.length, label: 'dossiers' },
      ]} />

      <Card>
        <Label action={editThesis ? 'Annuler' : 'Modifier'} onAction={() => { setP(profile); setEditThesis(!editThesis); }}>Ma thèse</Label>
        {editThesis ? (
          <>
            <Field label="Mon nom" value={p.name ?? ''} onChangeText={set('name')} />
            <Field label="Titre provisoire" value={p.thesisTitle} onChangeText={set('thesisTitle')} multiline />
            <Field label="Discipline" value={p.discipline} onChangeText={set('discipline')} />
            <Field label="Établissement" value={p.institution} onChangeText={set('institution')} />
            <Field label="École doctorale ou programme" value={p.doctoralSchool} onChangeText={set('doctoralSchool')} />
            <Field label="Direction de thèse" value={p.supervisor} onChangeText={set('supervisor')} />
            <DateField required label="Date de début" value={p.startDate} onChange={(v) => v && setP({ ...p, startDate: v })} hint="Sert à calculer les échéances suggérées." />
            <Field
              label="Règlement de mon établissement"
              value={p.generalRegulation}
              onChangeText={set('generalRegulation')}
              multiline
              placeholder="Durée, formations exigées, publications requises, calendrier des réinscriptions, contacts de l’ED…"
              hint="Règles générales. Les règles propres à une étape se notent dans l’étape."
            />
            <Button title="Enregistrer" onPress={save} disabled={!dirty || !isValidDate(p.startDate)} />
          </>
        ) : (
          <>
            <Row label="Titre" value={profile.thesisTitle || '—'} />
            <Row label="École doctorale" value={profile.doctoralSchool || '—'} />
            <Row label="Direction" value={profile.supervisor || '—'} />
            <Row label="Début" value={shortDate(profile.startDate)} />
            <Row label="Règlement" value={profile.generalRegulation ? 'Noté' : '—'} last />
          </>
        )}
      </Card>

      <Card>
        <Label action={editJourney ? 'Annuler' : 'Changer'} onAction={() => { setP(profile); setEditJourney(!editJourney); }}>Parcours</Label>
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
        ) : (
          <Row label="Type" value={describeJourney(profile)} last />
        )}
      </Card>

      <Card>
        <Label>Échéances</Label>
        <P muted>Chaque étape a une échéance indicative calculée à partir de ta date de début et de la durée habituelle du doctorat. Tu peux les reporter toutes d’un coup comme échéances réelles, puis les ajuster une par une.</P>
        <Button kind="secondary" small title="Activer les rappels" onPress={async () => {
          const ok = await ensurePermission(true);
          Alert.alert('Rappels', ok ? 'Les rappels sont activés sur cet appareil.' : 'Les notifications sont refusées. Autorise-les pour My PhD Journey dans les réglages du téléphone.');
        }} />
        <Button kind="secondary" small title="Appliquer les échéances suggérées" onPress={() => {
          const n = applySuggestedDates();
          Alert.alert('Échéances appliquées', `${n} étape(s) ont reçu une échéance. Les étapes déjà datées, terminées, ou dont la date suggérée est passée n’ont pas été modifiées.`);
        }} />
      </Card>

      <Card>
        <Label>Exporter</Label>
        <P muted>Fichier texte (Markdown) à ouvrir dans un traitement de texte, à joindre à un e-mail ou à un rapport annuel.</P>
        <Button kind="secondary" small title="Bilan des 12 derniers mois" onPress={() => shareTextFile(`bilan-annuel-${today()}.md`, exportYear(profile, steps, journal), 'text/markdown', 'net.daringfireball.markdown').then((m) => m && Alert.alert('Export', m))} />
        <Button kind="secondary" small title="Tout mon parcours" onPress={() => shareTextFile(`parcours-these-${today()}.md`, exportAll(profile, steps, journal, applications), 'text/markdown', 'net.daringfireball.markdown').then((m) => m && Alert.alert('Export', m))} />
      </Card>

      <Card>
        <Label>Partager avec mon encadrement</Label>
        <P muted>Un lien en lecture seule montre ton avancement, tes chapitres et tes publications. Ton journal, tes notes, ton budget, tes contacts et ton humeur ne sont jamais partagés. Synchronise d’abord pour que la page soit à jour.</P>
        <Button kind="secondary" small title="Créer et envoyer un lien" disabled={!loggedIn} onPress={async () => {
          try {
            await sync();
            const url = await api.createShareLink();
            Share.share({ message: `Voici l’avancement de ma thèse, en lecture seule : ${url}` });
          } catch (e) { Alert.alert('Partage impossible', e instanceof Error ? e.message : String(e)); }
        }} />
        <Button kind="secondary" small title="Désactiver le lien" disabled={!loggedIn} onPress={async () => {
          try { await api.revokeShareLink(); Alert.alert('Lien désactivé', 'Le lien ne fonctionne plus. Tu pourras en créer un nouveau.'); }
          catch (e) { Alert.alert('Erreur', e instanceof Error ? e.message : String(e)); }
        }} />
      </Card>

      <Card>
        <Label>Agenda</Label>
        <P muted>Ajoute toutes tes échéances à venir dans Google Agenda, Apple Calendrier ou Outlook, avec un rappel la veille.</P>
        <Button kind="secondary" small title="Exporter vers mon agenda" onPress={() => exportCalendar(deadlines).then((m) => m && Alert.alert('Agenda', m))} />
      </Card>

      <Card>
        <Label>Synchronisation</Label>
        <P muted>{syncing ? 'Synchronisation en cours…' : lastSyncError ? `Dernière erreur : ${lastSyncError}` : 'Tes données sont synchronisées automatiquement.'}</P>
        {loggedIn
          ? <Button kind="secondary" small title="Synchroniser maintenant" onPress={sync} disabled={syncing} />
          : <Button small title="Me reconnecter" onPress={() => router.push('/login')} />}
      </Card>

      <Card>
        <Label>Compte</Label>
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
            <Row label="Changer mon mot de passe" onPress={() => setPending('password')} />
            <Row label="Nouveau code de récupération" onPress={() => setPending('recovery')} />
            <Row label="Politique de confidentialité" onPress={async () => Linking.openURL(await api.privacyUrl())} last />
            <Button kind="danger" small title="Supprimer mon compte" onPress={() => setPending('delete')} />
          </>
        )}
      </Card>
      <Button
        kind="danger"
        title="Se déconnecter"
        onPress={() =>
          // On envoie d’abord ce qui reste : se déconnecter ne doit rien perdre quand le réseau est là.
          sync().then((ok) => {
            const out = async () => { await logout(); router.replace('/login'); };
            if (ok) return Alert.alert('Se déconnecter ?', 'Tout est synchronisé : tu retrouveras tes données en te reconnectant.', [
              { text: 'Annuler', style: 'cancel' }, { text: 'Se déconnecter', onPress: out },
            ]);
            Alert.alert('Synchronisation impossible', 'Des modifications de cet appareil n’ont pas pu être envoyées. Te déconnecter maintenant les effacera.', [
              { text: 'Rester connecté', style: 'cancel' }, { text: 'Se déconnecter quand même', style: 'destructive', onPress: out },
            ]);
          })
        }
      />
      <P muted style={{ textAlign: 'center', marginTop: 12, fontSize: 12 }}>
        Les contenus de l’app sont des repères généraux : le règlement de ton établissement fait toujours foi.
      </P>
    </Screen>
  );
}
