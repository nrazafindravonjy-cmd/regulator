import { router } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Linking, Pressable, View } from 'react-native';
import { Text } from '../../components/Text';
import { Button, C, Card, Chip, Label, P, Pill, Screen, StatRow, formatDate, today } from '../../components/ui';
import { COUNTRY_PACKS } from '../../content';
import { FUNDING_TYPES, FundingType } from '../../content/funding';
import { useFunding } from '../../lib/funding';
import { newApplication } from '../../lib/applications';
import { useStore } from '../../lib/store';
import { APPLICATION_STATUS, Country } from '../../lib/types';

function Directory() {
  const { profile, applications, saveApplication } = useStore();
  const pending = useRef(new Set<string>());
  const { items: FUNDING, updatedAt } = useFunding();
  const mine = [profile?.country, profile?.mode !== 'simple' ? profile?.partnerCountry : null].filter(Boolean) as Country[];
  const [country, setCountry] = useState<Country | 'tous'>('tous');
  const [type, setType] = useState<FundingType | 'tous'>('tous');
  const [malagasy, setMalagasy] = useState(false);
  const [cotutelle, setCotutelle] = useState(profile?.mode === 'cotutelle');
  const [onlyMine, setOnlyMine] = useState(mine.length > 0);
  const [showFilters, setShowFilters] = useState(false);
  const activeFilters = [country !== 'tous', type !== 'tous', malagasy, cotutelle, onlyMine].filter(Boolean).length;

  const list = useMemo(
    () =>
      FUNDING.filter((f) => {
        const where = f.studyIn === 'tous' ? null : f.studyIn;
        if (country !== 'tous' && where && !where.includes(country)) return false;
        if (onlyMine && country === 'tous' && where && !where.some((c) => mine.includes(c))) return false;
        if (type !== 'tous' && f.type !== type) return false;
        if (malagasy && !f.forMalagasy) return false;
        if (cotutelle && !f.forCotutelle) return false;
        return true;
      }),
    [FUNDING, country, type, malagasy, cotutelle, onlyMine, mine.join()],
  );

  return (
    <>
      <Card style={{ backgroundColor: C.primarySoft }}>
        <P>Programmes réels, sans montants ni dates précises car ils changent chaque année : vérifie toujours sur le site officiel. Ton école doctorale reste la première source d’information.{updatedAt ? ` Répertoire mis à jour le ${new Date(updatedAt).toLocaleDateString('fr-FR')}.` : ''}</P>
      </Card>
      <Card style={{ paddingVertical: showFilters ? 20 : 14 }}>
        <Label action={showFilters ? 'Fermer' : 'Modifier'} onAction={() => setShowFilters(!showFilters)}>{`Filtres${activeFilters ? ` · ${activeFilters}` : ''} · ${list.length} résultat${list.length > 1 ? 's' : ''}`}</Label>
        {showFilters ? (
          <>
      <Text style={{ fontSize: 13, color: C.muted, marginBottom: 8 }}>Pays de la thèse</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Chip label="Tous" active={country === 'tous'} onPress={() => setCountry('tous')} />
        {(Object.keys(COUNTRY_PACKS) as Country[]).map((c) => <Chip key={c} label={COUNTRY_PACKS[c].label} active={country === c} onPress={() => setCountry(c)} />)}
      </View>
      <Text style={{ fontSize: 13, color: C.muted, marginVertical: 8 }}>Type</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        <Chip label="Tous" active={type === 'tous'} onPress={() => setType('tous')} />
        {(Object.keys(FUNDING_TYPES) as FundingType[]).map((t) => <Chip key={t} label={FUNDING_TYPES[t]} active={type === t} onPress={() => setType(t)} />)}
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {mine.length ? <Chip label="Mes pays de parcours" active={onlyMine} onPress={() => setOnlyMine(!onlyMine)} /> : null}
        <Chip label="Ouvert aux Malgaches" active={malagasy} onPress={() => setMalagasy(!malagasy)} />
        <Chip label="Pour cotutelle" active={cotutelle} onPress={() => setCotutelle(!cotutelle)} />
      </View>
          </>
        ) : null}
      </Card>
      {list.map((f) => {
        const followed = applications.find((a) => a.fundingId === f.id);
        return (
          <Card key={f.id}>
            <Text style={{ fontSize: 12, color: C.muted, fontWeight: '600', letterSpacing: 1.2, textTransform: 'uppercase' }}>
              {FUNDING_TYPES[f.type]} · {f.studyIn === 'tous' ? 'Tous pays' : f.studyIn.map((c) => COUNTRY_PACKS[c].label).join(', ')}
            </Text>
            <Text style={{ fontSize: 18, fontWeight: '600', color: C.text, marginTop: 6, letterSpacing: -0.3 }}>{f.name}</Text>
            {followed ? <View style={{ marginTop: 6 }}><Pill label="Suivie" /></View> : null}
            <P muted>{f.organization}</P>
            <P style={{ marginTop: 6 }}>{f.description}</P>
            <P style={{ marginTop: 6 }}><Text style={{ fontWeight: '600' }}>Pour qui : </Text>{f.eligibility}</P>
            {f.period ? <P style={{ marginTop: 4 }}><Text style={{ fontWeight: '600' }}>Calendrier habituel : </Text>{f.period}</P> : null}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              {f.url ? <View style={{ flex: 1 }}><Button small kind="secondary" title="Site officiel" onPress={() => Linking.openURL(f.url)} /></View> : null}
              <View style={{ flex: 1 }}>
                <Button
                  small
                  title={followed ? 'Voir ma candidature' : 'Suivre'}
                  onPress={() => {
                    if (followed) return router.push(`/candidature/${followed.id}`);
                    if (pending.current.has(f.id)) return; // double appui : une seule candidature
                    pending.current.add(f.id);
                    setTimeout(() => pending.current.delete(f.id), 1500);
                    const a = newApplication(f);
                    saveApplication(a);
                    router.push(`/candidature/${a.id}`);
                  }}
                />
              </View>
            </View>
          </Card>
        );
      })}
    </>
  );
}

