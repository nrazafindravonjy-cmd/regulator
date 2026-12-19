/** Page publique en lecture seule : avancement du parcours, sans journal, notes, budget ni contacts. */
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

const PHASES: [string, string][] = [
  ['preparation', 'Préparation et admission'], ['demarrage', 'Démarrage'], ['recherche', 'Cœur de la recherche'],
  ['valorisation', 'Valorisation'], ['redaction', 'Rédaction'], ['soutenance', 'Soutenance et après'],
];
const STATUS: Record<string, string> = { todo: 'À faire', in_progress: 'En cours', done: 'Terminée' };
const PUB: Record<string, string> = { idee: 'Idée', redaction: 'En rédaction', soumis: 'Soumis', revision: 'En révision', accepte: 'Accepté', publie: 'Publié', presente: 'Présenté', refuse: 'Refusé' };

type Step = { title: string; phase: string; status: string; order: number; hidden: boolean; tasks: { done: boolean }[]; dueDate: string | null };

export function renderShare(rows: { kind: string; data: string }[]): string {
  const of = <T,>(k: string) => rows.filter((r) => r.kind === k).map((r) => JSON.parse(r.data) as T);
  const profile = of<Record<string, string>>('profile')[0] ?? {};
  const steps = of<Step>('step').filter((s) => !s.hidden && s.phase !== 'situations').sort((a, b) => a.order - b.order);
  const tasks = steps.flatMap((s) => s.tasks ?? []);
  const pct = tasks.length ? Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100) : 0;
  const chapters = of<{ title: string; target: number; current: number; order: number }>('chapter').sort((a, b) => a.order - b.order);
  const pubs = of<{ title: string; venue: string; status: string; type: string }>('publication');
  const unit = profile.writingUnit === 'mots' ? 'mots' : 'pages';
  const current = steps.find((s) => s.status !== 'done');

  const phases = PHASES.map(([id, label]) => {
    const list = steps.filter((s) => s.phase === id);
    if (!list.length) return '';
    return `<h2>${esc(label)}</h2><ul>${list.map((s) => `<li class="${esc(s.status)}"><span>${esc(s.title)}</span><em>${esc(STATUS[s.status] ?? '')}${s.dueDate ? ` · ${esc(s.dueDate)}` : ''}</em></li>`).join('')}</ul>`;
  }).join('');

  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Avancement de thèse</title>
<style>
body{margin:0;background:#0E0E13;color:#F2F2F7;font:16px/1.5 system-ui,-apple-system,sans-serif}
main{max-width:680px;margin:0 auto;padding:32px 20px 60px}
h1{font-size:34px;margin:0 0 4px;letter-spacing:-.02em}.sub{color:#8E8E9C;margin:0 0 24px}
.card{background:#17171F;border-radius:24px;padding:20px;margin-bottom:14px}
.big{font-size:44px;font-weight:800;color:#B4AAFF}.bar{height:8px;background:#272733;border-radius:8px;overflow:hidden;margin-top:10px}
.bar i{display:block;height:100%;background:#7C6CFF}
h2{font-size:13px;letter-spacing:.12em;text-transform:uppercase;color:#8E8E9C;margin:26px 6px 8px}
ul{list-style:none;margin:0;padding:4px 20px;background:#17171F;border-radius:24px}
li{display:flex;justify-content:space-between;gap:12px;padding:12px 0;border-bottom:1px solid #272733}li:last-child{border:0}
li em{font-style:normal;color:#8E8E9C;font-size:13px;white-space:nowrap}li.done span{color:#8E8E9C;text-decoration:line-through}
li.in_progress em{color:#E8B04F}footer{color:#55556A;font-size:12px;margin-top:30px;text-align:center}
</style></head><body><main>
<h1>${esc(profile.thesisTitle || 'Thèse en cours')}</h1>
<p class="sub">${esc([profile.name, profile.discipline, profile.institution].filter(Boolean).join(' · '))}</p>
<div class="card"><div class="big">${pct}%</div>des tâches du parcours accomplies${current ? `<br><span style="color:#8E8E9C">Étape actuelle : ${esc(current.title)}</span>` : ''}<div class="bar"><i style="width:${pct}%"></i></div></div>
${chapters.length ? `<h2>Rédaction</h2><ul>${chapters.map((c) => `<li><span>${esc(c.title)}</span><em>${esc(c.current)} / ${esc(c.target)} ${unit}</em></li>`).join('')}</ul>` : ''}
${pubs.length ? `<h2>Publications et communications</h2><ul>${pubs.map((p) => `<li><span>${esc(p.title || 'Sans titre')}${p.venue ? ` — ${esc(p.venue)}` : ''}</span><em>${esc(PUB[p.status] ?? '')}</em></li>`).join('')}</ul>` : ''}
${phases}
<footer>Vue en lecture seule partagée depuis My PhD Journey. Le journal, les notes, le budget et les contacts ne sont jamais partagés.</footer>
</main></body></html>`;
}
