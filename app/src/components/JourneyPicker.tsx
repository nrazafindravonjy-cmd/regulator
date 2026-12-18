import { View } from 'react-native';
import { COUNTRY_PACKS, describeJourney } from '../content';
import { Country, MobilityMode } from '../lib/types';
import { C, Card, Chip, H2, P } from './ui';

const MODES: { id: MobilityMode; label: string; help: string }[] = [
  { id: 'simple', label: 'Un seul pays', help: 'Toute la thèse dans un seul établissement.' },
  { id: 'cotutelle', label: 'Cotutelle (deux pays en même temps)', help: 'Inscription dans deux établissements, deux directeurs, une seule soutenance et en général deux diplômes.' },
  { id: 'transfert', label: 'Transfert (d’un pays à l’autre)', help: 'Thèse commencée dans un pays et poursuivie dans un autre.' },
];

type Props = {
  country: Country;
  mode: MobilityMode;
  partner: Country | null;
  onChange: (v: { country: Country; mode: MobilityMode; partner: Country | null }) => void;
};

export function JourneyPicker({ country, mode, partner, onChange }: Props) {
  const countries = Object.keys(COUNTRY_PACKS) as Country[];
  const others = countries.filter((c) => c !== country);
  const setMode = (m: MobilityMode) => onChange({ country, mode: m, partner: m === 'simple' ? null : partner && partner !== country ? partner : others[0] });
  const setCountry = (c: Country) => onChange({ country: c, mode, partner: mode === 'simple' ? null : partner && partner !== c ? partner : countries.find((x) => x !== c)! });

  return (
    <View>
      <H2>Type de parcours</H2>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {MODES.map((m) => <Chip key={m.id} label={m.label} active={mode === m.id} onPress={() => setMode(m.id)} />)}
      </View>
      <P muted style={{ marginBottom: 8 }}>{MODES.find((m) => m.id === mode)!.help}</P>

      <H2>{mode === 'transfert' ? 'Pays de départ' : mode === 'cotutelle' ? 'Premier pays' : 'Pays du doctorat'}</H2>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {countries.map((c) => <Chip key={c} label={COUNTRY_PACKS[c].label} active={country === c} onPress={() => setCountry(c)} />)}
      </View>

      {mode !== 'simple' ? (
        <>
          <H2>{mode === 'transfert' ? 'Pays d’arrivée' : 'Second pays'}</H2>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            {others.map((c) => <Chip key={c} label={COUNTRY_PACKS[c].label} active={partner === c} onPress={() => onChange({ country, mode, partner: c })} />)}
          </View>
        </>
      ) : null}

      <Card style={{ backgroundColor: C.primarySoft, borderColor: C.primarySoft }}>
        <P style={{ fontWeight: '700', marginBottom: 6 }}>{describeJourney({ country, mode, partnerCountry: partner })}</P>
        <P>{COUNTRY_PACKS[country].intro}</P>
        {mode !== 'simple' && partner ? <P style={{ marginTop: 8 }}>{COUNTRY_PACKS[partner].intro}</P> : null}
      </Card>
    </View>
  );
}
