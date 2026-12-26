import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, Share } from 'react-native';
import { Button, C, Card, Chip, Field, Label, P, Row, Screen, today } from '../components/ui';
import { useLang } from '../lib/i18n';
import { View } from 'react-native';
import * as api from '../lib/api';
import { exportAll, exportYear } from '../lib/export';
import { exportCalendar } from '../lib/ics';
import { shareTextFile } from '../lib/shareFile';
import { ensurePermission } from '../lib/notifications';
import { useStore } from '../lib/store';

type Pending = null | 'password' | 'recovery' | 'delete';

export default function Reglages() {
  const { profile, steps, journal, applications, applySuggestedDates, sync, syncing, lastSyncError, logout, wipeLocal, deadlines, loggedIn } = useStore();
  const [pending, setPending] = useState<Pending>(null);
  const [pwd, setPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [busy, setBusy] = useState(false);
  const { lang, setLang } = useLang();
  if (!profile) return null;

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
    <Screen back title="Réglages" subtitle="Rappels, exports, partage et compte.">
      <Card>
        <Label>Langue</Label>
        <View style={{ flexDirection: 'row' }}>
          <Chip label="Français" active={lang === 'fr'} onPress={() => setLang('fr')} />
          <Chip label="English" active={lang === 'en'} onPress={() => setLang('en')} />
        </View>
      </Card>
      <Card>
        <Label>Échéances</Label>
        <P muted style={{ marginBottom: 14 }}>L’app propose une date pour chaque étape. Tu peux appliquer toutes ces dates d’un coup, puis les ajuster une par une.</P>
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
        <P muted style={{ marginBottom: 14 }}>L’app crée un fichier texte. Tu peux l’ouvrir dans un traitement de texte ou le joindre à un e-mail.</P>
        <Button kind="secondary" small title="Bilan des 12 derniers mois" onPress={() => shareTextFile(`bilan-annuel-${today()}.md`, exportYear(profile, steps, journal), 'text/markdown', 'net.daringfireball.markdown').then((m) => m && Alert.alert('Export', m))} />
        <Button kind="secondary" small title="Tout mon parcours" onPress={() => shareTextFile(`parcours-these-${today()}.md`, exportAll(profile, steps, journal, applications), 'text/markdown', 'net.daringfireball.markdown').then((m) => m && Alert.alert('Export', m))} />
      </Card>

      <Card>
        <Label>Partager avec mon encadrement</Label>
        <P muted style={{ marginBottom: 14 }}>Le lien montre ton avancement, tes chapitres et tes publications. Il ne montre jamais ton journal, tes notes, ton budget, tes contacts ni ton humeur.</P>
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
        <P muted style={{ marginBottom: 14 }}>Ce fichier ajoute tes échéances à Google Agenda, Apple Calendrier ou Outlook. Chaque échéance a un rappel la veille.</P>
        <Button kind="secondary" small title="Exporter vers mon agenda" onPress={() => exportCalendar(deadlines).then((m) => m && Alert.alert('Agenda', m))} />
      </Card>

      <Card>
        <Label>Synchronisation</Label>
        <P muted style={{ marginBottom: 14 }}>{syncing ? 'Synchronisation en cours…' : lastSyncError ? `Dernière erreur : ${lastSyncError}` : 'L’app synchronise tes données automatiquement.'}</P>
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
            {pending === 'delete' ? <P style={{ color: C.danger, marginBottom: 14 }}>Ton compte et toutes tes données seront supprimés définitivement, sur le serveur et sur cet appareil.</P> : null}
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
    </Screen>
  );
}
