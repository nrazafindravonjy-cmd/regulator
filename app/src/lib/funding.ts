import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { FUNDING, Funding } from '../content/funding';
import { getApiUrl } from './api';

const CACHE_KEY = 'funding_cache_v1';

/** Répertoire de bourses : version du serveur si disponible, sinon cache, sinon copie intégrée. */
export function useFunding() {
  const [items, setItems] = useState<Funding[]>(FUNDING);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached && alive) {
        const c = JSON.parse(cached) as { items: Funding[]; updatedAt: number };
        if (c.items.length) { setItems(c.items); setUpdatedAt(c.updatedAt); }
      }
      try {
        const res = await fetch(`${await getApiUrl()}/funding`);
        if (!res.ok) return;
        const body = (await res.json()) as { items: Funding[]; updatedAt: number };
        if (!alive || !Array.isArray(body.items) || !body.items.length) return;
        setItems(body.items);
        setUpdatedAt(body.updatedAt);
        await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(body));
      } catch {
        // Hors connexion : on garde le cache ou la copie intégrée.
      }
    })();
    return () => { alive = false; };
  }, []);

  return { items, updatedAt };
}
