'use strict';
/*
 * Zeus para Android 0.6.0 — o que veio do Zeus do Mac 0.35:
 *   · contextos Observador / Pessoal (cada espaço pertence a um; a cor do contexto; páginas principais do Mac)
 *   · Tarefas (as mesmas do Mac: tarefas.json na Drive, tarefas-core.js) — por temas ou por data
 *   · agenda e tarefas de hoje na página inicial (o Apps Script da conta Google de cada contexto, como no Mac)
 *   · estilo Olimpo (fundo escuro com luzes, vidro, Inter / Space Grotesk), igual ao do Mac ou escolhido aqui
 * Carregado antes de app.js: aqui só há funções e constantes (usam o estado S e as funções de app.js quando são chamadas).
 */
// contextos: os dois de sempre (Observador = conta de trabalho, Pessoal) e os que o João cria no Mac (Zeus 0.36.19+),
// cada um preso a uma das contas (base). A lista, a ordem, os nomes e as cores vêm do Mac (mac-tabs.json).
const CTX = { obs: { name: 'Observador', color: '#D85A30', base: 'obs' }, pes: { name: 'Pessoal', color: '#1D9E75', base: 'pes' } };
let CTXS = ['obs', 'pes'];
const ctxName = k => (CTX[k] || CTX.obs).name;
const ctxBase = k => (k === 'pes' || (CTX[k] && CTX[k].base === 'pes') ? 'pes' : 'obs');
function ctxRefresh() {
  const m = S.macCfg || {}, cs = m.ctxs || {};
  let keys = (Array.isArray(m.ctxOrder) ? m.ctxOrder : Object.keys(cs)).filter(k => typeof k === 'string' && (k === 'obs' || k === 'pes' || cs[k]));
  ['obs', 'pes'].forEach(k => { if (!keys.includes(k)) keys.push(k); });
  keys = [...new Set(keys)];
  keys.forEach(k => { const c = cs[k] || {}, o = CTX[k] || {}; CTX[k] = { name: c.name || o.name || 'Contexto', color: /^#[0-9a-f]{6}$/i.test(c.color || '') ? c.color : (o.color || '#888780'), base: k === 'obs' || k === 'pes' ? k : (c.base === 'pes' ? 'pes' : 'obs') }; });
  // primeiro os de trabalho, depois os pessoais (como no menu do Mac)
  keys.sort((a, b) => (ctxBase(a) === 'pes') - (ctxBase(b) === 'pes'));
  // um contexto apagado no Mac: os espaços dele passam para o da mesma conta (como no Mac)
  Object.keys(CTX).forEach(k => { if (!keys.includes(k)) { const b = ctxBase(k); (S.spaces || []).forEach(x => { if (x.kind === k) x.kind = b; }); if (S.ctx === k) S.ctx = b; delete CTX[k]; } });
  CTXS = keys;
}
const SKIN_CORES = {
  oceano: ['Oceano', [[32, 128, 170], [88, 82, 170], [40, 140, 110]], [124, 200, 245]],
  lavanda: ['Lavanda', [[110, 80, 190], [170, 90, 180], [70, 100, 190]], [185, 163, 247]],
  aurora: ['Aurora', [[30, 150, 120], [30, 110, 150], [110, 180, 80]], [127, 224, 181]],
  floresta: ['Floresta', [[40, 110, 60], [90, 120, 40], [30, 100, 100]], [159, 213, 138]],
  poente: ['Poente', [[200, 90, 60], [170, 60, 120], [220, 150, 60]], [245, 169, 124]],
  rubi: ['Rubi', [[170, 40, 70], [120, 40, 140], [200, 90, 60]], [245, 138, 160]],
  areia: ['Areia', [[170, 130, 70], [140, 100, 60], [110, 120, 90]], [230, 201, 138]],
  grafite: ['Grafite', [[90, 100, 115], [70, 75, 90], [110, 110, 120]], [201, 210, 222]]
};
const T_COLOR_NAMES = { ouro: 'Ouro', salva: 'Salva', azul: 'Azul', rosa: 'Rosa', lavanda: 'Lavanda', terracota: 'Terracota', petroleo: 'Petróleo', grafite: 'Grafite' };
const PRIO_LABEL = { alta: 'ALTA', media: 'MÉDIA', baixa: 'BAIXA' };
const PRIO_N = p => ({ alta: 0, media: 1, baixa: 2 }[p] ?? 3);
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const ymd = (d = new Date()) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const addDays = (s, n) => { const x = new Date(s + 'T12:00:00'); x.setDate(x.getDate() + n); return ymd(x); };
const shortDate = s => { const [, m, d] = s.split('-').map(Number); return `${d} ${MES[m - 1]}`; };
const ICON_TASKS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4" width="7" height="7" rx="2"/><path d="m5.6 7.6 1.3 1.3 2.2-2.4"/><path d="M14 6h6.5M14 9h4"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><path d="M14 15.5h6.5M14 18.5h4"/></svg>';

/* ================= contextos ================= */
const macCfg = () => S.macCfg || {};
const ctxK = () => (CTXS.includes(S.ctx) ? S.ctx : 'obs');
const spKind = sp => !sp ? 'obs' : CTXS.includes(sp.kind) ? sp.kind : (sp.kind === 'obs' || sp.kind === 'pes') ? sp.kind : /pessoal|casa|fam[ií]lia|personal|lazer|privad/i.test(sp.name || '') ? 'pes' : 'obs';
const kindOfSpace = id => spKind(S.spaces.find(x => x.id === id));
// cor própria do contexto (no Mac, com o layout simples, cada contexto pode ter a sua cor do Olimpo)
function ctxSkin(k) { const m = macCfg(), c = m.layout === 'simple' && m.ctxs && m.ctxs[k] && m.ctxs[k].skin; return c && SKIN_CORES[c] ? c : null; }
const ctxColor = k => { const c = ctxSkin(k); return c ? `rgb(${SKIN_CORES[c][2]})` : (CTX[k] || CTX.obs).color; };
const ctxSpaces = k => S.spaces.filter(x => spKind(x) === (k || ctxK()));
function ensureCtxSpaces() {
  ctxRefresh();
  S.spaces.forEach(x => { if (!CTXS.includes(x.kind)) x.kind = spKind(x); });
  // cada contexto tem pelo menos um espaço (o dos contextos criados no Mac tem o nome do contexto)
  CTXS.forEach(k => { if (!S.spaces.some(x => x.kind === k)) S.spaces.push({ id: k === 'obs' ? 'obs' : k === 'pes' ? 'pessoal' : 'k' + k, name: ctxName(k), kind: k }); });
}
function setCtx(k, quiet) {
  if (!CTXS.includes(k)) return;
  const was = ctxK();
  S.ctx = k;
  ensureCtxSpaces();
  if (kindOfSpace(S.space) !== k) {
    const keep = (S.ctxSpace || {})[k];
    S.space = ctxSpaces(k).some(x => x.id === keep) ? keep : ctxSpaces(k)[0].id;
  }
  S.ctxSpace = Object.assign({}, S.ctxSpace, { [k]: S.space });
  savePrefs(); saveTabs();
  if (quiet || was === k) return;
  // estava numa página: vai para a última página aberta deste contexto (ou para o Início)
  if (S.view === 'tab') { const t = spaceTabs()[0]; if (t) { openTab(t.id); return; } S.view = 'home'; }
  render(true);
  if (S.view === 'home') loadAgenda();
}
// o contexto: um menu (como no Mac desde a 0.36.19), em vez de dois botões
const ctxTabsN = k => S.tabs.filter(t => kindOfSpace(t.space) === k).length;
const ctxSeg = () => { const k = ctxK(), n = ctxTabsN(k); return `<button class="ctxpick" data-act="ctxmenu" style="--c:${ctxColor(k)}" aria-haspopup="dialog" aria-label="Contexto: ${esc(ctxName(k))}. Mudar de contexto"><i></i><b>${esc(ctxName(k))}</b>${n ? `<small>${n}</small>` : ''}<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg></button>`; };
function ctxSheet() {
  const k = ctxK(), mac = S.macTabs || [];
  const row = x => { const n = ctxTabsN(x), nm = mac.filter(t => (CTXS.includes(t.ctx) ? t.ctx : ctxBase(t.ctx)) === x).length; return `<button class="${x === k ? 'on' : ''}" data-act="ctx" data-k="${esc(x)}"><i class="cdot" style="background:${ctxColor(x)}"></i><span class="nm">${esc(ctxName(x))}</span><small>${[n ? n + (n === 1 ? ' separador' : ' separadores') : '', nm ? nm + ' no Mac' : ''].filter(Boolean).join(' · ')}</small>${x === k ? '<span class="ok">✓</span>' : ''}</button>`; };
  const grp = (b, name) => { const ks = CTXS.filter(x => ctxBase(x) === b); return ks.length ? `<div class="mv-ctx">${name}</div>${ks.map(row).join('')}` : ''; };
  return `<div class="sheet ctxsheet" role="dialog" aria-label="Contextos"><h2>Contextos</h2>
    <div class="list">${grp('obs', 'Trabalho')}${grp('pes', 'Pessoal')}</div>
    <p class="hint">Para criar, mudar o nome ou a cor, ordenar ou apagar contextos, usa o menu dos contextos no Zeus do Mac — chegam aqui na sincronização.</p>
    <div class="row-btns"><button class="btn ghost" data-act="sclose">Fechar</button></div></div>`;
}
// páginas principais do contexto (as do Início do Mac, no layout simples)
function ctxPagesHTML() {
  const k = ctxK(), m = macCfg(), pages = (m.ctxs && m.ctxs[k] && m.ctxs[k].pages) || [];
  if (!pages.length) return '';
  return `<div class="sect"><div class="lbl">Páginas principais · ${esc(ctxName(k))}</div><div class="sites">${pages.map(p => { const h = hostOf(p.url); return `<button class="site" data-act="openUrl" data-url="${esc(p.url)}"><span class="sq">${esc(((p.title || h)[0] || '·').toUpperCase())}<img src="https://www.google.com/s2/favicons?domain=${encodeURIComponent(h)}&sz=128" alt="" onerror="this.remove()"></span><em>${esc(p.title || h)}</em></button>`; }).join('')}</div></div>`;
}

/* ================= estilo (clássico / Olimpo) ================= */
function olimpoOn() {
  const p = S.skinPref || 'mac';
  if (p === 'olimpo') return true;
  if (p === 'classico') return false;
  return macCfg().skin === 'olimpo' || !!ctxSkin(ctxK());
}
function olimpoCor() {
  if (S.corPref && S.corPref !== 'mac' && SKIN_CORES[S.corPref]) return S.corPref;
  const c = ctxSkin(ctxK()) || macCfg().skinCor;
  return SKIN_CORES[c] ? c : 'oceano';
}
let skinKey = '';
function applySkin() {
  const on = olimpoOn(), cor = on ? olimpoCor() : '', k = ctxK();
  const key = [on, cor, k, ctxColor(k)].join('|');
  if (key === skinKey) return;
  skinKey = key;
  const root = document.documentElement;
  root.style.setProperty('--ctx', ctxColor(k));
  if (on) {
    const [, [a, b, c], ac] = SKIN_CORES[cor];
    root.setAttribute('data-skin', 'olimpo');
    root.style.setProperty('--luz1', `rgba(${a},.5)`);
    root.style.setProperty('--luz1b', `rgba(${a.map(v => Math.round(v * 0.62))},.2)`);
    root.style.setProperty('--luz2', `rgba(${b},.4)`);
    root.style.setProperty('--luz3', `rgba(${c},.3)`);
    root.style.setProperty('--acento', `rgb(${ac})`);
    root.style.setProperty('--acento-rgb', ac.join(','));
  } else root.removeAttribute('data-skin');
  ZN.call('chrome', { dark: on }).catch(() => {});
}

/* ================= Tarefas (as mesmas do Mac; tarefas-core.js) ================= */
const TC = window.TarefasCore;
let tf = TC.normalizeTarefas({}), tfT = null;
const tfGet = () => TC.mergeTarefas(tf, {});
async function loadTarefas() {
  try { const t = await ZN.call('storeRead', { name: 'tarefas.json' }); if (t) tf = TC.normalizeTarefas(JSON.parse(t)); } catch (e) { /* primeira vez */ }
}
function saveTarefas(fromSync) {
  clearTimeout(tfT);
  tfT = setTimeout(() => ZN.call('storeWrite', { name: 'tarefas.json', text: JSON.stringify(tf) }).catch(() => {}), 300);
  if (!fromSync) Sync.touch();
}
function tfApply(d) {
  tf = TC.normalizeTarefas(d);
  saveTarefas(true);
  if (S.taskOpen && !tf.tasks.some(t => t.id === S.taskOpen)) { S.taskOpen = null; if (S.overlay === 'task') S.overlay = null; }
  if (S.view === 'tarefas' || S.view === 'home' || S.overlay) renderSoon();
}
const taskById = id => tf.tasks.find(t => t.id === id) || null;
const areaById = id => tf.areas.find(a => a.id === id) || null;
function taskSet(id, patch) {
  const t = taskById(id); if (!t) return;
  Object.assign(t, patch, { updated: Date.now() });
  saveTarefas(); renderSoon();
}
function taskAdd(title, o) {
  title = String(title || '').trim().slice(0, 300); if (!title) return null;
  const t = Object.assign({ id: 't' + uid(), title, due: '', time: '', notes: '', area: '', prio: '', order: 0, done: false, doneAt: 0, created: Date.now(), link: null, gid: '', first: 0, repeat: '' }, o || {}, { updated: Date.now() });
  if (t.area && !areaById(t.area)) t.area = '';
  tf.tasks.push(t); saveTarefas(); renderSoon();
  return t;
}
// repetição (como no Mac desde a 0.36.0): ao concluir, nasce a seguinte; o id da seguinte tira-se do desta
// (TarefasCore.repNextId), por isso o Mac não cria outra quando sincronizar
const REP_NAMES = { dia: 'Todos os dias', semana: 'Todas as semanas', mes: 'Todos os meses', ano: 'Todos os anos' };
const REP_SHORT = { dia: 'diária', semana: 'semanal', mes: 'mensal', ano: 'anual' };
function taskDone(id, done) {
  const t = taskById(id); if (!t) return;
  taskSet(id, { done, doneAt: done ? Date.now() : 0 });
  let msg = done ? 'Tarefa feita' : 'Voltou a estar por fazer';
  if (t.repeat && TC.repNextId) {
    const nid = TC.repNextId(t.id), n = taskById(nid);
    if (done && !n) {
      const due = TC.repNextDue(t.due, t.repeat, ymd());
      tf.tasks.push({ id: nid, title: t.title, due, time: t.time, notes: t.notes, area: t.area, prio: t.prio, order: t.order, done: false, doneAt: 0, created: Date.now(), link: t.link, gid: '', first: 0, repeat: t.repeat, updated: Date.now() });
      delete tf.del[nid];
      saveTarefas(); renderSoon();
      msg = `Tarefa feita · a seguinte fica para ${dueLabel({ due }, ymd())}`;
    } else if (!done && n && !n.done) { taskDel(nid); }
  }
  toast(msg);
}
function taskDel(id) { tf.tasks = tf.tasks.filter(t => t.id !== id); tf.del[id] = Date.now(); saveTarefas(); renderSoon(); }
function areaAdd(name) {
  name = String(name || '').trim().slice(0, 60); if (!name) return null;
  const used = new Set(tf.areas.map(a => a.color));
  const color = TC.COLORS.find(c => !used.has(c)) || TC.COLORS[tf.areas.length % TC.COLORS.length];
  const a = { id: 'a' + uid(), name, color, order: tf.areas.reduce((m, x) => Math.max(m, x.order), 0) + 1, updated: Date.now() };
  tf.areas.push(a); saveTarefas(); renderSoon();
  return a;
}
function areaDel(id) {
  const now = Date.now();
  tf.areas = tf.areas.filter(a => a.id !== id); tf.adel[id] = now;
  tf.tasks.forEach(t => { if (t.area === id) { t.area = ''; t.updated = now; } });
  saveTarefas(); renderSoon();
}
// a que contexto pertence um tema: o escolhido no Mac (Definições › Contextos), o escolhido aqui, ou pelo nome (como no Mac)
function themeCtx(areaId) {
  const m = macCfg().ctxThemes || {};
  if (areaId && m[areaId]) return m[areaId];
  if (areaId && (S.themeCtx || {})[areaId]) return S.themeCtx[areaId];
  return /pessoa|casa|fam[ií]lia/i.test((areaById(areaId) || {}).name || '') ? 'pes' : 'obs';
}
function dueLabel(t, today) {
  if (!t.due) return '';
  const day = t.due === today ? 'hoje' : t.due === addDays(today, 1) ? 'amanhã' : shortDate(t.due);
  return day + (t.time ? ' ' + t.time : '');
}
function tfVisible(t, showDone, cutoff) {
  if (t.done && !(showDone && t.doneAt >= cutoff)) return false;
  const f = S.tfCtx || 'all';
  if (f !== 'all' && themeCtx(t.area) !== f) return false;
  const q = (S.tfQ || '').toLowerCase().trim();
  if (q && !(t.title + ' ' + t.notes + ' ' + ((areaById(t.area) || {}).name || '')).toLowerCase().includes(q)) return false;
  return true;
}
function taskCard(t, today) {
  const a = areaById(t.area);
  const late = t.due && t.due < today && !t.done;
  return `<div class="tcd ${a ? '' : 'nocolor'} ${t.done ? 'done' : ''}" data-act="topen" data-id="${esc(t.id)}" ${a ? `style="--cc:var(--c-${a.color})"` : ''}>
    <button class="ck" data-act="tdone" data-id="${esc(t.id)}" aria-label="${t.done ? 'Voltar a pôr por fazer' : 'Marcar como feita'}"></button>
    <div class="tt">${esc(t.title)}${REP_NAMES[t.repeat] ? ` <span class="rp" title="${REP_NAMES[t.repeat]}">↻</span>` : ''}</div>
    ${t.notes || t.due || t.link || t.prio ? `<div class="mt">${t.notes ? '<span class="ic">📝</span>' : ''}${t.link ? '<span class="chp">🔗</span>' : ''}${t.due ? `<span class="chp ${late ? 'late' : ''}">${late ? 'atrasada · ' : ''}${esc(dueLabel(t, today))}</span>` : ''}${t.prio ? `<span class="prio ${t.prio}">${PRIO_LABEL[t.prio]}</span>` : ''}</div>` : ''}
  </div>`;
}
function tarefasScreen() {
  const today = ymd(), showDone = !!S.tfDone, cutoff = Date.now() - 30 * 864e5;
  const vis = tf.tasks.filter(t => tfVisible(t, showDone, cutoff));
  const open = tf.tasks.filter(t => !t.done), nToday = open.filter(t => t.due && t.due <= today).length, nLate = open.filter(t => t.due && t.due < today).length;
  const f = S.tfCtx || 'all', view = S.tfView || 'first';
  const chip = (id, name, col) => `<button class="chip ${f === id ? 'on' : ''}" data-act="tfctx" data-f="${id}">${col ? `<i class="cdot" style="background:${col}"></i>` : ''}${name}</button>`;
  let body = '';
  if (!tf.tasks.length && !tf.areas.length) {
    body = `<div class="card-box"><b>As tuas tarefas, por temas</b><p class="hint">${Sync.st.connected ? 'Ainda não há tarefas. Cria um tema e põe lá as tarefas — aparecem também nas Tarefas do Zeus do Mac (precisa da versão 0.35 ou mais recente no Mac).' : 'Liga a Drive nas Definições para trazer as Tarefas do Zeus do Mac.'}</p><div class="row-btns"><button class="btn" data-act="tfarea">+ Criar um tema</button></div></div>`;
  } else if (view === 'first') {
    body = firstHTML(vis, today);
  } else if (view === 'cal') {
    body = calHTML(vis);
  } else if (view === 'board') {
    const areas = tf.areas.filter(a => f === 'all' || themeCtx(a.id) === f);
    const cols = areas.map(a => ({ id: a.id, name: a.name, color: a.color }));
    if (vis.some(t => !t.area) || (f === 'all' || f === 'obs')) cols.push({ id: '', name: 'Sem tema', color: '' });
    body = `<div class="board">${cols.map(c => {
      const tt = vis.filter(t => (t.area || '') === c.id).sort((x, y) => (x.done - y.done) || x.order - y.order || x.created - y.created);
      return `<section class="col" ${c.color ? `style="--cc:var(--c-${c.color})"` : ''}>
        <div class="ch"><span class="cd"></span><h2>${esc(c.name)}</h2><span class="n">${tt.filter(t => !t.done).length}</span>${c.id ? `<button class="more" data-act="tfareaedit" data-id="${esc(c.id)}" aria-label="Opções do tema">⋯</button>` : ''}</div>
        <div class="cards2">${tt.map(t => taskCard(t, today)).join('') || '<p class="hint" style="padding:10px 4px">Sem tarefas.</p>'}</div>
        <form class="tadd" data-area="${esc(c.id)}" autocomplete="off"><span>+</span><input class="inp" name="t" enterkeyhint="done" placeholder="Tarefa neste tema" maxlength="300"></form>
      </section>`;
    }).join('')}<div class="newcol"><button class="btn ghost" data-act="tfarea">+ Tema novo</button></div></div>`;
  } else {
    const wk = addDays(today, 7), tom = addDays(today, 1);
    const tasks = vis.filter(t => !t.done).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (a.time || '99').localeCompare(b.time || '99') || PRIO_N(a.prio) - PRIO_N(b.prio));
    const groups = [
      ['Atrasadas', tasks.filter(t => t.due && t.due < today), 'late'],
      ['Hoje', tasks.filter(t => t.due === today), 'today'],
      ['Amanhã', tasks.filter(t => t.due === tom)],
      ['Próximos 7 dias', tasks.filter(t => t.due > tom && t.due <= wk)],
      ['Mais tarde', tasks.filter(t => t.due > wk)],
      ['Sem data', tasks.filter(t => !t.due)]
    ];
    if (showDone) groups.push(['Feitas (últimos 30 dias)', vis.filter(t => t.done)]);
    const row = t => { const a = areaById(t.area); return `<div class="trow ${t.done ? 'done' : ''}" data-act="topen" data-id="${esc(t.id)}"><button class="ck" data-act="tdone" data-id="${esc(t.id)}" aria-label="Feita"></button>
      <div class="tt">${t.time ? `<span class="tm">${esc(t.time)}</span>` : ''}${esc(t.title)}${REP_NAMES[t.repeat] ? ` <span class="rp" title="${REP_NAMES[t.repeat]}">↻</span>` : ''}</div>
      <div class="rm">${a ? `<span class="ar"><i style="background:var(--c-${a.color})"></i>${esc(a.name)}</span>` : ''}${t.prio ? `<span class="prio ${t.prio}">${PRIO_LABEL[t.prio]}</span>` : ''}${t.due && t.due !== today ? `<span>${esc(t.due < today ? 'era para ' + shortDate(t.due) : dueLabel(t, today))}</span>` : ''}</div></div>`; };
    const longToday = new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });
    body = '<div class="tlist">' + groups.map(([name, tt, cls]) => {
      if (cls === 'today') return `<section class="grp today"><div class="today-h"><div><b>Hoje</b><span>${esc(longToday)}</span></div><em>${tt.length ? tt.length + (tt.length === 1 ? ' tarefa' : ' tarefas') : ''}</em></div>${tt.length ? tt.map(row).join('') : '<p class="hint" style="padding:6px 0 10px">Nada marcado para hoje.</p>'}
        <form class="tadd today" data-due="${today}" autocomplete="off"><span>+</span><input class="inp" name="t" enterkeyhint="done" placeholder="Nova tarefa para hoje" maxlength="300"><select name="a" aria-label="Tema"><option value="">Sem tema</option>${tf.areas.map(a => `<option value="${esc(a.id)}" ${a.id === S.tfTodayArea ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></form></section>`;
      return tt.length ? `<section class="grp ${cls || ''}"><div class="sec"><span>${name}</span><span>${tt.length}</span></div>${tt.map(row).join('')}</section>` : '';
    }).join('') + '</div>';
  }
  return `<div class="scr wide">
    <div class="tf-head"><h1>Tarefas</h1><small class="hint">${open.length} por fazer${nToday ? ` · ${nToday} para hoje` : ''}${nLate ? ` · <b class="late">${nLate} atrasada${nLate > 1 ? 's' : ''}</b>` : ''}</small><span class="grow"></span>
      <div class="seg2"><button class="${view === 'first' ? 'on' : ''}" data-act="tfview" data-v="first">Fazer primeiro</button><button class="${view === 'board' ? 'on' : ''}" data-act="tfview" data-v="board">Temas</button><button class="${view === 'list' ? 'on' : ''}" data-act="tfview" data-v="list">Por data</button><button class="${view === 'cal' ? 'on' : ''}" data-act="tfview" data-v="cal">Calendário</button></div></div>
    <div class="chips">${chip('all', 'Todos')}${CTXS.map(k => chip(k, ctxName(k), ctxColor(k))).join('')}<button class="chip ${showDone ? 'on' : ''}" data-act="tfshowdone">Mostrar feitas</button></div>
    <input class="inp" id="tfq" type="search" placeholder="Procurar nas tarefas" value="${esc(S.tfQ || '')}">
    ${body}
  </div>`;
}
/* ---------- Fazer primeiro: fila numerada, ordenada à mão (a mesma do Mac e do Apolo) ---------- */
const fqList = () => tf.tasks.filter(t => !t.done && t.first > 0).sort((a, b) => a.first - b.first || a.created - b.created);
const fqNext = () => tf.tasks.reduce((m, t) => Math.max(m, t.first || 0), 0) + 1;
function fqSet(ids) {
  const now = Date.now(); let n = 0;
  const want = new Set(ids);
  ids.forEach(id => { const t = taskById(id); if (t) { n++; if (t.first !== n) { t.first = n; t.updated = now; } } });
  tf.tasks.filter(t => !t.done && t.first > 0 && !want.has(t.id)).sort((a, b) => a.first - b.first).forEach(t => { n++; if (t.first !== n) { t.first = n; t.updated = now; } });
  saveTarefas(); renderSoon();
}
function firstHTML(vis, today) {
  const visIds = new Set(vis.map(t => t.id));
  const q = fqList().filter(t => visIds.has(t.id)), inQ = new Set(q.map(t => t.id));
  const sug = vis.filter(t => !t.done && !inQ.has(t.id) && (t.prio === 'alta' || (t.due && t.due <= today)))
    .sort((a, b) => PRIO_N(a.prio) - PRIO_N(b.prio) || (a.due || '9').localeCompare(b.due || '9')).slice(0, 12);
  const meta = t => { const a = areaById(t.area), late = t.due && t.due < today; return `${a ? `<span class="ar"><i style="background:var(--c-${a.color})"></i>${esc(a.name)}</span>` : ''}${t.due ? `<span class="${late ? 'late' : ''}">${late ? 'atrasada · ' : ''}${esc(dueLabel(t, today))}</span>` : ''}${t.prio ? `<span class="prio ${t.prio}">${PRIO_LABEL[t.prio]}</span>` : ''}`; };
  const row = (t, i) => { const a = areaById(t.area); return `<div class="fq ${i === 0 ? 'first' : ''} ${a ? '' : 'nocolor'}" data-fq="${esc(t.id)}" ${a ? `style="--cc:var(--c-${a.color})"` : ''}>
    <span class="fg" aria-label="Arrastar para mudar a ordem">⋮⋮</span><span class="fn">${i + 1}</span>
    <button class="ck" data-act="tdone" data-id="${esc(t.id)}" aria-label="Marcar como feita"></button>
    <div class="tt" data-act="topen" data-id="${esc(t.id)}">${esc(t.title)}</div><div class="fm">${meta(t)}</div>
    <span class="fo"><button data-act="fqup" data-id="${esc(t.id)}" aria-label="Subir">↑</button><button data-act="fqdown" data-id="${esc(t.id)}" aria-label="Descer">↓</button><button data-act="fqout" data-id="${esc(t.id)}" aria-label="Tirar da fila">✕</button></span></div>`; };
  return `<div class="fqw"><div class="fqh"><span>FAZER PRIMEIRO · ${q.length}</span><span>${q.length > 1 ? 'arrasta ⋮⋮ ou usa ↑ ↓' : ''}</span></div>
    <div class="fql" id="fql">${q.map(row).join('') || '<p class="hint" style="padding:16px">A fila está vazia. Junta tarefas a partir das sugestões, escreve uma nova aqui em baixo, ou abre uma tarefa e carrega em “Fazer primeiro”.</p>'}</div>
    <form class="tadd fqadd" data-first="1" autocomplete="off"><span>+</span><input class="inp" name="t" enterkeyhint="done" placeholder="Tarefa nova direto para a fila" maxlength="300"></form>
    ${sug.length ? `<div class="fqh sug"><span>SUGESTÕES · HOJE, ATRASADAS E ALTA PRIORIDADE</span><span></span></div><div class="fqs">${sug.map(t => `<div class="fs"><div class="tt" data-act="topen" data-id="${esc(t.id)}">${esc(t.title)}</div><div class="fm">${meta(t)}</div><button class="btn" data-act="fqadd" data-id="${esc(t.id)}">+ Pôr na fila</button></div>`).join('')}</div>` : ''}</div>`;
}
// arrastar pela pega ⋮⋮ (dedo ou rato): a linha segue, abre-se espaço onde vai ficar, a página corre junto às margens
let fqD = null;
document.addEventListener('pointerdown', e => {
  const g = e.target.closest && e.target.closest('.fq .fg'); if (!g) return;
  const row = g.closest('.fq'), list = $('#fql'); if (!list) return;
  e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
  const r = row.getBoundingClientRect(), L0 = list.getBoundingClientRect();
  const ph = document.createElement('div'); ph.className = 'fqph'; ph.style.height = r.height + 'px'; row.before(ph);
  Object.assign(row.style, { position: 'absolute', left: (r.left - L0.left) + 'px', top: (r.top - L0.top) + 'px', width: r.width + 'px', zIndex: 50, pointerEvents: 'none' });
  row.classList.add('dragging');
  fqD = { row, ph, list, id: row.dataset.fq, dy: e.clientY - r.top, y: e.clientY, g }; fqD.timer = setInterval(fqAuto, 30); S.fqDragging = true;
}, true);
function fqPlace(y) {
  const D = fqD; if (!D) return; D.row.style.top = (y - D.dy - D.list.getBoundingClientRect().top) + 'px';
  const rows = [...D.list.querySelectorAll('.fq')].filter(x => x !== D.row); let before = null;
  for (const x of rows) { const r = x.getBoundingClientRect(); if (y < r.top + r.height / 2) { before = x; break; } }
  if (before) { if (D.ph.nextElementSibling !== before) D.list.insertBefore(D.ph, before); } else if (D.list.lastElementChild !== D.ph) D.list.appendChild(D.ph);
  let n = 0; for (const x of D.list.children) { if (x === D.row) continue; n++; const f = (x === D.ph ? D.row : x).querySelector('.fn'); if (f) f.textContent = n; }
}
function fqAuto() {
  const D = fqD; if (!D) return; const sc = D.list.closest('.scr') || document.scrollingElement, r = sc.getBoundingClientRect ? sc.getBoundingClientRect() : { top: 0, bottom: innerHeight }, m = 80;
  const top = Math.max(0, r.top), bot = Math.min(innerHeight, r.bottom);
  let v = 0; if (D.y < top + m) v = -Math.ceil((top + m - D.y) / 5); else if (D.y > bot - m) v = Math.ceil((D.y - (bot - m)) / 5);
  if (v) { sc.scrollTop += v; fqPlace(D.y); }
}
document.addEventListener('pointermove', e => { if (!fqD) return; e.preventDefault(); fqD.y = e.clientY; fqPlace(e.clientY); }, { passive: false });
function fqDrop(cancel) {
  const D = fqD; if (!D) return; fqD = null; S.fqDragging = false; clearInterval(D.timer); S.longAt = Date.now() - 500;
  const ids = []; for (const x of D.list.children) { if (x === D.ph) ids.push(D.id); else if (x !== D.row && x.dataset.fq) ids.push(x.dataset.fq); }
  D.ph.replaceWith(D.row); D.row.classList.remove('dragging'); ['position', 'left', 'top', 'width', 'zIndex', 'pointerEvents'].forEach(k => { D.row.style[k] = ''; });
  if (cancel || ids.join() === fqList().map(t => t.id).filter(id => ids.includes(id)).join()) { render(true); return; }
  fqSet(ids);
}
document.addEventListener('pointerup', () => fqDrop(false));
document.addEventListener('pointercancel', () => fqDrop(true));

/* folha de uma tarefa (por cima) */
function taskSheet() {
  const t = taskById(S.taskOpen); if (!t) return '';
  const a = areaById(t.area), today = ymd(), tom = addDays(today, 1);
  return `<div class="sheet tsheet" role="dialog" aria-label="Tarefa">
    <div class="tsh-h"><span class="bar" style="background:${a ? `var(--c-${a.color})` : 'var(--line2)'}"></span><span>${a ? esc(a.name) : 'Sem tema'}${t.done ? ' · feita' : ''}</span><span class="grow"></span><button class="tb" data-act="sclose" aria-label="Fechar">${I.x}</button></div>
    <textarea class="tsh-title" id="tTitle" rows="2" maxlength="300">${esc(t.title)}</textarea>
    <div class="f"><span>Tema</span><select id="tArea"><option value="">Sem tema</option>${tf.areas.map(x => `<option value="${esc(x.id)}" ${x.id === t.area ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
    <div class="f"><span>Prioridade</span><div class="pseg">${['alta', 'media', 'baixa', ''].map(p => `<button data-act="tprio" data-p="${p}" class="${p || 'none'} ${(t.prio || '') === p ? 'on' : ''}">${p ? PRIO_LABEL[p] : '—'}</button>`).join('')}</div></div>
    <div class="f"><span>Fila</span><div><button class="fqtog ${t.first > 0 && !t.done ? 'on' : ''}" data-act="tfirst">${t.first > 0 && !t.done ? `★ Fazer primeiro · n.º ${fqList().findIndex(x => x.id === t.id) + 1 || '—'}` : '☆ Fazer primeiro'}</button></div></div>
    <div class="f"><span>Data</span><div class="two"><input type="date" id="tDue" value="${esc(t.due)}"><input type="time" id="tTime" value="${esc(t.time)}"></div></div>
    <div class="f"><span>Repetir</span><select id="tRep"><option value="">Não se repete</option>${Object.entries(REP_NAMES).map(([k, l]) => `<option value="${k}" ${t.repeat === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="f"><span></span><div class="qd">${[['', 'Sem data'], [today, 'Hoje'], [tom, 'Amanhã']].map(([v, l]) => `<button data-act="tqd" data-v="${v}" class="${(t.due || '') === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
    ${taskEvLine(t)}
    <textarea class="tsh-notes" id="tNotes" placeholder="Notas…">${esc(t.notes)}</textarea>
    ${taskNoteLinks(t)}
    ${t.link ? `<button class="tsh-link" data-act="openUrl" data-url="${esc(t.link.url)}">🔗 ${esc(t.link.title || t.link.url)}</button>` : ''}
    <p class="hint">${t.created ? 'Criada a ' + new Date(t.created).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' }) : ''}${t.gid ? ' · também no Google Tasks' : ''}</p>
    <div class="row-btns"><button class="btn" data-act="tsheetdone">${t.done ? 'Voltar a pôr por fazer' : '✓ Feita'}</button><span class="grow"></span><button class="btn danger ${S.delArmed === 'task' ? 'armed' : ''}" data-act="tdel">${S.delArmed === 'task' ? 'Apagar mesmo?' : 'Apagar'}</button></div>
  </div>`;
}
function areaSheet() {
  const a = areaById(S.areaOpen); if (!a) return '';
  const k = themeCtx(a.id), fromMac = !!(macCfg().ctxThemes || {})[a.id];
  return `<div class="sheet" role="dialog" aria-label="Tema"><h2>Tema</h2>
    <input class="inp" id="aName" value="${esc(a.name)}" maxlength="60" aria-label="Nome do tema">
    <div class="lbl">Cor</div>
    <div class="aswatch">${TC.COLORS.map(c => `<button class="${a.color === c ? 'on' : ''}" data-act="acolor" data-c="${c}" style="background:var(--c-${c})" aria-label="${T_COLOR_NAMES[c]}"></button>`).join('')}</div>
    <div class="lbl">Contexto</div>
    <div class="chips">${CTXS.map(x => `<button class="chip ${k === x ? 'on' : ''}" data-act="actx" data-k="${x}"><i class="cdot" style="background:${ctxColor(x)}"></i>${esc(ctxName(x))}</button>`).join('')}</div>
    ${fromMac ? '<p class="hint">Escolhido no Zeus do Mac (Definições › Contextos). Mudar aqui só vale para o tablet.</p>' : ''}
    <div class="row-btns"><button class="btn" data-act="sclose">Feito</button><span class="grow"></span><button class="btn danger ${S.delArmed === 'area' ? 'armed' : ''}" data-act="adel">${S.delArmed === 'area' ? 'Apagar? As tarefas ficam sem tema' : 'Apagar o tema'}</button></div>
  </div>`;
}

/* ================= agenda e tarefas de hoje (Apps Script da conta Google do contexto) ================= */
const AG = {};
const agKey = f => f.id || f.url;   // os contextos da mesma conta partilham a agenda
const feedOf = k => { const m = macCfg(); const f = m.ctxs && m.ctxs[k] && m.ctxs[k].feed; return f && f.url && f.key ? f : null; };
function feedUrl(f, params) {
  const u = new URL(f.url);
  Object.entries(params || {}).forEach(([k, v]) => u.searchParams.set(k, v));
  u.searchParams.set('k', f.key);
  return u.toString();
}
async function feedCall(f, params) {
  const txt = await ZN.call('httpGet', { url: feedUrl(f, params) });
  let j = null; try { j = JSON.parse(txt); } catch (e) { throw new Error('A conta Google não respondeu como esperado.'); }
  if (!j.ok) throw new Error(j.error || 'Erro no Apps Script.');
  return j;
}
async function loadAgenda(force) {
  const k = ctxK(), f = feedOf(k); if (!f) return;
  const a = AG[agKey(f)] || (AG[agKey(f)] = {}), date = ymd();
  if (!force && a.data && a.date === date && Date.now() - a.at < 5 * 60 * 1000) return;
  if (a.busy) return;
  a.busy = true;
  try { a.data = await feedCall(f, { date }); a.at = Date.now(); a.date = date; a.err = ''; }
  catch (e) { a.err = e.message; }
  a.busy = false;
  if (S.view === 'home') render();
}
const hhmm = iso => { const d = new Date(iso); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
function agendaHTML() {
  // como no Mac desde a 0.36.11: a página principal mostra só a agenda (as tarefas vivem nas Tarefas)
  const k = ctxK(), f = feedOf(k), a = (f && AG[agKey(f)]) || {}, today = ymd(), now = Date.now();
  const d = f && a.date === today ? a.data : null;
  let ev = '';
  if (!f) ev = `<p class="hint">Ainda não chegou a conta Google de ${esc(ctxName(k))}. No Zeus do Mac: Definições › Página principal › Ligar contas, e no menu dos contextos escolhe a conta de cada um.</p>`;
  else if (!d) ev = `<p class="hint">${a.err ? `<span class="err">${esc(a.err)}</span>` : 'A carregar…'}</p>`;
  else {
    const evs = (d.events || []).slice().sort((x, y) => (y.allDay - x.allDay) || String(x.start).localeCompare(String(y.start)));
    ev = evs.length ? `<ul class="today-list">${evs.map(e => {
      const st = new Date(e.start).getTime(), en = new Date(e.end).getTime();
      const state = e.allDay ? '' : en < now ? 'past' : st <= now ? 'now' : '';
      return `<li class="ev ${state}"><span class="when">${e.allDay ? 'Todo o dia' : hhmm(e.start) + '<small>' + hhmm(e.end) + '</small>'}</span><span class="edot" style="background:${esc(e.color || 'var(--fg)')}"></span><span class="what"><b>${esc(e.title)}</b>${e.location ? `<small>${esc(e.location)}</small>` : ''}</span>${e.meet ? `<button class="tbtn" data-act="ext" data-url="${esc(e.meet)}">Meet</button>` : ''}</li>`;
    }).join('')}</ul>` : '<p class="hint">Nada marcado para hoje.</p>';
  }
  return `<div class="today-grid one" style="--cc:${ctxColor(k)}">
    <section><div class="lbl">Agenda de hoje · ${esc(ctxName(k))}${f ? '<button data-act="agreload" aria-label="Atualizar">↻</button>' : ''}</div>${ev}</section>
  </div>`;
}
/* ================= toques (antes dos de app.js; o que é tratado aqui não segue) ================= */
const TF_ACTS = new Set(['fqup', 'fqdown', 'fqout', 'fqadd', 'tfirst', 'ctx', 'tfview', 'tfctx', 'tfshowdone', 'tfarea', 'tfareaedit', 'topen', 'tdone', 'tprio', 'tqd', 'tsheetdone', 'tdel', 'acolor', 'actx', 'adel', 'agreload', 'ctxmenu', 'ext', 'skin', 'cor']);
function zeus6Click(e) {
  if (Date.now() - (S.longAt || 0) < 800) return false;
  const b = e.target.closest('[data-act]'); if (!b || !TF_ACTS.has(b.dataset.act)) return false;
  // a caixa de uma tarefa dentro de um cartão: marca como feita (não abre a tarefa)
  const act = b.dataset.act;
  if (!['tdel', 'adel'].includes(act)) S.delArmed = null;
  switch (act) {
    case 'ctx': if (S.overlay === 'ctx') S.overlay = null; setCtx(b.dataset.k); if (!S.overlay) render(); break;
    case 'ctxmenu': S.overlay = 'ctx'; render(); break;
    case 'tfview': S.tfView = b.dataset.v; savePrefs(); render(true); break;
    case 'tfctx': S.tfCtx = b.dataset.f; savePrefs(); render(true); break;
    case 'tfshowdone': S.tfDone = !S.tfDone; render(true); break;
    case 'tfarea': { const n = prompt('Nome do tema novo (por exemplo um projeto, um podcast, uma equipa)'); const a = n && areaAdd(n); if (a && S.tfCtx && S.tfCtx !== 'all') { S.themeCtx = Object.assign({}, S.themeCtx, { [a.id]: S.tfCtx }); savePrefs(); } break; }
    case 'tfareaedit': S.areaOpen = b.dataset.id; S.overlay = 'area'; render(); break;
    case 'topen': S.taskOpen = b.dataset.id; S.overlay = 'task'; render(); break;
    case 'tdone': { const t = taskById(b.dataset.id); if (t) taskDone(t.id, !t.done); break; }
    case 'tprio': {
      const t = taskById(S.taskOpen), was = t ? PRIO_N(t.prio) : 3;
      taskSet(S.taskOpen, { prio: b.dataset.p });
      if (t && PRIO_N(t.prio) < was) {   // ao subir a prioridade, a tarefa passa para cima das de prioridade mais baixa
        const l = tf.tasks.filter(z => (z.area || '') === (t.area || '') && !z.done && z !== t).sort((a, c) => (a.order || 0) - (c.order || 0) || a.created - c.created);
        let i = l.findIndex(z => PRIO_N(z.prio) > PRIO_N(t.prio)); if (i < 0) i = l.length;
        l.splice(i, 0, t); l.forEach((z, k) => { z.order = k + 1; z.updated = Date.now(); }); saveTarefas();
      }
      render(true); break;
    }
    case 'tfirst': { const t = taskById(S.taskOpen); if (t) { taskSet(t.id, { first: t.first > 0 ? 0 : fqNext() }); render(true); } break; }
    case 'fqadd': taskSet(b.dataset.id, { first: fqNext() }); toast('Na fila “Fazer primeiro”'); break;
    case 'fqout': taskSet(b.dataset.id, { first: 0 }); break;
    case 'fqup': case 'fqdown': { const ids = fqList().map(t => t.id), i = ids.indexOf(b.dataset.id), j = i + (act === 'fqup' ? -1 : 1); if (i < 0 || j < 0 || j >= ids.length) break; ids.splice(i, 1); ids.splice(j, 0, b.dataset.id); fqSet(ids); break; }
    case 'tqd': taskSet(S.taskOpen, { due: b.dataset.v, time: b.dataset.v ? (taskById(S.taskOpen) || {}).time || '' : '' }); render(true); break;
    case 'tsheetdone': { const t = taskById(S.taskOpen); if (t) { flushTaskSheet(); taskDone(t.id, !t.done); S.overlay = null; S.taskOpen = null; render(); } break; }
    case 'tdel': if (S.delArmed !== 'task') { S.delArmed = 'task'; render(true); setTimeout(() => { if (S.delArmed === 'task') { S.delArmed = null; render(true); } }, 4000); } else { S.delArmed = null; taskDel(S.taskOpen); S.overlay = null; S.taskOpen = null; render(); toast('Tarefa apagada'); } break;
    case 'acolor': { const a = areaById(S.areaOpen); if (a) { a.color = b.dataset.c; a.updated = Date.now(); saveTarefas(); render(true); } break; }
    case 'actx': S.themeCtx = Object.assign({}, S.themeCtx, { [S.areaOpen]: b.dataset.k }); savePrefs(); render(true); break;
    case 'adel': if (S.delArmed !== 'area') { S.delArmed = 'area'; render(true); setTimeout(() => { if (S.delArmed === 'area') { S.delArmed = null; render(true); } }, 4000); } else { S.delArmed = null; areaDel(S.areaOpen); S.overlay = null; S.areaOpen = null; render(); toast('Tema apagado'); } break;
    case 'agreload': loadAgenda(true); toast('A atualizar a agenda…'); break;
    case 'ext': ZN.call('openExternal', { url: b.dataset.url }); break;
    case 'skin': S.skinPref = b.dataset.v; savePrefs(); render(true); break;
    case 'cor': S.corPref = b.dataset.v; savePrefs(); render(true); break;
  }
  return true;
}
// o que se escreve na folha da tarefa / do tema passa para a tarefa (sem esperar pelo "Feito")
function flushTaskSheet() {
  const t = taskById(S.taskOpen);
  if (t && S.overlay === 'task') {
    const ti = $('#tTitle'), no = $('#tNotes');
    const p = {};
    if (ti && ti.value.trim() && ti.value.trim() !== t.title) p.title = ti.value.trim().slice(0, 300);
    if (no && no.value !== t.notes) p.notes = no.value.slice(0, 4000);
    if (Object.keys(p).length) taskSet(t.id, p);
  }
  const a = areaById(S.areaOpen);
  if (a && S.overlay === 'area') { const n = $('#aName'); if (n && n.value.trim() && n.value.trim() !== a.name) { a.name = n.value.trim().slice(0, 60); a.updated = Date.now(); saveTarefas(); } }
}
document.addEventListener('input', e => {
  if (['tTitle', 'tNotes', 'aName'].includes(e.target.id)) { clearTimeout(flushTaskSheet.t); flushTaskSheet.t = setTimeout(flushTaskSheet, 700); }
  if (e.target.id === 'tfq') { S.tfQ = e.target.value; clearTimeout(document.tfqT); document.tfqT = setTimeout(() => { const pos = e.target.selectionStart; render(true); const z = $('#tfq'); if (z) { z.focus(); z.setSelectionRange(pos, pos); } }, 250); }
});
document.addEventListener('change', e => {
  const id = e.target.id;
  if (id === 'tArea') taskSet(S.taskOpen, { area: e.target.value });
  else if (id === 'tDue') taskSet(S.taskOpen, { due: e.target.value });
  else if (id === 'tRep') { const t = taskById(S.taskOpen); taskSet(S.taskOpen, { repeat: e.target.value, due: t && !t.due && e.target.value ? ymd() : (t || {}).due }); if (e.target.value) toast(`${REP_NAMES[e.target.value]}: quando a marcares como feita, aparece a seguinte.`); }
  else if (id === 'tTime') taskSet(S.taskOpen, { time: e.target.value, due: (taskById(S.taskOpen) || {}).due || (e.target.value ? ymd() : '') });
  else if (e.target.closest('form.tadd.today') && e.target.name === 'a') S.tfTodayArea = e.target.value;
  else return;
  if (S.overlay === 'task') render(true);
});
document.addEventListener('submit', e => {
  const fm = e.target.closest('form.tadd'); if (!fm) return;
  e.preventDefault(); e.stopImmediatePropagation();
  const inp = fm.querySelector('input[name="t"]'), v = inp.value.trim(); if (!v) return;
  const sel = fm.querySelector('select[name="a"]');
  const area = sel ? sel.value : (fm.dataset.area || '');
  taskAdd(v, Object.assign({ area, due: fm.dataset.due || '' }, fm.dataset.first ? { first: fqNext() } : {}));
  inp.value = '';
  // continua a escrever a seguinte no mesmo sítio
  const key = fm.dataset.first ? '[data-first]' : fm.dataset.due ? '[data-due]' : `[data-area="${CSS.escape(area)}"]`;
  setTimeout(() => { render(true); const n = document.querySelector(`form.tadd${key} input[name="t"]`); if (n) n.focus(); }, 30);
}, true);

/* ================= definições: estilo ================= */
function skinSettingsHTML() {
  const p = S.skinPref || 'mac', c = S.corPref || 'mac', m = macCfg();
  const macTxt = m.skin ? (m.skin === 'olimpo' || ctxSkin(ctxK()) ? `Olimpo · ${SKIN_CORES[olimpoCorMac()][0]}` : 'Clássico') : 'ainda não chegou do Mac';
  const opt = (v, l) => `<button class="chip ${p === v ? 'on' : ''}" data-act="skin" data-v="${v}">${l}</button>`;
  return `<div class="card-box"><div class="lbl">Estilo</div>
    <div class="chips">${opt('mac', 'Igual ao Mac')}${opt('classico', 'Clássico')}${opt('olimpo', 'Olimpo')}</div>
    <p class="hint">${p === 'mac' ? 'O mesmo estilo do Zeus do Mac (agora: ' + esc(macTxt) + '). Com o layout simples, cada contexto pode ter a sua cor.' : p === 'olimpo' ? 'Fundo escuro com luzes de cor, como o Olimpo.' : 'Branco e preto.'}</p>
    ${olimpoOn() ? `<div class="lbl">Cor do Olimpo</div><div class="chips"><button class="chip ${c === 'mac' ? 'on' : ''}" data-act="cor" data-v="mac">Igual ao Mac</button>${Object.entries(SKIN_CORES).map(([k, [n, , ac]]) => `<button class="chip ${c === k ? 'on' : ''}" data-act="cor" data-v="${k}"><i class="cdot" style="background:rgb(${ac})"></i>${n}</button>`).join('')}</div>` : ''}
  </div>`;
}
const olimpoCorMac = () => { const c = ctxSkin(ctxK()) || macCfg().skinCor; return SKIN_CORES[c] ? c : 'oceano'; };
