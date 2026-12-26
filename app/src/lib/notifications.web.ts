import { Deadline } from './deadlines';

// Version web : pas de notifications locales. Les mêmes fonctions existent, sans effet (et sans avertissement).
export async function ensurePermission(_ask = false): Promise<boolean> { return false; }
export function cancelReminders() { return Promise.resolve(); }
export async function scheduleFocusEnd(_at: Date, _minutes: number): Promise<string | null> { return null; }
export async function cancelFocusEnd(_id: string | null) {}
export function rescheduleReminders(_deadlines: Deadline[]) { return Promise.resolve(); }
