import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { Alert, Pressable, View } from 'react-native';
import { Text } from '../../components/Text';
import { Avatar, AVATAR_PRESETS } from '../../components/Avatar';
import { Icon } from '../../components/Icon';
import { JourneyPicker } from '../../components/JourneyPicker';
import { Button, C, Card, Field, Label, Pill, RoundButton, Row, Screen, StatRow, daysBetween, isValidDate, shortDate, today } from '../../components/ui';
import { describeJourney } from '../../content';
import { DateField } from '../../components/forms';
import { useStore } from '../../lib/store';
import { Profile } from '../../lib/types';

export default function ProfilScreen() {
  const store = useStore();
  const { profile, steps, applications, saveProfile, updateJourney } = store;
  const [p, setP] = useState<Profile | null>(profile);
  const [editJourney, setEditJourney] = useState(false);
  const [editThesis, setEditThesis] = useState(false);
  const [picking, setPicking] = useState(false);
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
  const setAvatar = (avatar: string) => { saveProfile({ ...profile, avatar }); setPicking(false); };
  const pickPhoto = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1 });
    if (res.canceled || !res.assets[0]) return;
    try {
      // Une petite image (256 px) reste légère à synchroniser.
      const out = await manipulateAsync(res.assets[0].uri, [{ resize: { width: 256, height: 256 } }], { compress: 0.7, format: SaveFormat.JPEG, base64: true });
      if (out.base64) setAvatar(`data:image/jpeg;base64,${out.base64}`);
    } catch (e) { Alert.alert('Photo impossible', e instanceof Error ? e.message : String(e)); }
  };
  const days = Math.max(0, daysBetween(profile.startDate, today()));
  const doneTasks = steps.flatMap((s) => s.tasks).filter((t) => t.done).length;

  return (
    <Screen title="Profil" subtitle={`Ta thèse a commencé le ${shortDate(profile.startDate)}.`} right={<RoundButton icon="gear" label="Réglages" onPress={() => router.push('/reglages')} />}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Pressable accessibilityRole="button" accessibilityLabel="Changer ma photo de profil" onPress={() => setPicking(!picking)}>
          <Avatar name={profile.name} avatar={profile.avatar} />
          <View style={{ position: 'absolute', right: -2, bottom: -2, width: 26, height: 26, borderRadius: 13, backgroundColor: C.card2, borderWidth: 2, borderColor: C.card, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="camera" size={14} color={C.text} />
          </View>
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: 22, fontWeight: '600', color: C.text, letterSpacing: -0.5 }} numberOfLines={1}>{profile.name || 'Ajoute ton nom'}</Text>
          <Text style={{ fontSize: 14, color: C.muted, marginVertical: 4 }} numberOfLines={1}>{[profile.discipline, profile.institution].filter(Boolean).join(' · ') || 'Discipline · établissement'}</Text>
          <Pill label={describeJourney(profile)} />
        </View>
      </Card>

      {picking ? (
        <Card>
          <Label action="Fermer" onAction={() => setPicking(false)}>Photo de profil</Label>
          <Button small title="Choisir une photo" onPress={pickPhoto} />
          <Text style={{ fontSize: 14, color: C.muted, marginTop: 16, marginBottom: 10 }}>Tu peux aussi choisir une couleur.</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {AVATAR_PRESETS.map((_, i) => (
              <Pressable key={i} accessibilityRole="button" accessibilityLabel={`Avatar couleur ${i + 1}`} onPress={() => setAvatar(`preset:${i}`)}
                style={{ borderRadius: 28, borderWidth: 2, borderColor: profile.avatar === `preset:${i}` || (!profile.avatar && i === 0) ? C.text : 'transparent', padding: 2 }}>
                <Avatar name={profile.name} avatar={`preset:${i}`} size={48} />
              </Pressable>
            ))}
          </View>
        </Card>
      ) : null}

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

      <Text style={{ textAlign: 'center', marginTop: 12, fontSize: 12, color: C.muted }}>
        Les contenus de l’app sont des repères généraux : le règlement de ton établissement fait toujours foi.
      </Text>
    </Screen>
  );
}
