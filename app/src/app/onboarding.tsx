import { router } from 'expo-router';
import { useState } from 'react';
import { JourneyPicker } from '../components/JourneyPicker';
import { Button, Card, Field, Label, P, Screen, isValidDate, today } from '../components/ui';
import { DateField } from '../components/forms';
import { celebrate } from '../lib/feedback';
import { ensurePermission } from '../lib/notifications';
import { useStore } from '../lib/store';
import { Country, MobilityMode } from '../lib/types';

export default function Onboarding() {
  const { startJourney } = useStore();
  const [country, setCountry] = useState<Country>('MG');
  const [mode, setMode] = useState<MobilityMode>('simple');
  const [partner, setPartner] = useState<Country | null>(null);
  const [startDate, setStartDate] = useState(today());
  const [discipline, setDiscipline] = useState('');
  const [institution, setInstitution] = useState('');
  const [doctoralSchool, setDoctoralSchool] = useState('');
  const [supervisor, setSupervisor] = useState('');

  const start = () => {
    startJourney({
      id: 'profile', country, mode, partnerCountry: partner, startDate, discipline, institution, doctoralSchool, supervisor, thesisTitle: '', generalRegulation: '',
    });
    router.replace('/parcours');
    ensurePermission(true);
    setTimeout(() => celebrate({ title: 'Ton parcours est prêt', subtitle: 'Chaque étape t’attend, avec son mode d’emploi. Commence par la première.', big: true }), 600);
  };

  return (
    <Screen title="Bienvenue" subtitle="Construisons ton parcours de thèse">
      <P muted style={{ paddingHorizontal: 4, marginBottom: 12 }}>L’app génère toutes les étapes du doctorat adaptées à ton pays. Tu pourras ensuite tout modifier et ajouter les règles de ton établissement.</P>
      <JourneyPicker country={country} mode={mode} partner={partner} onChange={(v) => { setCountry(v.country); setMode(v.mode); setPartner(v.partner); }} />
      <Card>
      <Label>Informations</Label>
      <DateField required label="Date de début (prévue ou réelle)" value={startDate} onChange={(v) => setStartDate(v ?? '')} hint="Sert à proposer une échéance pour chaque étape." />
      <Field label="Discipline" value={discipline} onChangeText={setDiscipline} placeholder="ex. Sociologie, Biologie…" />
      <Field label="Université ou établissement" value={institution} onChangeText={setInstitution} />
      <Field label="École doctorale ou programme" value={doctoralSchool} onChangeText={setDoctoralSchool} />
      <Field label="Directeur ou directrice de thèse" value={supervisor} onChangeText={setSupervisor} />
      </Card>
      <Button title="Générer mon parcours" onPress={start} disabled={!isValidDate(startDate)} />
    </Screen>
  );
}
