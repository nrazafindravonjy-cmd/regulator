import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import EN from '../i18n/en.json';

/**
 * Traduction FR → EN. Le texte français sert de clé : le contenu du parcours (copié dans les étapes)
 * se traduit donc tant que tu ne l’as pas modifié, et ce que tu écris reste tel quel.
 * Les clés contenant {} sont des modèles : chaque {} capte une valeur variable.
 */
export type Lang = 'fr' | 'en';
const KEY = 'lang';
const dict = EN as Record<string, string>;
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Les modèles les plus précis (plus de texte fixe) passent en premier.
const patterns = Object.keys(dict).filter((k) => k.includes('{}'))
  .sort((a, b) => b.replace(/\{\}/g, '').length - a.replace(/\{\}/g, '').length)
  .map((k) => ({ re: new RegExp('^' + k.split('{}').map(esc).join('([\\s\\S]*?)') + '$'), en: dict[k] }));

let current: Lang = (() => {
  try { return Intl.DateTimeFormat().resolvedOptions().locale.toLowerCase().startsWith('fr') ? 'fr' : 'en'; } catch { return 'fr'; }
})();
export const getLang = () => current;

export function tr(s: string): string {
  if (current === 'fr' || !s) return s;
  const core = s.trim();
  if (!core) return s;
  let out = dict[core];
  if (out === undefined) {
    for (const p of patterns) {
      const m = core.match(p.re);
      if (m) {
        // {} reprend les valeurs dans l’ordre ; {1}, {2}… les désignent par leur rang.
        let i = 1;
        out = /\{\d\}/.test(p.en) ? p.en.replace(/\{(\d)\}/g, (_, n) => tr(m[Number(n)] ?? '')) : p.en.replace(/\{\}/g, () => tr(m[i++] ?? ''));
        break;
      }
    }
  }
  if (out === undefined) return s;
  return s.slice(0, s.indexOf(core)) + out + s.slice(s.indexOf(core) + core.length);
}

/** Traduit les enfants texte d’un composant : chaîne seule, ou suite de chaînes et de nombres. */
export function trChildren(children: React.ReactNode): React.ReactNode {
  if (current === 'fr') return children;
  if (typeof children === 'string') return tr(children);
  if (Array.isArray(children) && children.length && children.every((c) => typeof c === 'string' || typeof c === 'number' || c == null || c === false)) {
    return tr(children.filter((c) => c != null && c !== false).join(''));
  }
  if (Array.isArray(children)) return children.map((c) => (typeof c === 'string' ? tr(c) : c));
  return children;
}

// Les boîtes de dialogue passent aussi par la traduction.
const rawAlert = Alert.alert.bind(Alert);
Alert.alert = (title, message, buttons, options) =>
  rawAlert(tr(title ?? ""), message ? tr(message) : message, buttons?.map((b) => ({ ...b, text: b.text ? tr(b.text) : b.text })), options);

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: current, setLang: () => {} });

export function LangProvider({ children }: { children: React.ReactNode }) {
  const [lang, set] = useState<Lang>(current);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => { if (v === 'fr' || v === 'en') { current = v; set(v); } }).catch(() => {});
  }, []);
  const setLang = (l: Lang) => { current = l; set(l); AsyncStorage.setItem(KEY, l).catch(() => {}); };
  // Chaque Text lit ce contexte : changer de langue redessine les textes sans perdre l’écran ouvert.
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}
export const useLang = () => useContext(Ctx);
