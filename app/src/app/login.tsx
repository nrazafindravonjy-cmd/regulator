import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, Image } from 'react-native';
import { Button, Card, Field, P, C, Screen } from '../components/ui';
import { getApiUrl, loginHint, privacyUrl, setApiUrl } from '../lib/api';
import { useStore } from '../lib/store';

export default function Login() {
  const { login, reset } = useStore();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>('login');
  const [code, setCode] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [url, setUrl] = useState('');
  const [showServer, setShowServer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { getApiUrl().then(setUrl); }, []);
  // Après une réinstallation, l’e-mail revient de la sauvegarde ; le gestionnaire de mots de passe remplit le reste.
  useEffect(() => { loginHint().then((e) => { if (e) setEmail((cur) => cur || e); }); }, []);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await setApiUrl(url);
      const mail = email.trim().toLowerCase();
      const recovery = mode === 'reset' ? await reset(mail, code, password) : await login(mode, mail, password);
      if (recovery) router.replace({ pathname: '/recovery-code', params: { code: recovery } });
      else router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setBusy(false);
    }
  };

  return (
      <Screen title="My PhD Journey" subtitle="L’app te guide à chaque étape de ton doctorat.">
        <Image source={require('../../assets/icon.png')} accessibilityIgnoresInvertColors style={{ width: 72, height: 72, borderRadius: 18, marginBottom: 16, marginLeft: 4 }} accessibilityLabel="Logo My PhD Journey" />
        <Card>
          <Field label="Adresse e-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete={mode === 'register' ? 'email' : 'username'} textContentType="username" importantForAutofill="yes" />
          {mode === 'reset' ? (
            <Field label="Code de récupération" value={code} onChangeText={setCode} autoCapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX" hint="Le code affiché à la création du compte (ou le dernier généré)." />
          ) : null}
          <Field label={mode === 'reset' ? 'Nouveau mot de passe' : 'Mot de passe'} value={password} onChangeText={setPassword} secureTextEntry autoComplete={mode === 'login' ? 'current-password' : 'new-password'} textContentType={mode === 'login' ? 'password' : 'newPassword'} importantForAutofill="yes" hint={mode !== 'login' ? '8 caractères minimum.' : undefined} />
          {error ? <P style={{ color: C.danger, marginBottom: 8 }}>{error}</P> : null}
          <Button
            title={busy ? 'Patiente…' : mode === 'login' ? 'Se connecter' : mode === 'register' ? 'Créer mon compte' : 'Changer le mot de passe'}
            onPress={submit}
            disabled={busy || !email || password.length < 8 || (mode === 'reset' && code.length < 16)}
          />
          <Button kind="secondary" title={mode === 'login' ? 'Je n’ai pas encore de compte' : 'J’ai déjà un compte'} onPress={() => setMode(mode === 'login' ? 'register' : 'login')} />
          {mode === 'login' ? <Button kind="secondary" small title="Mot de passe oublié" onPress={() => setMode('reset')} /> : null}
        </Card>
        <Button kind="secondary" small title={showServer ? 'Masquer le serveur' : 'Adresse du serveur'} onPress={() => setShowServer(!showServer)} />
        <Button kind="secondary" small title="Politique de confidentialité" onPress={async () => Linking.openURL(await privacyUrl())} />
        {showServer ? <Field value={url} onChangeText={setUrl} autoCapitalize="none" hint="URL de ton Worker Cloudflare (ex. https://these-api.<compte>.workers.dev)." /> : null}
      </Screen>
  );
}
