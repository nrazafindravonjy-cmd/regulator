import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Button, Card, Field, H1, P, C } from '../components/ui';
import { getApiUrl, setApiUrl } from '../lib/api';
import { useStore } from '../lib/store';

export default function Login() {
  const { login } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [url, setUrl] = useState('');
  const [showServer, setShowServer] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { getApiUrl().then(setUrl); }, []);

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await setApiUrl(url);
      await login(mode, email.trim().toLowerCase(), password);
      router.replace('/');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Erreur inconnue');
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
        <H1>Thésard</H1>
        <P muted style={{ marginBottom: 20 }}>
          Ton compagnon de doctorat : chaque étape expliquée, tes échéances et ton journal, synchronisés sur tous tes appareils.
        </P>
        <Card>
          <Field label="Adresse e-mail" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" />
          <Field label="Mot de passe" value={password} onChangeText={setPassword} secureTextEntry hint={mode === 'register' ? '8 caractères minimum.' : undefined} />
          {error ? <P style={{ color: C.danger, marginBottom: 8 }}>{error}</P> : null}
          <Button title={busy ? 'Patiente…' : mode === 'login' ? 'Se connecter' : 'Créer mon compte'} onPress={submit} disabled={busy || !email || password.length < 8} />
          <Button kind="secondary" title={mode === 'login' ? 'Je n’ai pas encore de compte' : 'J’ai déjà un compte'} onPress={() => setMode(mode === 'login' ? 'register' : 'login')} />
        </Card>
        <Button kind="secondary" small title={showServer ? 'Masquer le serveur' : 'Adresse du serveur'} onPress={() => setShowServer(!showServer)} />
        {showServer ? <Field value={url} onChangeText={setUrl} autoCapitalize="none" hint="URL de ton Worker Cloudflare (ex. https://these-api.<compte>.workers.dev)." /> : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
