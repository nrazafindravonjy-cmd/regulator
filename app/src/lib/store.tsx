import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState } from 'react-native';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CONTENT_VERSION, buildJourney, extendJourney } from '../content';
import * as api from './api';
import { newId } from './id';
import { cancelReminders, rescheduleReminders } from './notifications';
import { dayKey } from './ritual';
import { clearVault } from './vault';
import { collectDeadlines, Deadline } from './deadlines';
import { Application, Contact, JournalEntry, Meeting, Profile, Publication, RecordKind, Step, SyncRecord } from './types';

const STATE_KEY = 'local_state_v1';
const ACTIVITY_KEY = 'activity_v1';
export type ItemKind = 'meeting' | 'chapter' | 'publication' | 'contact' | 'expense' | 'mood';

type LocalState = {
  records: Record<string, SyncRecord>;
  dirty: string[];
  cursor: number;
};

const EMPTY: LocalState = { records: {}, dirty: [], cursor: 0 };

type Store = {
  ready: boolean;
  loggedIn: boolean;
  profile: Profile | null;
  steps: Step[];
  journal: JournalEntry[];
  applications: Application[];
  syncing: boolean;
  lastSyncError: string | null;
  /** Renvoie le code de récupération si un compte vient d’être créé. */
  login: (mode: 'login' | 'register', email: string, password: string) => Promise<string | null>;
  reset: (email: string, code: string, newPassword: string) => Promise<string>;
  logout: () => Promise<void>;
  /** Renvoie false si un parcours existe déjà (récupéré d’un autre appareil) : rien n’est écrasé. */
  startJourney: (profile: Profile) => boolean;
  saveProfile: (profile: Profile) => void;
  /** Enregistre le profil et ajoute les étapes liées à un changement de pays, cotutelle ou transfert. */
  updateJourney: (profile: Profile) => number;
  /** Reporte l’échéance suggérée sur les étapes qui n’ont pas encore d’échéance. */
  applySuggestedDates: () => number;
  /** Remet l’app à zéro sur cet appareil (après suppression du compte). */
  wipeLocal: () => Promise<void>;
  activity: string[];
  deadlines: Deadline[];
  focusLog: Record<string, number>;
  focusMinutes: number;
  addFocus: (minutes: number) => void;
  /** Collections génériques synchronisées (réunions, chapitres, publications…). */
  list: <T>(kind: ItemKind) => T[];
  saveItem: <T extends { id: string }>(kind: ItemKind, item: T) => void;
  deleteItem: (kind: ItemKind, id: string) => void;
  saveStep: (step: Step) => void;
  addStep: (phase: Step['phase']) => Step;
  deleteStep: (id: string) => void;
  saveJournal: (entry: JournalEntry) => void;
  deleteJournal: (id: string) => void;
  saveApplication: (a: Application) => void;
  deleteApplication: (id: string) => void;
  sync: () => Promise<boolean>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LocalState>(EMPTY);
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [activity, setActivity] = useState<string[]>([]);
  const [focusLog, setFocusLog] = useState<Record<string, number>>({});
  const stateRef = useRef(state);
  // stateRef est la source de vérité immédiate ; React n’en garde qu’une copie pour l’affichage.
  const commit = useCallback((next: LocalState | ((s: LocalState) => LocalState)) => {
    const value = typeof next === 'function' ? next(stateRef.current) : next;
    stateRef.current = value;
    setState(value);
  }, []);

  useEffect(() => {
    (async () => {
      // Une sauvegarde illisible ne doit jamais bloquer l’app : on repart alors du serveur.
      try {
        const raw = await AsyncStorage.getItem(STATE_KEY);
        const parsed = raw ? (JSON.parse(raw) as LocalState) : null;
        if (parsed && parsed.records && Array.isArray(parsed.dirty)) commit({ ...EMPTY, ...parsed });
      } catch {}
      try {
        const act = await AsyncStorage.getItem(ACTIVITY_KEY);
        if (act) { const a = JSON.parse(act); setActivity(Array.isArray(a.days) ? a.days : []); setFocusLog(a.log ?? (a.focus ? { [dayKey()]: a.focus } : {})); }
      } catch {}
      setLoggedIn(!!(await api.getToken().catch(() => null)));
      setReady(true);
    })();
  }, []);

  // Écriture différée : une seule sérialisation après une rafale de modifications (saisie au clavier).
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => AsyncStorage.setItem(STATE_KEY, JSON.stringify(stateRef.current)), 400);
    return () => clearTimeout(t);
  }, [state, ready]);

  // Jours actifs et temps de focus : gardés sur l’appareil pour le rituel quotidien.
  useEffect(() => {
    if (ready) AsyncStorage.setItem(ACTIVITY_KEY, JSON.stringify({ days: activity, log: focusLog }));
  }, [activity, focusLog, ready]);
  // Sauvegarde immédiate quand l’app passe en arrière-plan (l’écriture différée pourrait être perdue).
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st !== 'active' && ready) AsyncStorage.setItem(STATE_KEY, JSON.stringify(stateRef.current));
    });
    return () => sub.remove();
  }, [ready]);

  const markActive = useCallback(() => {
    const d = dayKey();
    setActivity((a) => (a.includes(d) ? a : [...a, d].slice(-400)));
  }, []);

  const write = useCallback((items: { id: string; kind: RecordKind; data: unknown; deleted?: boolean }[]) => {
    commit((s) => {
      const records = { ...s.records };
      const dirty = new Set(s.dirty);
      const now = Date.now();
      for (const it of items) {
        // Toujours plus récent que la version modifiée, même si l’horloge du téléphone retarde :
        // sinon le serveur (« le plus récent gagne ») écarterait la modification.
        const updatedAt = Math.max(now, (records[it.id]?.updatedAt ?? 0) + 1);
        records[it.id] = { id: it.id, kind: it.kind, data: it.data, deleted: !!it.deleted, updatedAt };
        dirty.add(it.id);
      }
      return { ...s, records, dirty: [...dirty] };
    });
  }, []);

  const syncing$ = useRef<Promise<boolean> | null>(null);
  const sync = useCallback(async () => {
    // Une seule synchronisation à la fois ; un appel pendant qu’elle tourne attend la même.
    if (syncing$.current) return syncing$.current;
    syncing$.current = runSync().finally(() => { syncing$.current = null; });
    return syncing$.current;
  }, []);
  /** Renvoie true seulement si l’envoi et la réception ont réussi. */
  const runSync = async (): Promise<boolean> => {
    if (!(await api.getToken())) return false;
    setSyncing(true);
    setLastSyncError(null);
    try {
      const s = stateRef.current;
      const toPush = s.dirty.map((id) => s.records[id]).filter(Boolean);
      if (toPush.length) await api.push(toPush);
      const { records, cursor } = await api.pull(s.cursor);
      commit((cur) => {
        const merged = { ...cur.records };
        for (const r of records) {
          const local = merged[r.id];
          if (!local || r.updatedAt >= local.updatedAt) merged[r.id] = r;
        }
        // On ne retire du lot « à envoyer » que ce qui n’a pas changé pendant la synchro.
        const pushed = new Map(toPush.map((r) => [r.id, r.updatedAt]));
        const dirty = cur.dirty.filter((id) => pushed.get(id) !== cur.records[id]?.updatedAt);
        const next = { records: merged, dirty, cursor };
        return next;
      });
    } catch (e) {
      if (e instanceof api.ApiError && e.status === 401) {
        // Session expirée ou révoquée : on garde les données locales et on demande de se reconnecter.
        await api.clearToken();
        setLoggedIn(false);
        setLastSyncError('Session expirée : reconnecte-toi pour reprendre la synchronisation. Rien n’est perdu.');
        return false;
      } else {
        setLastSyncError(e instanceof Error ? e.message : String(e));
        // Nouvelle tentative automatique : 30 s, 1 min, 2 min… jusqu’à 10 min.
        failures.current += 1;
        clearTimeout(retry.current);
        retry.current = setTimeout(() => sync(), Math.min(600000, 30000 * 2 ** (failures.current - 1)));
        return false;
      }
    } finally {
      setSyncing(false);
    }
    failures.current = 0;
    return true;
  };
  const failures = useRef(0);
  const retry = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Récupère aussi les nouveautés des autres appareils : au lancement, au retour au premier plan et toutes les 5 minutes.
  useEffect(() => {
    if (!ready || !loggedIn) return;
    sync();
    const every = setInterval(() => { if (AppState.currentState === 'active') sync(); }, 5 * 60000);
    const sub = AppState.addEventListener('change', (st) => { if (st === 'active') sync(); });
    return () => { clearInterval(every); sub.remove(); clearTimeout(retry.current); };
  }, [ready, loggedIn]);

  // Synchronisation automatique 3 s après chaque modification.
  useEffect(() => {
    if (!ready || !loggedIn || state.dirty.length === 0) return;
    const t = setTimeout(sync, 3000);
    return () => clearTimeout(t);
  }, [state.dirty, ready, loggedIn, sync]);

  // Un seul parcours de tous les enregistrements, regroupés par type, recalculé seulement quand ils changent.
  const byKind = useMemo(() => {
    const out: Partial<Record<RecordKind, unknown[]>> = {};
    for (const r of Object.values(state.records)) if (!r.deleted && r.data) (out[r.kind] ??= []).push(r.data);
    return out;
  }, [state.records]);
  const profile = ((byKind.profile?.[0]) as Profile | undefined) ?? null;
  const steps = useMemo(() => ((byKind.step ?? []) as Step[]).slice().sort((a, b) => a.order - b.order), [byKind]);
  const journal = useMemo(() => ((byKind.journal ?? []) as JournalEntry[]).slice().sort((a, b) => b.date.localeCompare(a.date)), [byKind]);
  const lists = byKind as Partial<Record<ItemKind, unknown[]>>;
  const applications = useMemo(
    () => ((byKind.application ?? []) as Application[]).slice().sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999')),
    [byKind],
  );

  // Rappels locaux reprogrammés quand une échéance change.
  const deadlines = useMemo(() => collectDeadlines({
    steps, applications, profile,
    meetings: (lists.meeting ?? []) as Meeting[], publications: (lists.publication ?? []) as Publication[], contacts: (lists.contact ?? []) as Contact[],
  }), [steps, applications, byKind, profile]);
  const dueSignature = deadlines.map((d) => `${d.date}${d.title}${d.remind.join()}`).join('|');
  useEffect(() => {
    if (!ready || !profile) return; // déconnecté ou sans parcours : aucun rappel, pas même le bilan
    const t = setTimeout(() => rescheduleReminders(deadlines).catch(() => {}), 1500);
    return () => clearTimeout(t);
  }, [dueSignature, ready, !!profile]);

  // Nouveau contenu livré avec une mise à jour de l’app : on complète le parcours existant.
  useEffect(() => {
    if (ready && profile && (profile.contentVersion ?? 1) < CONTENT_VERSION) store.updateJourney(profile);
  }, [ready, profile?.contentVersion]);

  const store: Store = {
    ready,
    loggedIn,
    profile,
    steps,
    journal,
    applications,
    syncing,
    lastSyncError,
    login: async (mode, email, password) => {
      // Un autre compte sur cet appareil : on repart d’un état vide pour ne jamais mélanger deux comptes.
      // Ancien format (e-mail seul) : on le complète avec le serveur actuel pour ne pas tout effacer à la mise à jour.
      const previous = (await api.lastAccount()) ?? (await api.lastEmail().then(async (m) => (m ? api.accountId(m) : null)));
      const target = await api.accountId(email);
      const code = await api.authenticate(mode, email, password);
      if (previous && previous !== target) {
        await AsyncStorage.multiRemove([STATE_KEY, ACTIVITY_KEY, 'documents_v1']);
        clearVault(); cancelReminders();
        commit(EMPTY); setActivity([]); setFocusLog({});
      }
      setLoggedIn(true);
      const ok = await sync();
      // Compte existant sur un nouvel appareil : sans ses données, l’accueil proposerait un parcours neuf
      // qui écraserait celui du serveur. On bloque donc tant que la première récupération n’a pas réussi.
      if (!ok && mode === 'login' && !stateRef.current.records.profile) {
        throw new Error('Connexion réussie, mais impossible de récupérer tes données. Vérifie ta connexion et réessaie.');
      }
      return code;
    },
    reset: async (email, code, newPassword) => {
      // Ancien format (e-mail seul) : on le complète avec le serveur actuel pour ne pas tout effacer à la mise à jour.
      const previous = (await api.lastAccount()) ?? (await api.lastEmail().then(async (m) => (m ? api.accountId(m) : null)));
      const target = await api.accountId(email);
      const next = await api.resetPassword(email, code, newPassword);
      if (previous && previous !== target) {
        await AsyncStorage.multiRemove([STATE_KEY, ACTIVITY_KEY, 'documents_v1']);
        clearVault(); cancelReminders();
        commit(EMPTY); setActivity([]); setFocusLog({});
      }
      setLoggedIn(true);
      const ok = await sync();
      if (!ok && !stateRef.current.records.profile) {
        throw new Error('Mot de passe changé, mais impossible de récupérer tes données. Vérifie ta connexion puis connecte-toi.');
      }
      return next;
    },
    logout: async () => {
      await api.clearToken();
      await AsyncStorage.multiRemove([STATE_KEY, ACTIVITY_KEY, 'documents_v1']);
      clearVault();
      cancelReminders();
      commit(EMPTY);
      setActivity([]);
      setFocusLog({});
      setLoggedIn(false);
    },
    startJourney: (p) => {
      const existing = stateRef.current.records.profile;
      if (existing && !existing.deleted) return false;
      write([
        { id: 'profile', kind: 'profile', data: { ...p, contentVersion: CONTENT_VERSION } },
        ...buildJourney(p).map((s) => ({ id: s.id, kind: 'step' as const, data: s })),
      ]);
      return true;
    },
    saveProfile: (p) => write([{ id: 'profile', kind: 'profile', data: p }]),
    updateJourney: (p) => {
      const all = (Object.values(state.records).filter((r) => r.kind === 'step' && !r.deleted).map((r) => r.data) as Step[]);
      const changed = extendJourney(p, all);
      const added = changed.filter((c) => !all.some((s) => s.id === c.id)).length;
      write([{ id: 'profile', kind: 'profile', data: { ...p, contentVersion: CONTENT_VERSION } }, ...changed.map((s) => ({ id: s.id, kind: 'step' as const, data: s }))]);
      return added;
    },
    applySuggestedDates: () => {
      const now = dayKey();
      // Les dates suggérées déjà passées (étapes d’avant le début) ne sont pas reportées : elles apparaîtraient en retard.
      const todo = steps.filter((s) => !s.dueDate && s.suggestedDate && s.suggestedDate >= now && !s.hidden && s.status !== 'done');
      write(todo.map((s) => ({ id: s.id, kind: 'step' as const, data: { ...s, dueDate: s.suggestedDate } })));
      return todo.length;
    },
    wipeLocal: async () => {
      await api.clearToken();
      await AsyncStorage.multiRemove([STATE_KEY, ACTIVITY_KEY, 'documents_v1']);
      clearVault();
      cancelReminders();
      commit(EMPTY);
      setActivity([]);
      setFocusLog({});
      setLoggedIn(false);
    },
    activity,
    deadlines,
    focusLog,
    focusMinutes: Object.values(focusLog).reduce((a, b) => a + b, 0),
    addFocus: (min) => { const d = dayKey(); setFocusLog((l) => ({ ...l, [d]: (l[d] ?? 0) + min })); markActive(); },
    // Copie : les écrans peuvent trier la liste sans modifier celle des autres.
    list: <T,>(kind: ItemKind) => [...(lists[kind] ?? [])] as T[],
    saveItem: (kind, item) => { markActive(); write([{ id: item.id, kind, data: item }]); },
    deleteItem: (kind, id) => write([{ id, kind, data: null, deleted: true }]),
    saveStep: (s) => { markActive(); write([{ id: s.id, kind: 'step', data: s }]); },
    addStep: (phase) => {
      const inPhase = steps.filter((s) => s.phase === phase);
      const order = inPhase.length ? Math.max(...inPhase.map((s) => s.order)) + 0.5 : steps.length;
      const s: Step = {
        id: `step-${newId()}`, templateKey: null, phase, order, title: 'Nouvelle étape', summary: '', details: '', timing: '',
        tasks: [], deliverables: [], tips: [], pitfalls: [], resources: [], regulationNotes: '', personalNotes: '',
        status: 'todo', dueDate: null, hidden: false,
      };
      write([{ id: s.id, kind: 'step', data: s }]);
      return s;
    },
    deleteStep: (id) => write([{ id, kind: 'step', data: null, deleted: true }]),
    saveJournal: (e) => { markActive(); write([{ id: e.id, kind: 'journal', data: e }]); },
    deleteJournal: (id) => write([{ id, kind: 'journal', data: null, deleted: true }]),
    saveApplication: (a) => write([{ id: a.id, kind: 'application', data: a }]),
    deleteApplication: (id) => write([{ id, kind: 'application', data: null, deleted: true }]),
    sync,
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore hors du StoreProvider');
  return s;
}
