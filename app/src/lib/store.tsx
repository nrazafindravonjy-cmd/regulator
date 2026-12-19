import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { CONTENT_VERSION, buildJourney, extendJourney } from '../content';
import * as api from './api';
import { newId } from './id';
import { rescheduleReminders } from './notifications';
import { dayKey } from './ritual';
import { Application, JournalEntry, Profile, RecordKind, Step, SyncRecord } from './types';

const STATE_KEY = 'local_state_v1';
const ACTIVITY_KEY = 'activity_v1';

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
  startJourney: (profile: Profile) => void;
  saveProfile: (profile: Profile) => void;
  /** Enregistre le profil et ajoute les étapes liées à un changement de pays, cotutelle ou transfert. */
  updateJourney: (profile: Profile) => number;
  /** Reporte l’échéance suggérée sur les étapes qui n’ont pas encore d’échéance. */
  applySuggestedDates: () => number;
  /** Remet l’app à zéro sur cet appareil (après suppression du compte). */
  wipeLocal: () => Promise<void>;
  activity: string[];
  focusMinutes: number;
  addFocus: (minutes: number) => void;
  saveStep: (step: Step) => void;
  addStep: (phase: Step['phase']) => Step;
  deleteStep: (id: string) => void;
  saveJournal: (entry: JournalEntry) => void;
  deleteJournal: (id: string) => void;
  saveApplication: (a: Application) => void;
  deleteApplication: (id: string) => void;
  sync: () => Promise<void>;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LocalState>(EMPTY);
  const [ready, setReady] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncError, setLastSyncError] = useState<string | null>(null);
  const [activity, setActivity] = useState<string[]>([]);
  const [focusMinutes, setFocusMinutes] = useState(0);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(STATE_KEY);
      if (raw) setState(JSON.parse(raw));
      setLoggedIn(!!(await api.getToken()));
      const act = await AsyncStorage.getItem(ACTIVITY_KEY);
      if (act) { const a = JSON.parse(act); setActivity(a.days ?? []); setFocusMinutes(a.focus ?? 0); }
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(STATE_KEY, JSON.stringify(state));
  }, [state, ready]);

  // Jours actifs et temps de focus : gardés sur l’appareil pour le rituel quotidien.
  useEffect(() => {
    if (ready) AsyncStorage.setItem(ACTIVITY_KEY, JSON.stringify({ days: activity, focus: focusMinutes }));
  }, [activity, focusMinutes, ready]);
  const markActive = useCallback(() => {
    const d = dayKey();
    setActivity((a) => (a.includes(d) ? a : [...a, d].slice(-400)));
  }, []);

  const write = useCallback((items: { id: string; kind: RecordKind; data: unknown; deleted?: boolean }[]) => {
    setState((s) => {
      const records = { ...s.records };
      const dirty = new Set(s.dirty);
      const now = Date.now();
      for (const it of items) {
        records[it.id] = { id: it.id, kind: it.kind, data: it.data, deleted: !!it.deleted, updatedAt: now };
        dirty.add(it.id);
      }
      return { ...s, records, dirty: [...dirty] };
    });
  }, []);

  const sync = useCallback(async () => {
    if (!(await api.getToken())) return;
    setSyncing(true);
    setLastSyncError(null);
    try {
      const s = stateRef.current;
      const toPush = s.dirty.map((id) => s.records[id]).filter(Boolean);
      if (toPush.length) await api.push(toPush);
      const { records, cursor } = await api.pull(s.cursor);
      setState((cur) => {
        const merged = { ...cur.records };
        for (const r of records) {
          const local = merged[r.id];
          if (!local || r.updatedAt >= local.updatedAt) merged[r.id] = r;
        }
        // On ne retire du lot « à envoyer » que ce qui n’a pas changé pendant la synchro.
        const pushed = new Map(toPush.map((r) => [r.id, r.updatedAt]));
        const dirty = cur.dirty.filter((id) => pushed.get(id) !== cur.records[id]?.updatedAt);
        return { records: merged, dirty, cursor };
      });
    } catch (e) {
      setLastSyncError(e instanceof Error ? e.message : String(e));
    } finally {
      setSyncing(false);
    }
  }, []);

  // Synchronisation automatique 3 s après chaque modification.
  useEffect(() => {
    if (!ready || !loggedIn || state.dirty.length === 0) return;
    const t = setTimeout(sync, 3000);
    return () => clearTimeout(t);
  }, [state.dirty, ready, loggedIn, sync]);

  const live = (kind: RecordKind) =>
    Object.values(state.records).filter((r) => r.kind === kind && !r.deleted).map((r) => r.data);

  const profile = (live('profile')[0] as Profile | undefined) ?? null;
  const steps = useMemo(() => (live('step') as Step[]).sort((a, b) => a.order - b.order), [state.records]);
  const journal = useMemo(() => (live('journal') as JournalEntry[]).sort((a, b) => b.date.localeCompare(a.date)), [state.records]);

  const applications = useMemo(
    () => (live('application') as Application[]).sort((a, b) => (a.deadline ?? '9999').localeCompare(b.deadline ?? '9999')),
    [state.records],
  );

  // Rappels locaux reprogrammés quand les échéances changent.
  const dueSignature = steps.map((s) => `${s.id}:${s.dueDate}:${s.status}:${s.hidden}:${s.tasks.map((t) => `${t.dueDate}${t.done}`).join(',')}`).join('|') + applications.map((a) => `${a.id}:${a.deadline}:${a.status}`).join('|');
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => rescheduleReminders(steps, applications).catch(() => {}), 1500);
    return () => clearTimeout(t);
  }, [dueSignature, ready]);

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
      const code = await api.authenticate(mode, email, password);
      setLoggedIn(true);
      await sync();
      return code;
    },
    reset: async (email, code, newPassword) => {
      const next = await api.resetPassword(email, code, newPassword);
      setLoggedIn(true);
      await sync();
      return next;
    },
    logout: async () => {
      await api.clearToken();
      await AsyncStorage.multiRemove([STATE_KEY, ACTIVITY_KEY]);
      setState(EMPTY);
      setActivity([]);
      setFocusMinutes(0);
      setLoggedIn(false);
    },
    startJourney: (p) => {
      write([
        { id: 'profile', kind: 'profile', data: { ...p, contentVersion: CONTENT_VERSION } },
        ...buildJourney(p).map((s) => ({ id: s.id, kind: 'step' as const, data: s })),
      ]);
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
      const now = new Date().toISOString().slice(0, 10);
      // Les dates suggérées déjà passées (étapes d’avant le début) ne sont pas reportées : elles apparaîtraient en retard.
      const todo = steps.filter((s) => !s.dueDate && s.suggestedDate && s.suggestedDate >= now && !s.hidden && s.status !== 'done');
      write(todo.map((s) => ({ id: s.id, kind: 'step' as const, data: { ...s, dueDate: s.suggestedDate } })));
      return todo.length;
    },
    wipeLocal: async () => {
      await api.clearToken();
      await AsyncStorage.multiRemove([STATE_KEY, ACTIVITY_KEY]);
      setState(EMPTY);
      setActivity([]);
      setFocusMinutes(0);
      setLoggedIn(false);
    },
    activity,
    focusMinutes,
    addFocus: (min) => { setFocusMinutes((m) => m + min); markActive(); },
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
