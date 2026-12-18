import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView } from 'react-native';
import { JourneyPicker } from '../components/JourneyPicker';
import { Button, Field, H1, H2, P, isValidDate, today } from '../components/ui';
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
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <H1>Construisons ton parcours</H1>
      <P muted>L’app génère toutes les étapes du doctorat adaptées à ton pays. Tu pourras ensuite tout modifier et ajouter les règles de ton établissement.</P>
      <JourneyPicker country={country} mode={mode} partner={partner} onChange={(v) => { setCountry(v.country); setMode(v.mode); setPartner(v.partner); }} />
      <H2>Informations</H2>
      <Field label="Date de début (prévue ou réelle)" value={startDate} onChangeText={setStartDate} placeholder="AAAA-MM-JJ" hint="Format AAAA-MM-JJ" />
      <Field label="Discipline" value={discipline} onChangeText={setDiscipline} placeholder="ex. Sociologie, Biologie…" />
      <Field label="Université ou établissement" value={institution} onChangeText={setInstitution} />
      <Field label="École doctorale ou programme" value={doctoralSchool} onChangeText={setDoctoralSchool} />
      <Field label="Directeur ou directrice de thèse" value={supervisor} onChangeText={setSupervisor} />
      <Button title="Générer mon parcours" onPress={start} disabled={!isValidDate(startDate)} />
    </ScrollView>
  );
}
