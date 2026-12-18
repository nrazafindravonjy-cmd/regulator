import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Button, Card, Chip, Field, H1, H2, P, isValidDate, today } from '../components/ui';
import { COUNTRY_PACKS } from '../content';
import { useStore } from '../lib/store';
import { Country } from '../lib/types';

export default function Onboarding() {
  const { startJourney } = useStore();
  const [country, setCountry] = useState<Country>('FR');
  const [startDate, setStartDate] = useState(today());
  const [discipline, setDiscipline] = useState('');
  const [institution, setInstitution] = useState('');
  const [doctoralSchool, setDoctoralSchool] = useState('');
  const [supervisor, setSupervisor] = useState('');

  const start = () => {
    startJourney({
      id: 'profile', country, startDate, discipline, institution, doctoralSchool, supervisor, thesisTitle: '', generalRegulation: '',
    });
    router.replace('/parcours');
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <H1>Construisons ton parcours</H1>
      <P muted>L’app génère toutes les étapes du doctorat adaptées à ton pays. Tu pourras ensuite tout modifier et ajouter les règles de ton établissement.</P>
      <H2>Pays du doctorat</H2>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {(Object.keys(COUNTRY_PACKS) as Country[]).map((c) => (
          <Chip key={c} label={COUNTRY_PACKS[c].label} active={country === c} onPress={() => setCountry(c)} />
        ))}
      </View>
      <Card><P>{COUNTRY_PACKS[country].intro}</P></Card>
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
