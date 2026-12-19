import { useEffect, useRef, useState } from 'react';
import { ItemKind, useStore } from './store';

/** Brouillon d’un élément de collection, enregistré automatiquement 500 ms après chaque modification. */
export function useItem<T extends { id: string }>(kind: ItemKind, id: string | undefined) {
  const { list, saveItem, deleteItem } = useStore();
  const stored = list<T>(kind).find((x) => x.id === id);
  const [draft, setDraft] = useState<T | undefined>(stored);
  const first = useRef(true);
  useEffect(() => {
    if (!draft && stored) setDraft(stored);
  }, [stored?.id]);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (!draft) return;
    const t = setTimeout(() => saveItem(kind, draft), 500);
    return () => clearTimeout(t);
  }, [draft]);
  const set = <K extends keyof T>(k: K, v: T[K]) => setDraft((d) => (d ? { ...d, [k]: v } : d));
  const remove = () => { if (draft) deleteItem(kind, draft.id); };
  return { draft, set, setDraft, remove };
}