function MyApplications() {
  const { applications, saveApplication } = useStore();
  const t = today();
  const count = (st: string[]) => applications.filter((a) => st.includes(a.status)).length;
  return (
    <>
      <StatRow items={[
        { value: count(['a_preparer', 'en_cours']), label: 'en préparation' },
        { value: count(['soumise']), label: 'soumises' },
        { value: count(['acceptee']), label: 'acceptées' },
      ]} />
      <Button title="+ Ajouter une candidature libre" onPress={() => { const a = newApplication(); saveApplication(a); router.push(`/candidature/${a.id}`); }} />
      {applications.length === 0 ? <Card><P muted>Aucune candidature suivie. Ajoute des programmes depuis le répertoire ou une candidature libre (bourse trouvée ailleurs).</P></Card> : null}
      {applications.map((a) => {
        const done = a.checklist.filter((c) => c.done).length;
        const late = a.deadline && a.deadline < t && (a.status === 'a_preparer' || a.status === 'en_cours');
        return (
          <Pressable key={a.id} onPress={() => router.push(`/candidature/${a.id}`)}>
            <Card style={late ? { borderWidth: 1, borderColor: C.danger } : undefined}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <Text style={{ fontSize: 13, color: a.status === 'acceptee' ? C.success : a.status === 'refusee' ? C.danger : C.warn, fontWeight: '600' }}>{APPLICATION_STATUS[a.status]}</Text>
                {a.deadline ? <Text style={{ fontSize: 13, color: late ? C.danger : C.primary }}>Limite : {formatDate(a.deadline)}</Text> : null}
              </View>
              <Text style={{ fontSize: 16, fontWeight: '600', color: C.text, marginTop: 4 }}>{a.name || 'Sans nom'}</Text>
              <P muted>{a.organization}</P>
              <P muted style={{ marginTop: 4 }}>Pièces : {done}/{a.checklist.length}</P>
            </Card>
          </Pressable>
        );
      })}
    </>
  );
}

export default function Bourses() {
  const [tab, setTab] = useState<'repertoire' | 'mes'>('repertoire');
  const { applications } = useStore();
  return (
    <Screen title="Bourses" subtitle={`Répertoire et ${applications.length} candidature${applications.length > 1 ? 's' : ''} suivie${applications.length > 1 ? 's' : ''}`}>
      <View style={{ flexDirection: 'row', marginBottom: 8 }}>
        <Chip label="Répertoire" active={tab === 'repertoire'} onPress={() => setTab('repertoire')} />
        <Chip label="Mes candidatures" active={tab === 'mes'} onPress={() => setTab('mes')} />
      </View>
      {tab === 'repertoire' ? <Directory /> : <MyApplications />}
    </Screen>
  );
}
