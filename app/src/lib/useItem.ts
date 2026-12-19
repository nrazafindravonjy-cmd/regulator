import { useEffect, useRef, useState } from 'react';
import { ItemKind, useStore } from './store';

/**
 * Brouillon synchronisé d’un enregistrement.
 * Sans modification locale en attente, il suit la version stockée (chargement tardif, synchro d’un autre appareil) ;
 * une modification locale est enregistrée 500 ms après la dernière frappe, et seulement si elle diffère.
 */
export function useSyncedDraft<T>(stored: T | undefined, save: (v: T) => void, delay = 500) {
  const [draft, setDraft] = useState<T | undefined>(stored);
  const base = useRef<T | undefined>(stored);
  useEffect(() => {
    if (stored && draft === base.current && stored !== base.current) { base.current = stored; setDraft(stored); }
  }, [stored]);
  const latest = useRef({ draft, save, discarded: false });
  latest.current.draft = draft;
  latest.current.save = save;
  useEffect(() => {
    if (!draft || draft === base.current) return;
    const t = setTimeout(() => { base.current = draft; save(draft); }, delay);
    return () => clearTimeout(t);
  }, [draft]);
  // À la fermeture de l’écran, la dernière frappe en attente est enregistrée (sauf après suppression).
  useEffect(() => () => {
    const l = latest.current;
    if (!l.discarded && l.draft && l.draft !== base.current) l.save(l.draft);
  }, []);
  const discard = () => { latest.current.discarded = true; };
  return [draft, setDraft, discard] as const;
}

export function useItem<T extends { id: string }>(kind: ItemKind, id: string | undefined) {
  const { list, saveItem, deleteItem } = useStore();
  const stored = list<T>(kind).find((x) => x.id === id);
  const [draft, setDraft, discard] = useSyncedDraft<T>(stored, (v) => saveItem(kind, v));
  const set = <K extends keyof T>(k: K, v: T[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const remove = () => { discard(); if (draft) deleteItem(kind, draft.id); };
  return { draft, set, setDraft, remove };
}
