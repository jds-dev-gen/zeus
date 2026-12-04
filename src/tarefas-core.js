/*
 * Núcleo das Tarefas para a sincronização Mac ⇄ tablet — o mesmo código no Zeus do Mac e no do tablet
 * (copiado para android/app/src/main/assets/app/ na compilação). Não usa nada do Node nem do browser.
 *
 * Documento "tarefas.json" na pasta escondida da app na Drive:
 *   { v: 1,
 *     tasks: [{ id, title, due, time, notes, area, prio, order, done, doneAt, created, link, gid, first, repeat, updated }],
 *     areas: [{ id, name, color, order, updated }],
 *     del: { idTarefa: ms }, adel: { idTema: ms } }
 * Regra: cada tarefa e cada tema inteiros — ganha a alteração mais recente; o que foi apagado não volta,
 * a não ser que tenha sido mexido depois. Os apagados esquecem-se ao fim de 120 dias.
 * (No Mac, as tarefas continuam a ir também para o Google Tasks e para o Diário do Apolo.)
 */
(function (root) {
'use strict';
const DEL_KEEP = 120 * 24 * 3600 * 1000;
const PRIOS = ['alta', 'media', 'baixa'];
const REPS = ['dia', 'semana', 'mes', 'ano'];
const COLORS = ['ouro', 'salva', 'azul', 'rosa', 'lavanda', 'terracota', 'petroleo', 'grafite'];
const s = (v, n) => String(v == null ? '' : v).slice(0, n);
const okDate = v => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : '');
const okTime = v => (/^\d{2}:\d{2}$/.test(String(v || '')) ? String(v) : '');

function normTask(t) {
  return {
    id: s(t.id, 80), title: s(t.title, 300) || 'Tarefa', due: okDate(t.due), time: okTime(t.time), notes: s(t.notes, 4000),
    area: s(t.area, 80), prio: PRIOS.includes(t.prio) ? t.prio : '', order: +t.order || 0, done: !!t.done, doneAt: +t.doneAt || 0,
    created: +t.created || 0, link: t.link && /^https?:/.test(t.link.url || '') ? { url: s(t.link.url, 2000), title: s(t.link.title, 200) } : null,
    gid: s(t.gid, 200),   // id da tarefa no Google Tasks (para não a repetir na agenda de hoje do tablet)
    first: Math.max(0, Math.round(+t.first || 0)),   // lugar na fila "Fazer primeiro" (0 = fora)
    repeat: REPS.includes(t.repeat) ? t.repeat : '',
    updated: +t.updated || 0
  };
}
function normArea(a) { return { id: s(a.id, 80), name: s(a.name, 60) || 'Tema', color: COLORS.includes(a.color) ? a.color : 'grafite', order: +a.order || 0, updated: +a.updated || 0 }; }
const obj = o => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});

function normalizeTarefas(j) {
  const d = j && typeof j === 'object' ? j : {};
  return {
    v: 1,
    tasks: Array.isArray(d.tasks) ? d.tasks.filter(t => t && t.id).map(normTask) : [],
    areas: Array.isArray(d.areas) ? d.areas.filter(a => a && a.id).map(normArea) : [],
    del: obj(d.del), adel: obj(d.adel)
  };
}
function mergeDel(a, b, now) {
  const out = {};
  for (const src of [a, b]) for (const [k, t] of Object.entries(src)) { const v = +t || 0; if (now - v < DEL_KEEP && v > (out[k] || 0)) out[k] = v; }
  return out;
}
function pick(list) {
  const m = new Map();
  const better = (x, y) => (y.updated !== x.updated ? y.updated > x.updated : JSON.stringify(y) > JSON.stringify(x));
  for (const it of list) { const o = m.get(it.id); if (!o || better(o, it)) m.set(it.id, it); }
  return [...m.values()];
}
function mergeTarefas(a, b, now) {
  now = now || Date.now();
  a = normalizeTarefas(a); b = normalizeTarefas(b);
  const del = mergeDel(a.del, b.del, now), adel = mergeDel(a.adel, b.adel, now);
  const areas = pick([...a.areas, ...b.areas]).filter(x => !(adel[x.id] && adel[x.id] >= x.updated))
    .sort((p, q) => p.order - q.order || (p.id < q.id ? -1 : 1));
  const ids = new Set(areas.map(x => x.id));
  const tasks = pick([...a.tasks, ...b.tasks]).filter(t => !(del[t.id] && del[t.id] >= t.updated))
    .map(t => (t.area && !ids.has(t.area) ? Object.assign({}, t, { area: '' }) : t))
    .sort((p, q) => p.created - q.created || (p.id < q.id ? -1 : 1));
  return { v: 1, tasks, areas, del, adel };
}

const api = { mergeTarefas, normalizeTarefas, PRIOS, COLORS };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.TarefasCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
