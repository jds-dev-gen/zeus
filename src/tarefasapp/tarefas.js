/* Tarefas do Zeus — temas (como no Apolo), cartões, arrastar entre temas, painel de cada tarefa.
   Os dados são os mesmos do MacGyver (processo principal); esta página só mostra e pede alterações. */
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fold = t => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const COLOR_NAMES = { ouro: 'Ouro', salva: 'Salva', azul: 'Azul', rosa: 'Rosa', lavanda: 'Lavanda', terracota: 'Terracota', petroleo: 'Petróleo', grafite: 'Grafite' };
const PRIO_LABEL = { alta: 'ALTA', media: 'MÉDIA', baixa: 'BAIXA' };
const REP_NAMES = { dia: 'Todos os dias', semana: 'Todas as semanas', mes: 'Todos os meses', ano: 'Todos os anos' };
const REP_SHORT = { dia: 'diária', semana: 'semanal', mes: 'mensal', ano: 'anual' };

let S = null;
let view = 'board';
let showDone = false;
let openId = null;
let dragging = null;
try { view = localStorage.getItem('tarefas.view') || 'board'; showDone = localStorage.getItem('tarefas.done') === '1'; } catch (e) { /* ok */ }

/* ---------- dados ---------- */
let loading = null;
async function load(force) {
  if (loading && !force) return loading;
  loading = TF.state(!!force).then(s => {
    S = s;
    document.documentElement.dataset.theme = s.dark ? 'dark' : 'light';
    // se estiver a escrever (tarefa nova, nome, notas…), não redesenha agora — senão o texto a meio desaparece; redesenha ao sair da caixa
    if (!dragging && !fqDrag) { if (!force && typingNow()) pendingRender = true; else { pendingRender = false; render(); } }
    return s;
  }).finally(() => { loading = null; });
  return loading;
}
let pendingRender = false;
function typingNow() {
  const a = document.activeElement; if (!a || !a.closest || !(a.closest('#stage') || a.closest('#drawer'))) return false;
  if (a.isContentEditable) return true;
  return (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !/^(checkbox|radio|date|button)$/.test(a.type))) && !!a.value.trim();
}
document.addEventListener('focusout', () => setTimeout(() => { if (pendingRender && !typingNow() && !dragging) { pendingRender = false; render(); } }, 80));
let chT = null;
TF.onChanged(() => { clearTimeout(chT); chT = setTimeout(() => load(), 200); });
TF.onTheme(d => { document.documentElement.dataset.theme = d ? 'dark' : 'light'; });
const allTasks = () => S.tasks.concat(showDone ? S.done : []);
const byId = id => S.tasks.find(t => t.id === id) || S.done.find(t => t.id === id);
const areaById = id => S.areas.find(a => a.id === id);
function matches(t) {
  const q = fold($('#q').value).split(/\s+/).filter(Boolean);
  if (!q.length) return true;
  const hay = fold(t.title + ' ' + t.notes + ' ' + (areaById(t.area) || {}).name);
  return q.every(w => hay.includes(w));
}

/* ---------- datas ---------- */
const dParts = s => { const [y, m, d] = s.split('-').map(Number); return { y, m, d }; };
function shortDate(s) { const p = dParts(s); return `${p.d} ${MES[p.m - 1]}`; }
function dueLabel(t) {
  if (!t.due) return '';
  const day = t.due === S.today ? 'hoje' : t.due === S.tomorrow ? 'amanhã' : shortDate(t.due);
  return day + (t.time ? ' ' + t.time : '');
}
function createdLabel(t) { if (!t.created) return ''; const d = new Date(t.created); return `de ${d.getDate()} ${MES[d.getMonth()]}`; }

/* ---------- desenhar ---------- */
// ao redesenhar, a caixa onde se está a escrever (tarefa nova num tema ou em Hoje) mantém o texto, o cursor e o foco
function render() {
  const a = document.activeElement, st = $('#stage');
  const key = a && st && st.contains(a) && a.tagName === 'INPUT' ? ['data-addin', 'data-todayadd'].find(k => a.hasAttribute(k)) : null;
  const keep = key ? { sel: `[${key}${key === 'data-addin' ? `="${CSS.escape(a.getAttribute(key))}"` : ''}]`, v: a.value, s: a.selectionStart, e: a.selectionEnd } : null;
  renderInner();
  if (keep) { const n = st.querySelector(keep.sel); if (n) { if (keep.v && !n.value) n.value = keep.v; n.focus({ preventScroll: true }); try { n.setSelectionRange(keep.s, keep.e); } catch (x) { /* ok */ } } }
}
function renderInner() {
  if (!S) return;
  const open = S.tasks.length, late = S.tasks.filter(t => t.overdue).length, today = S.tasks.filter(t => t.due && t.due <= S.today).length;
  $('#count').innerHTML = `${open} por fazer${today ? ` · ${today} para hoje` : ''}${late ? ` · <span class="late">${late} atrasada${late > 1 ? 's' : ''}</span>` : ''}`;
  document.querySelectorAll('#views button').forEach(b => b.classList.toggle('on', b.dataset.view === view));
  $('#showDone').checked = showDone;
  $('#addArea').hidden = view !== 'board';
  if (!S.areas.length && !S.tasks.length && !S.done.length) { renderWelcome(); renderDrawer(); return; }
  if (view !== 'net') stopNet();
  if (view === 'board') renderBoard(); else if (view === 'first') renderFirst(); else if (view === 'cal') renderCal(); else if (view === 'net') renderNet(); else renderList();
  renderDrawer();
}
function renderWelcome() {
  $('#stage').innerHTML = `<div class="welcome"><h2>As tuas tarefas, por temas</h2>
    <p>Cria um tema para cada área (por exemplo um projeto, um podcast, uma equipa) e põe lá as tarefas. O MacGyver vê e mexe nas mesmas tarefas: pede-lhe para criar, arrumar ou lembrar-te delas.</p>
    <p>Para trazer as tarefas do Apolo: abre o Diário do Apolo no Zeus e pede ao MacGyver <b>“passa estas tarefas para as Tarefas”</b>.</p>
    <div class="row2"><button class="btn" type="button" data-firstarea>+ Criar o primeiro tema</button><button class="btn mg" type="button" data-mg><span class="dot"></span>Abrir o MacGyver</button></div></div>`;
}
const PRIO_SIGN = { alta: '!!', media: '!', baixa: '↓' };
const prioSign = p => p ? `<span class="psg ${p}" title="Prioridade ${PRIO_LABEL[p].toLowerCase()}">${PRIO_SIGN[p] || ''}</span>` : '';
function cardHTML(t) {
  const a = areaById(t.area);
  const color = a ? `var(--c-${a.color})` : '';
  const bits = [];
  if (t.notes) bits.push('<span class="ic" title="Tem notas">📝</span>');
  if (t.link) bits.push(t.link.kind === 'email' ? `<button class="chip lk" type="button" data-openlink title="Abrir o email">✉ email</button>` : `<button class="chip lk" type="button" data-openlink title="${esc(t.link.url)}">🔗 abrir</button>`);
  if (t.origin === 'google') bits.push('<span class="chip g" title="Do Google Tasks — arrasta para um tema para a arrumar aqui">Google</span>');
  if (REP_NAMES[t.repeat]) bits.push(`<span class="chip rep" title="${REP_NAMES[t.repeat]}">↻ ${REP_SHORT[t.repeat]}</span>`);
  if (t.due) bits.unshift(`<span class="chip ${t.overdue && !t.done ? 'late' : t.due === S.today ? 'today' : ''}" title="${t.overdue ? 'Atrasada' : 'Data'}">${t.overdue && !t.done ? 'Atrasada · ' : ''}${esc(dueLabel(t))}</span>`);
  if (t.prio) bits.push(prioSign(t.prio));
  return `<div class="card ${a ? '' : 'nocolor'} ${t.done ? 'done' : ''} ${t.prio ? 'p-' + t.prio : ''}" data-id="${esc(t.id)}" ${color ? `style="--cc:${color}"` : ''}>
    <button class="ck" type="button" data-ck title="${t.done ? 'Voltar a pôr por fazer' : 'Feita'}" aria-label="Feita"></button>
    <div class="tt">${esc(t.title)}</div><button class="qf ${+t.first > 0 ? 'on' : ''}" type="button" data-qf title="${+t.first > 0 ? 'Tirar de Fazer primeiro' : 'Pôr em Fazer primeiro'}" aria-label="Fazer primeiro">${+t.first > 0 ? '★' : '☆'}</button>
    ${bits.length ? `<div class="mt">${bits.join('')}</div>` : ''}
  </div>`;
}
function colTasks(areaId) {
  // manda a ordem que se arrastou (ao dar prioridade, a tarefa sobe por cima das de prioridade mais baixa)
  const open = S.tasks.filter(t => (t.area || '') === areaId && matches(t)).sort((a, b) => (a.order || 0) - (b.order || 0) || (a.created || 0) - (b.created || 0));
  const done = showDone ? S.done.filter(t => (t.area || '') === areaId && matches(t)) : [];
  return open.concat(done);
}
function renderBoard() {
  const cols = S.areas.map(a => ({ id: a.id, name: a.name, color: a.color }));
  if (S.tasks.some(t => !t.area) || (showDone && S.done.some(t => !t.area)) || !cols.length) cols.push({ id: '', name: 'Sem tema', color: '' });
  let h = `<div class="board" id="board" data-n="${cols.length + 1}">`;
  for (const c of cols) {
    const tt = colTasks(c.id), n = tt.filter(t => !t.done).length;
    h += `<section class="col" data-area="${esc(c.id)}" style="--cdc:${c.color ? `var(--c-${c.color})` : 'var(--line2)'}">
      <div class="ch"><span class="cd" style="background:${c.color ? `var(--c-${c.color})` : 'var(--line2)'}"></span><h2 title="${esc(c.name)}">${esc(c.name)}</h2><span class="n">${n}</span>${c.id ? `<button class="more" type="button" data-amenu="${esc(c.id)}" title="Opções do tema" aria-label="Opções do tema">⋯</button>` : ''}</div>
      <div class="cards">${tt.map(cardHTML).join('') || `<div class="empty-col">${$('#q').value ? 'Nada com essas palavras.' : 'Sem tarefas.'}</div>`}</div>
      <label class="add"><span>+</span><input data-addin="${esc(c.id)}" placeholder="Tarefa neste tema" maxlength="300"><select class="adue" data-adue title="Data da tarefa" aria-label="Data da tarefa"><option value="">Sem data</option><option value="today">Hoje</option><option value="tomorrow">Amanhã</option><option value="pick">Outro dia…</option></select><input class="apick" type="date" data-apick hidden></label>
    </section>`;
  }
  h += `<div class="newcol" id="newcol"><button type="button" data-newarea>+ Tema novo</button></div></div>`;
  const sy = $('#stage').scrollTop;
  $('#stage').innerHTML = h;
  fitCols();
  $('#stage').scrollTop = sy;
}
/* ---------- calendário (mês) ---------- */
let calMonth = null;   // 'AAAA-MM'
let calEvents = [], calEvKey = '';
const WDS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const ymdOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
/* vistas do calendário: Mês, Semana e Dia (fica lembrada) */
/* calendários da Google a mostrar: cada um liga/desliga (fica lembrado) */
let calHide = new Set(), calLabels = [];
try { calHide = new Set(JSON.parse(localStorage.getItem('tarefas.calhide') || '[]')); calLabels = JSON.parse(localStorage.getItem('tarefas.callabels') || '[]'); } catch (e) { /* ok */ }
function noteLabels(evs) { let ch = false; for (const e of evs) if (e.label && !calLabels.includes(e.label)) { calLabels.push(e.label); ch = true; } if (ch) { calLabels.sort((a, b) => a.localeCompare(b, 'pt')); try { localStorage.setItem('tarefas.callabels', JSON.stringify(calLabels)); } catch (e) { /* ok */ } } }
const CAL_DOT = ['#4f8ef7', '#e8915a', '#5bb37f', '#b07ce8', '#e2b93b'];
const calColor = l => CAL_DOT[Math.max(0, calLabels.indexOf(l)) % CAL_DOT.length];
let calMode = 'month', calDay = null;   // calDay: 'AAAA-MM-DD' (semana/dia)
try { calMode = localStorage.getItem('tarefas.calmode') || 'month'; } catch (e) { /* ok */ }
const WDL = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const dOf = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
const addD = (k, n) => { const d = dOf(k); d.setDate(d.getDate() + n); return ymdOf(d); };
function calGrid() {
  if (calMode !== 'month') {
    if (!calDay) calDay = S.today;
    let start = dOf(calDay);
    if (calMode === 'week') start.setDate(start.getDate() - ((start.getDay() + 6) % 7));
    const n = calMode === 'week' ? 7 : 1, days = [];
    for (let i = 0; i < n; i++) { const d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
    return { y: start.getFullYear(), m: start.getMonth() + 1, days };
  }
  const [y, m] = calMonth.split('-').map(Number);
  const first = new Date(y, m - 1, 1, 12);
  const start = new Date(first); start.setDate(1 - ((first.getDay() + 6) % 7));   // segunda-feira
  const days = [];
  for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); days.push(d); }
  while (days.length > 35 && days[days.length - 7].getMonth() !== m - 1) days.splice(days.length - 7, 7);
  return { y, m, days };
}
async function loadCalEvents() {
  const { days } = calGrid();
  const from = ymdOf(days[0]), n = days.length, key = from + '/' + n;
  if (key === calEvKey) return;
  calEvKey = key; calEvents = [];
  const ev = await TF.events(from, Math.min(31, n)).catch(() => []);
  const ev2 = n > 31 ? await TF.events(ymdOf(days[31]), n - 31).catch(() => []) : [];
  if (calEvKey !== key) return;
  const seen = new Set();
  calEvents = (ev || []).concat(ev2 || []).filter(e => { const k = e.id + '@' + e.start; if (seen.has(k)) return false; seen.add(k); return true; });
  if (view === 'cal' && !dragging) renderCal();
}
function renderCal() {
  if (!calMonth) calMonth = S.today.slice(0, 7);
  const { y, m, days } = calGrid();
  const tasks = S.tasks.filter(matches).concat(showDone ? S.done.filter(matches) : []);
  const byDay = {};
  for (const t of tasks) if (t.due) (byDay[t.due] = byDay[t.due] || []).push(t);
  const evDay = {};
  noteLabels(calEvents);
  const mineEv = new Set(S.tasks.filter(t => t.ev && t.ev.id).map(t => t.ev.id));
  for (const e of calEvents.filter(e => !calHide.has(e.label) && !mineEv.has(e.id))) { const d = ymdOf(new Date(e.start)); (evDay[d] = evDay[d] || []).push(e); }
  const nodate = S.tasks.filter(t => !t.due && matches(t));
  const seg = `<span class="cseg">${[['month', 'Mês'], ['week', 'Semana'], ['day', 'Dia']].map(([k, n]) => `<button type="button" data-cmode="${k}" class="${calMode === k ? 'on' : ''}">${n}</button>`).join('')}</span>`;
  const ttl = calMode === 'month' ? `${MESES[m - 1]} ${y}` : calMode === 'day' ? `${WDL[days[0].getDay()]}, ${days[0].getDate()} de ${MESES[days[0].getMonth()]}` : (() => { const a = days[0], b = days[6]; return a.getMonth() === b.getMonth() ? `${a.getDate()} – ${b.getDate()} ${MES[b.getMonth()]} ${b.getFullYear()}` : `${a.getDate()} ${MES[a.getMonth()]} – ${b.getDate()} ${MES[b.getMonth()]} ${b.getFullYear()}`; })();
  const what = calMode === 'month' ? 'Mês' : calMode === 'week' ? 'Semana' : 'Dia';
  const head = `<div class="calhead"><button class="ib" type="button" data-cal="-1" aria-label="${what} anterior">‹</button><h2 class="${calMode}">${ttl}</h2><button class="ib" type="button" data-cal="1" aria-label="${what} seguinte">›</button><button class="btn" type="button" data-cal="0">Hoje</button>${seg}${calLabels.length ? `<span class="ccals" title="Calendários da Google a mostrar">${calLabels.map(l => `<button type="button" data-calsrc="${esc(l)}" class="${calHide.has(l) ? 'off' : ''}" title="${calHide.has(l) ? 'Mostrar' : 'Esconder'} o calendário ${esc(l)}"><i style="background:${calColor(l)}"></i>${esc(l)}</button>`).join('')}</span>` : ''}<span class="spacer"></span><small>${calMode === 'month' ? 'Arrasta uma tarefa para outro dia para mudar a data · clica num dia para criar' : 'Arrasta uma tarefa para outra hora ou dia · clica numa hora para criar'}</small></div>`;
  const side = `<aside class="nodate" data-date=""><h3>Sem data <span>${nodate.length}</span></h3><p>Arrasta para um dia do calendário.</p>${nodate.map(t => { const a = areaById(t.area); return `<div class="ct ${a ? '' : 'nocolor'}" data-id="${esc(t.id)}" style="${a ? `background:var(--c-${a.color})` : ''}"><span class="ck" data-ck></span><span class="cx">${esc(t.title)}</span><button class="qf ${+t.first > 0 ? 'on' : ''}" type="button" data-qf title="${+t.first > 0 ? 'Tirar de Fazer primeiro' : 'Pôr em Fazer primeiro'}" aria-label="Fazer primeiro">${+t.first > 0 ? '★' : '☆'}</button></div>`; }).join('') || '<p class="empty-col">Todas as tarefas têm data.</p>'}</aside>`;
  if (calMode !== 'month') { renderTimeGrid(days, byDay, evDay, head, side); loadCalEvents(); return; }
  let h = `<div class="cal"><div class="calmain">
    ${head}
    <div class="calgrid" style="grid-template-rows: auto repeat(${days.length / 7}, minmax(108px, 1fr))">${WDS.map(w => `<div class="wd">${w}</div>`).join('')}`;
  for (const d of days) {
    const k = ymdOf(d), inM = d.getMonth() === m - 1, tt = (byDay[k] || []).sort((a, b) => (a.done - b.done) || (a.time || '99').localeCompare(b.time || '99')), ee = evDay[k] || [];
    const items = ee.slice(0, 2).map(e => `<div class="cev" style="border-left:3px solid ${calColor(e.label)}" title="${esc(e.title)} — ${esc(e.label)}">${e.allDay ? '' : `<b>${esc(new Date(e.start).toTimeString().slice(0, 5))}</b>`}${esc(e.title)}</div>`).join('') + (ee.length > 2 ? `<div class="cev more">+${ee.length - 2} na agenda</div>` : '')
      + tt.slice(0, 5).map(t => { const a = areaById(t.area); return `<div class="ct ${t.done ? 'done' : ''} ${t.overdue && !t.done ? 'late' : ''} ${a ? '' : 'nocolor'}" data-id="${esc(t.id)}" style="${a ? `background:var(--c-${a.color})` : ''}" title="${esc(t.title)}"><span class="ck" data-ck></span><span class="cx">${t.time ? `<b>${esc(t.time)}</b> ` : ''}${esc(t.title)}</span>${t.prio === 'alta' ? '<i class="pa"></i>' : ''}<button class="qf ${+t.first > 0 ? 'on' : ''}" type="button" data-qf title="${+t.first > 0 ? 'Tirar de Fazer primeiro' : 'Pôr em Fazer primeiro'}" aria-label="Fazer primeiro">${+t.first > 0 ? '★' : '☆'}</button></div>`; }).join('')
      + (tt.length > 5 ? `<div class="cev more" data-daymore="${k}">+${tt.length - 5} tarefas</div>` : '');
    h += `<div class="day ${inM ? '' : 'out'} ${k === S.today ? 'today' : ''} ${k < S.today ? 'past' : ''}" data-date="${k}"><div class="dn">${d.getDate() === 1 ? d.getDate() + ' ' + MES[d.getMonth()] : d.getDate()}</div><div class="dl">${items}</div></div>`;
  }
  h += `</div></div>${side}</div>`;
  $('#stage').innerHTML = h;
  loadCalEvents();
}
/* vista de Semana / Dia: grelha de horas como no Google Calendar */
const HH = 46;   // altura de uma hora, em px
const hm2m = t => { const [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); };
const m2hm = n => String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
let tgScroll = null;
function lanes(items) {   // arruma os blocos que se sobrepõem lado a lado
  items.sort((a, b) => a.s - b.s || b.e - a.e);
  let group = [], end = -1;
  const flush = () => { const cols = []; for (const it of group) { let c = cols.findIndex(e => e <= it.s); if (c < 0) { c = cols.length; cols.push(0); } cols[c] = it.e; it.col = c; } group.forEach(it => { it.ncol = cols.length; }); group = []; };
  for (const it of items) { if (it.s >= end && group.length) { flush(); end = -1; } group.push(it); end = Math.max(end, it.e); }
  if (group.length) flush();
  return items;
}
function renderTimeGrid(days, byDay, evDay, head, side) {
  const nowM = (() => { const n = new Date(); return n.getHours() * 60 + n.getMinutes(); })();
  const chip = (t, extra = '', style = '') => { const a = areaById(t.area); return `<div class="ct ${t.done ? 'done' : ''} ${t.overdue && !t.done ? 'late' : ''} ${a ? '' : 'nocolor'} ${extra}" data-id="${esc(t.id)}" style="${a ? `background:var(--c-${a.color});` : ''}${style}" title="${esc(t.title)}"><span class="ck" data-ck></span><span class="cx">${t.ev ? '📅 ' : ''}${t.time && !extra ? `<b>${esc(t.time)}</b> ` : ''}${esc(t.title)}</span>${t.prio === 'alta' ? '<i class="pa"></i>' : ''}<button class="qf ${+t.first > 0 ? 'on' : ''}" type="button" data-qf title="${+t.first > 0 ? 'Tirar de Fazer primeiro' : 'Pôr em Fazer primeiro'}" aria-label="Fazer primeiro">${+t.first > 0 ? '★' : '☆'}</button></div>`; };
  let h = `<div class="cal"><div class="calmain">${head}<div class="tg ${calMode}" style="--n:${days.length};--hh:${HH}px">`;
  h += `<div class="tgrow tghead"><div class="tgaxis"></div>${days.map(d => { const k = ymdOf(d); return `<div class="tgdh ${k === S.today ? 'today' : ''} ${k < S.today ? 'past' : ''}" data-goday="${k}" title="Ver este dia"><span>${WDS[(d.getDay() + 6) % 7]}</span><b>${d.getDate()}</b></div>`; }).join('')}</div>`;
  h += `<div class="tgrow tgall"><div class="tgaxis">dia todo</div>${days.map(d => { const k = ymdOf(d); const tt = (byDay[k] || []).filter(t => !t.time).sort((a, b) => a.done - b.done); const ee = (evDay[k] || []).filter(e => e.allDay); return `<div class="tgallc" data-date="${k}" data-allday><div class="dl">${ee.map(e => `<div class="cev" style="border-left:3px solid ${calColor(e.label)}" title="${esc(e.title)} — ${esc(e.label)}">${esc(e.title)}</div>`).join('')}${tt.map(t => chip(t)).join('')}</div></div>`; }).join('')}</div>`;
  h += `<div class="tgbody" id="tgbody"><div class="tgrow tggrid"><div class="tgaxis tghours">${Array.from({ length: 24 }, (_, i) => `<span style="top:${i * HH}px">${i ? String(i).padStart(2, '0') + ':00' : ''}</span>`).join('')}</div>`;
  for (const d of days) {
    const k = ymdOf(d);
    const items = [];
    for (const e of (evDay[k] || []).filter(e => !e.allDay)) { const st = new Date(e.start), en = e.end ? new Date(e.end) : new Date(+st + 3600e3); const s = st.getHours() * 60 + st.getMinutes(); let en2 = ymdOf(en) !== k ? 24 * 60 : en.getHours() * 60 + en.getMinutes(); if (en2 <= s) en2 = s + 30; items.push({ kind: 'ev', evt: e, s, e: Math.max(en2, s + 20) }); }
    for (const t of (byDay[k] || []).filter(t => t.time)) { const s = hm2m(t.time); items.push({ kind: 't', t, s, e: s + (t.ev ? Math.max(30, t.ev.dur || 60) : 30) }); }
    lanes(items);
    h += `<div class="tgcol ${k === S.today ? 'today' : ''} ${k < S.today ? 'past' : ''}" data-date="${k}" data-tgcol>`;
    for (const it of items) {
      const top = it.s * HH / 60, ht = Math.max(18, (it.e - it.s) * HH / 60 - 2), w = 100 / it.ncol, left = it.col * w;
      const pos = `top:${top}px;height:${ht}px;left:calc(${left}% + 2px);width:calc(${w}% - 4px)`;
      h += it.kind === 'ev'
        ? `<div class="tgev" style="${pos};border-left-color:${calColor(it.evt.label)}" title="${esc(it.evt.title)} — ${esc(it.evt.label)}"><b>${esc(m2hm(it.s))}</b> ${esc(it.evt.title)}</div>`
        : chip(it.t, 'tgt', pos + ';position:absolute');
    }
    if (k === S.today) h += `<div class="tgnow" style="top:${nowM * HH / 60}px"></div>`;
    h += `</div>`;
  }
  h += `</div></div></div></div>${side}</div>`;
  const prev = $('#tgbody') ? $('#tgbody').scrollTop : null;
  $('#stage').innerHTML = h;
  const b = $('#tgbody');
  if (b) b.scrollTop = tgScroll != null ? tgScroll : prev != null ? prev : Math.max(0, (days.some(d => ymdOf(d) === S.today) ? nowM - 90 : 8 * 60) * HH / 60);
  tgScroll = null;
}
function tgQuickAdd(col, y) {
  if (col.querySelector('.qadd')) return;
  const r = col.getBoundingClientRect();
  const min = Math.max(0, Math.min(23 * 60 + 30, Math.floor((y - r.top) / HH * 2) * 30));
  const i = document.createElement('input'); i.className = 'qadd tgq'; i.placeholder = `Nova tarefa às ${m2hm(min)}…`; i.maxLength = 300;
  i.style.top = (min * HH / 60) + 'px';
  col.appendChild(i); i.focus();
  i.addEventListener('keydown', async e => {
    if (e.key === 'Escape') { i.remove(); return; }
    if (e.key === 'Enter' && i.value.trim()) { const title = i.value.trim(); i.remove(); tgScroll = $('#tgbody') ? $('#tgbody').scrollTop : null; const rr = await TF.add({ title, due: col.dataset.date, time: m2hm(min) }); if (rr && rr.ok === false) toast(rr.error); load(); }
  });
  i.addEventListener('blur', () => setTimeout(() => i.remove(), 150));
}
function calQuickAdd(dayEl) {
  if (dayEl.querySelector('.qadd')) return;
  const i = document.createElement('input'); i.className = 'qadd'; i.placeholder = 'Nova tarefa…'; i.maxLength = 300;
  dayEl.querySelector('.dl').appendChild(i); i.focus();
  i.addEventListener('keydown', async e => {
    if (e.key === 'Escape') { i.remove(); return; }
    if (e.key === 'Enter' && i.value.trim()) { const title = i.value.trim(); i.remove(); const r = await TF.add({ title, due: dayEl.dataset.date }); if (r && r.ok === false) toast(r.error); load(); }
  });
  i.addEventListener('blur', () => setTimeout(() => i.remove(), 150));
}
$('#stage').addEventListener('click', e => {
  if (view !== 'cal' || dragJustEnded) return;
  const nav = e.target.closest('[data-cal]');
  const cs = e.target.closest('[data-calsrc]'); if (cs) { const l = cs.dataset.calsrc; if (calHide.has(l)) calHide.delete(l); else calHide.add(l); try { localStorage.setItem('tarefas.calhide', JSON.stringify([...calHide])); } catch (x) { /* ok */ } renderCal(); return; }
  const cm = e.target.closest('[data-cmode]'); if (cm) { calMode = cm.dataset.cmode; try { localStorage.setItem('tarefas.calmode', calMode); } catch (x) { /* ok */ } if (calMode !== 'month' && !calDay) calDay = calMonth && calMonth !== S.today.slice(0, 7) ? calMonth + '-01' : S.today; if (calMode === 'month' && calDay) calMonth = calDay.slice(0, 7); calEvKey = ''; renderCal(); return; }
  const gd = e.target.closest('[data-goday]'); if (gd && calMode === 'week') { calDay = gd.dataset.goday; calMode = 'day'; try { localStorage.setItem('tarefas.calmode', calMode); } catch (x) { /* ok */ } calEvKey = ''; renderCal(); return; }
  if (nav && calMode !== 'month') { const k = +nav.dataset.cal; calDay = !k ? S.today : addD(calDay || S.today, k * (calMode === 'week' ? 7 : 1)); calMonth = calDay.slice(0, 7); calEvKey = ''; renderCal(); return; }
  if (nav) { const k = +nav.dataset.cal; if (!k) { calMonth = S.today.slice(0, 7); calDay = S.today; } else { const [y, m] = calMonth.split('-').map(Number); const d = new Date(y, m - 1 + k, 1, 12); calMonth = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); } calEvKey = ''; renderCal(); return; }
  const more = e.target.closest('[data-daymore]'); if (more) { view = 'list'; render(); return; }
  if (e.target.closest('.ct') || e.target.closest('.qadd') || e.target.closest('.tgev')) return;
  const col = e.target.closest('[data-tgcol]'); if (col) { tgQuickAdd(col, e.clientY); return; }
  const day = e.target.closest('.day, .tgallc'); if (day) calQuickAdd(day);
}, true);
// arrastar uma tarefa para outro dia (ou para "Sem data")
$('#stage').addEventListener('pointerdown', e => {
  if (view !== 'cal' || e.button !== 0) return;
  const chip = e.target.closest('.ct'); if (!chip || e.target.closest('[data-ck]')) return;
  const t = byId(chip.dataset.id); if (!t || t.done) return;
  const sx = e.clientX, sy = e.clientY; let ghost = null, over = null, lastY = sy;
  const move = ev => {
    lastY = ev.clientY;
    if (!ghost) { if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 5) return; dragging = t.id; ghost = chip.cloneNode(true); ghost.classList.add('cghost'); ghost.style.width = chip.offsetWidth + 'px'; document.body.appendChild(ghost); chip.style.opacity = '.35'; document.body.style.cursor = 'grabbing'; }
    ghost.style.left = (ev.clientX - 20) + 'px'; ghost.style.top = (ev.clientY - 12) + 'px';
    const el = document.elementFromPoint(ev.clientX, ev.clientY); const tgt = el && el.closest('[data-date]');
    if (over !== tgt) { if (over) over.classList.remove('drop'); over = tgt; if (over) over.classList.add('drop'); }
  };
  const up = async () => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up);
    if (!ghost) return;
    ghost.remove(); document.body.style.cursor = ''; if (over) over.classList.remove('drop');
    dragJustEnded = true; setTimeout(() => { dragJustEnded = false; }, 60);
    dragging = null;
    // na Semana/Dia: largar numa hora muda também a hora (de meia em meia hora); largar em «dia todo» tira a hora
    let time = t.time || '';
    if (over && over.hasAttribute('data-tgcol')) { const r = over.getBoundingClientRect(); time = m2hm(Math.max(0, Math.min(23 * 60 + 30, Math.round((lastY - r.top - 8) / HH * 2) * 30))); }
    else if (over && over.hasAttribute('data-allday')) time = '';
    if (over && (over.dataset.date !== (t.due || '') || time !== (t.time || ''))) {
      const due = over.dataset.date, ch = { due };
      if (time !== (t.time || '')) ch.time = time;
      tgScroll = $('#tgbody') ? $('#tgbody').scrollTop : null;
      t.due = due; if ('time' in ch) t.time = time; render();
      const r = await TF.change(t.id, ch); if (r && r.ok === false) toast(r.error);
      toast(due ? `Passou para ${due === S.today ? 'hoje' : due === S.tomorrow ? 'amanhã' : shortDate(due)}${time ? ' às ' + time : ''}.` : 'Ficou sem data.');
      load();
    } else { chip.style.opacity = ''; }
  };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up);
});

// como os espaços: 4 temas por linha se couberem com pelo menos 300 px cada, senão 3 (menos num ecrã estreito)
function fitCols() {
  const b = $('#board'); if (!b) return;
  const w = $('#stage').clientWidth - 44, gap = 18, items = +b.dataset.n || 1;
  const n = w >= 4 * 300 + 3 * gap ? 4 : w >= 3 * 250 + 2 * gap ? 3 : w >= 2 * 240 + gap ? 2 : 1;
  b.style.setProperty('--cols', Math.min(n, items));
}
window.addEventListener('resize', fitCols);
// «Por data»: escrever uma tarefa nova diretamente no bloco de Hoje (o tema escolhido fica para a seguinte)
let todayArea = '';
try { todayArea = localStorage.getItem('tarefas.todayArea') || ''; } catch (e) { /* ok */ }
$('#stage').addEventListener('change', e => { const s = e.target.closest('[data-todayarea]'); if (s) { todayArea = s.value; try { localStorage.setItem('tarefas.todayArea', todayArea); } catch (x) { /* ok */ } } });
$('#stage').addEventListener('keydown', async e => {
  const i = e.target.closest('[data-todayadd]'); if (!i) return;
  if (e.key === 'Escape') { i.value = ''; i.blur(); return; }
  if (e.key !== 'Enter' || !i.value.trim()) return;
  e.preventDefault();
  const title = i.value.trim(); i.value = ''; i.disabled = true;
  const r = await TF.add({ title, due: S.today, area: areaById(todayArea) ? todayArea : '' });
  i.disabled = false;
  if (r && r.ok === false) { toast(r.error || 'Não consegui criar a tarefa.'); return; }
  await load(true);
  const again = document.querySelector('[data-todayadd]'); if (again) again.focus();
  toast('Tarefa criada para hoje');
});
function renderList() {
  const add = (d, n) => { const x = new Date(d + 'T12:00:00'); x.setDate(x.getDate() + n); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const wk = add(S.today, 7);
  const tasks = S.tasks.filter(matches).sort((a, b) => (a.due || '9999').localeCompare(b.due || '9999') || (a.time || '99').localeCompare(b.time || '99') || ({ alta: 0, media: 1, baixa: 2 }[a.prio] ?? 3) - ({ alta: 0, media: 1, baixa: 2 }[b.prio] ?? 3));
  const groups = [
    ['Atrasadas', tasks.filter(t => t.due && t.due < S.today), 'late'],
    ['Hoje', tasks.filter(t => t.due === S.today), 'today'],
    ['Amanhã', tasks.filter(t => t.due === S.tomorrow)],
    ['Próximos 7 dias', tasks.filter(t => t.due > S.tomorrow && t.due <= wk)],
    ['Mais tarde', tasks.filter(t => t.due > wk)],
    ['Sem data', tasks.filter(t => !t.due)]
  ];
  if (showDone) groups.push(['Feitas (últimos 30 dias)', S.done.filter(matches)]);
  const row = t => {
    const a = areaById(t.area);
    return `<div class="row ${t.done ? 'done' : ''}" data-id="${esc(t.id)}"><button class="ck" type="button" data-ck aria-label="Feita"></button>
      <div class="tt">${t.time ? `<span class="tm">${esc(t.time)}</span>` : ''}${esc(t.title)}${REP_NAMES[t.repeat] ? ` <span class="rp" title="${REP_NAMES[t.repeat]}">↻</span>` : ''}</div>
      <div class="rm">${a ? `<span class="ar"><i style="background:var(--c-${a.color})"></i>${esc(a.name)}</span>` : t.origin === 'google' ? '<span>Google Tasks</span>' : ''}${t.prio ? prioSign(t.prio) : ''}${t.due ? `<span class="chip ${t.due < S.today && !t.done ? 'late' : t.due === S.today ? 'today' : ''}">${esc(t.due < S.today ? 'Era para ' + shortDate(t.due) : dueLabel(t))}</span>` : ''}</div><button class="qf ${+t.first > 0 ? 'on' : ''}" type="button" data-qf title="${+t.first > 0 ? 'Tirar de Fazer primeiro' : 'Pôr em Fazer primeiro'}" aria-label="Fazer primeiro">${+t.first > 0 ? '★' : '☆'}</button></div>`;
  };
  let h = '<div class="list">';
  const longToday = (() => { try { return new Date(S.today + 'T12:00:00').toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { return ''; } })();
  for (const [name, tt, cls] of groups) {
    if (cls === 'today') {
      // o bloco de hoje: destacado, e aparece mesmo vazio
      h += `<section class="grp today"><div class="today-h"><div><b>Hoje</b><span>${esc(longToday)}</span></div><em>${tt.length ? tt.length + (tt.length === 1 ? ' tarefa' : ' tarefas') : ''}</em></div>${tt.length ? tt.map(row).join('') : '<p class="today-empty">Nada marcado para hoje.</p>'}<label class="today-add"><span>+</span><input data-todayadd placeholder="Nova tarefa para hoje (Enter)" maxlength="300"><select data-todayarea title="Tema" aria-label="Tema"><option value="">Sem tema</option>${S.areas.map(a => `<option value="${esc(a.id)}" ${a.id === todayArea ? 'selected' : ''}>${esc(a.name)}</option>`).join('')}</select></label></section>`;
      continue;
    }
    if (tt.length) h += `<section class="grp ${cls || ''}"><div class="sec ${cls || ''}"><span>${name}</span><span>${tt.length}</span></div>${tt.map(row).join('')}</section>`;
  }
  if (!tasks.length && !(showDone && S.done.length)) h += '<div class="welcome"><p>Não há tarefas por fazer.</p></div>';
  // o que se está a escrever na caixa de Hoje não se perde quando a lista se refaz
  const ti = document.querySelector('[data-todayadd]'), keep = ti ? { v: ti.value, f: document.activeElement === ti } : null;
  $('#stage').innerHTML = h + '</div>';
  const ni = document.querySelector('[data-todayadd]');
  if (ni && keep) { ni.value = keep.v; if (keep.f) { ni.focus(); ni.setSelectionRange(ni.value.length, ni.value.length); } }
}

/* ---------- painel de uma tarefa ---------- */
let delSure = false;
function renderDrawer() {
  const d = $('#drawer');
  const t = openId && byId(openId);
  if (!t) { d.hidden = true; openId = null; return; }
  if (!d.hidden && d.dataset.id === t.id && d.contains(document.activeElement) && document.activeElement !== d) return;   // a escrever: não redesenha
  const a = areaById(t.area);
  const g = t.origin === 'google';
  d.dataset.id = t.id;
  d.innerHTML = `
    <div class="dh"><span class="bar" style="background:${a ? `var(--c-${a.color})` : 'var(--line2)'}"></span><span class="dn">${a ? esc(a.name) : 'Sem tema'}${t.done ? ' · feita' : ''}</span><button class="ib" type="button" data-dclose title="Fechar (Esc)" aria-label="Fechar">✕</button></div>
    <div class="db">
      <textarea class="dtitle" id="dTitle" rows="2" maxlength="300">${esc(t.title)}</textarea>
      <div class="f"><span>Tema</span><select id="dArea"><option value="">Sem tema</option>${S.areas.map(x => `<option value="${esc(x.id)}" ${x.id === t.area ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div>
      <div class="f"><span>Prioridade</span><div class="pseg" id="dPrio">${['alta', 'media', 'baixa', ''].map(p => `<button type="button" data-p="${p}" class="${p || 'none'} ${(t.prio || '') === p ? 'on' : ''}">${p ? PRIO_LABEL[p] : '—'}</button>`).join('')}</div></div>
      <div class="f"><span>Fila</span><div><button type="button" class="fqtog ${+t.first > 0 ? 'on' : ''}" data-dfirst>${+t.first > 0 ? `★ Fazer primeiro · n.º ${fqList().findIndex(x => x.id === t.id) + 1 || '—'}` : '☆ Fazer primeiro'}</button></div></div>
      <div class="f"><span>Data</span><div class="two"><input type="date" id="dDue" value="${esc(t.due)}"><input type="time" id="dTime" value="${esc(t.time)}" title="Com hora, o MacGyver avisa-te a essa hora" ${g ? 'disabled' : ''}></div></div>
      <div class="f"><span></span><div class="qd">${[['', 'Sem data'], [S.today, 'Hoje'], [S.tomorrow, 'Amanhã']].map(([v, l]) => `<button type="button" data-qd="${v}" class="${(t.due || '') === v ? 'on' : ''}">${l}</button>`).join('')}</div></div>
      <div class="f"><span>Repetir</span><select id="dRep"><option value="">Não se repete</option>${Object.entries(REP_NAMES).map(([k, l]) => `<option value="${k}" ${t.repeat === k ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
      ${agendaRow(t, g)}
      ${hasURL(t.notes) && notesEditing !== t.id ? `<div class="dnotes dnotesv" id="dNotesV" title="Clica no texto para editar; clica num link para o abrir">${linkify(t.notes)}</div>` : ''}<textarea class="dnotes" id="dNotes" placeholder="Notas…" ${hasURL(t.notes) && notesEditing !== t.id ? 'hidden' : ''} ${g ? 'disabled title="Arruma-a num tema para poderes escrever notas"' : ''}>${esc(t.notes)}</textarea>
      ${t.link ? `<a class="dlink" href="#" data-dlink title="${esc(t.link.url)}">${t.link.kind === 'email' ? '✉' : '🔗'} ${esc(t.link.title || t.link.url)}</a>` : ''}
      <div class="dmeta">${[t.created ? 'Criada a ' + new Date(t.created).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' }) : '', t.source ? 'Origem: ' + esc(t.source) : '', t.synced && !g ? 'Também no Google Tasks (telemóvel)' : '', g ? 'Do Google Tasks. Põe-na num tema ou dá-lhe prioridade para passar a ser arrumada aqui (continua ligada à do Google).' : ''].filter(Boolean).join('<br>')}</div>
    </div>
    <div class="dfoot"><button class="btn p" type="button" data-ddone>${t.done ? 'Voltar a pôr por fazer' : '✓ Feita'}</button><span class="spacer"></span><button class="btn del ${delSure ? 'sure' : ''}" type="button" data-ddel>${delSure ? 'Apagar mesmo?' : 'Apagar'}</button></div>`;
  d.hidden = false;
  fitTitle();
}
/* marcar a tarefa como evento no Google Calendar (script v4 em cada conta) */
let calFeedsC = [], evForm = null, evBusy = false, evMsg = '';
const rdw = () => { const a = document.activeElement; if (a && $('#drawer').contains(a) && a.blur) a.blur(); renderDrawer(); };
function refreshCalFeeds() { return TF.calFeeds().then(r => { if (Array.isArray(r)) calFeedsC = r; }, () => {}); }
refreshCalFeeds();
const DURS = [[15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '1 hora'], [90, '1h30'], [120, '2 horas'], [180, '3 horas'], [0, 'Dia inteiro']];
function endOf(time, dur) { const m = hm2m(time) + dur; return m2hm(Math.min(m, 24 * 60 - 1)); }
function agendaRow(t, g) {
  if (t.ev) return `<div class="f"><span>Agenda</span><div class="evon"><b>📅 ${esc(t.ev.label || 'Google Calendar')}</b><small>${t.due ? shortDate(t.due) : ''}${t.time ? ` · ${esc(t.time)}–${esc(endOf(t.time, t.ev.dur || 60))}` : ' · dia inteiro'}</small>${S.soLer ? '' : '<button type="button" class="lnk" data-evoff>Tirar da agenda</button>'}</div></div>`;
  if (S.soLer) return '';   // no Windows, marcar na agenda faz-se no Mac
  if (!evForm || evForm.id !== t.id) return `<div class="f"><span>Agenda</span><div><button type="button" class="fqtog" data-evopen>📅 Marcar na agenda</button></div></div>`;
  if (!calFeedsC.length) return `<div class="f"><span>Agenda</span><div class="evform"><p>Não há contas Google ligadas ao Zeus.</p><button type="button" class="lnk" data-evcancel>Fechar</button></div></div>`;
  const f = calFeedsC.find(x => x.id === evForm.feed) || calFeedsC[0];
  const old = (f.v || 1) < 4;
  return `<div class="f"><span>Agenda</span><div class="evform">
    <label>Calendário<select id="evFeed">${calFeedsC.map(x => `<option value="${esc(x.id)}" ${x.id === f.id ? 'selected' : ''}>${esc(x.label)}</option>`).join('')}</select></label>
    <label>Dia<input type="date" id="evDate" value="${esc(evForm.date)}"></label>
    <div class="two"><label>Hora<input type="time" id="evTime" value="${esc(evForm.time)}" ${evForm.dur === 0 ? 'disabled' : ''}></label><label>Duração<select id="evDur">${DURS.map(([v, l]) => `<option value="${v}" ${v === evForm.dur ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div>
    ${old ? `<div class="evold">Para marcar eventos em «${esc(f.label)}», o script Google desta conta tem de ser atualizado (uma vez). <button type="button" class="btn" data-evscript="${esc(f.id)}">Atualizar o script</button><small>Abre o Apps Script dessa conta com o código novo já copiado: seleciona tudo (⌘A), cola (⌘V), guarda, e depois <b>Implementar › Gerir implementações › ✏️ › Versão: Nova versão › Implementar</b>. Volta aqui e carrega em Marcar.</small></div>` : ''}
    ${evMsg ? `<div class="everr">${esc(evMsg)}</div>` : ''}
    <div class="evbtns"><button type="button" class="btn p" data-evgo ${evBusy ? 'disabled' : ''}>${evBusy ? 'A marcar…' : 'Marcar'}</button><button type="button" class="btn" data-evcancel>Cancelar</button></div>
  </div></div>`;
}
function readEvForm() { if (!evForm) return; const q = id => document.getElementById(id); if (q('evFeed')) evForm.feed = q('evFeed').value; if (q('evDate')) evForm.date = q('evDate').value || evForm.date; if (q('evTime') && !q('evTime').disabled) evForm.time = q('evTime').value || evForm.time; if (q('evDur')) evForm.dur = +q('evDur').value; }
$('#drawer').addEventListener('change', e => { if (e.target.closest('.evform')) { readEvForm(); evMsg = ''; rdw(); } });
$('#drawer').addEventListener('click', async e => {
  const t = openId && byId(openId); if (!t) return;
  if (e.target.closest('[data-evopen]')) {
    await refreshCalFeeds();
    const nx = new Date(); nx.setMinutes(0); nx.setHours(nx.getHours() + 1);
    const f = calFeedsC.find(x => (x.v || 1) >= 4) || calFeedsC[0];
    evForm = { id: t.id, feed: f ? f.id : '', date: t.due || S.today, time: t.time || m2hm(nx.getHours() * 60), dur: t.time ? 60 : 60 };
    evMsg = ''; return rdw();
  }
  if (e.target.closest('[data-evcancel]')) { evForm = null; evMsg = ''; return rdw(); }
  const sc = e.target.closest('[data-evscript]'); if (sc) { const r = await TF.scriptUpdate(sc.dataset.evscript); evMsg = r && r.ok === false ? r.error : ''; rdw(); return; }
  if (e.target.closest('[data-evgo]')) {
    readEvForm(); if (evBusy) return;
    await refreshCalFeeds();
    evBusy = true; evMsg = ''; rdw();
    const r = await TF.event(t.id, { feed: evForm.feed, date: evForm.date, time: evForm.dur === 0 ? '' : evForm.time, allDay: evForm.dur === 0, dur: evForm.dur || 60 }).catch(err => ({ ok: false, error: err.message }));
    evBusy = false;
    if (r && r.ok) { evForm = null; toast(`Marcada na agenda ${r.calendar || ''}.`); calEvKey = ''; load(); }
    else { evMsg = (r && r.error) || 'Não consegui marcar.'; rdw(); }
    return;
  }
  if (e.target.closest('[data-evoff]')) { await TF.eventRemove(t.id); toast('Saiu da agenda.'); calEvKey = ''; load(); }
});
/* notas com links: fora da edição, os links ficam clicáveis (abrem num separador do Zeus); clicar no resto do texto volta a editar */
let notesEditing = null;
const URL_RE = /\b(https?:\/\/[^\s<>"]+|www\.[^\s<>"]+\.[^\s<>"]+)/gi;
function hasURL(s) { URL_RE.lastIndex = 0; return !!s && URL_RE.test(s); }
function linkify(s) {
  URL_RE.lastIndex = 0;
  let out = '', last = 0, m;
  while ((m = URL_RE.exec(s))) {
    let u = m[0]; const trail = /[.,;:!?)\]»”'"]+$/.exec(u); if (trail) u = u.slice(0, -trail[0].length);
    out += esc(s.slice(last, m.index)) + `<a href="#" class="nlink" data-nurl="${esc(/^www\./i.test(u) ? 'https://' + u : u)}" title="Abrir ${esc(u)}">${esc(u)}</a>`;
    last = m.index + u.length;
  }
  return out + esc(s.slice(last));
}
function editNotes(atEnd) {
  const t = byId(openId); if (!t) return;
  notesEditing = t.id;
  const v = $('#dNotesV'), ta = $('#dNotes'); if (v) v.remove(); if (!ta) return;
  ta.hidden = false; ta.focus(); if (atEnd !== false) ta.setSelectionRange(ta.value.length, ta.value.length);
}
// o título cresce com o texto (nunca fica cortado)
function fitTitle() { const ta = $('#dTitle'); if (!ta) return; ta.style.height = 'auto'; ta.style.height = ta.scrollHeight + 'px'; }
$('#drawer').addEventListener('input', e => { if (e.target.id === 'dTitle') fitTitle(); });
window.addEventListener('resize', fitTitle);
function openDrawer(id) { openId = id; delSure = false; $('#drawer').dataset.id = ''; renderDrawer(); }
async function change(id, o) {
  const r = await TF.change(id, o);
  if (r && r.ok === false) toast(r.error);
  await load();
}
$('#drawer').addEventListener('change', e => {
  const t = byId(openId); if (!t) return;
  if (e.target.id === 'dArea') change(t.id, { area: e.target.value });
  if (e.target.id === 'dDue') change(t.id, e.target.value ? { due: e.target.value } : { due: '', time: '' });
  if (e.target.id === 'dTime') change(t.id, { time: e.target.value });
  if (e.target.id === 'dRep') { change(t.id, { repeat: e.target.value }); if (e.target.value) toast(`${REP_NAMES[e.target.value]}: quando a marcares como feita, aparece a seguinte.`); }
});
$('#drawer').addEventListener('focusout', e => {
  const t = byId(openId); if (!t) return;
  if (e.target.id === 'dTitle' && e.target.value.trim() && e.target.value.trim() !== t.title) change(t.id, { title: e.target.value.trim() });
  if (e.target.id === 'dNotes') {
    notesEditing = null;
    if (e.target.value !== t.notes) change(t.id, { notes: e.target.value });
    else if (hasURL(t.notes)) setTimeout(() => { if (openId === t.id && document.activeElement !== $('#dNotes')) renderDrawer(); }, 0);
  }
});
$('#drawer').addEventListener('keydown', e => { if (e.target.id === 'dTitle' && e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
let delT = null;
$('#drawer').addEventListener('click', async e => {
  const t = byId(openId); if (!t) return;
  if (e.target.closest('[data-dclose]')) { openId = null; renderDrawer(); return; }
  const p = e.target.closest('[data-p]'); if (p) { change(t.id, { prio: p.dataset.p }); return; }
  if (e.target.closest('[data-dfirst]')) { fqToggle(t.id, !(+t.first > 0)); return; }
  const qd = e.target.closest('[data-qd]'); if (qd) { const due = qd.dataset.qd; change(t.id, due ? { due } : { due: '', time: '' }); $('#drawer').dataset.id = ''; return; }
  const nl = e.target.closest('[data-nurl]'); if (nl) { e.preventDefault(); TF.open(nl.dataset.nurl); return; }
  if (e.target.closest('#dNotesV')) { if (!getSelection().toString()) editNotes(); return; }
  if (e.target.closest('[data-dlink]')) { e.preventDefault(); TF.open(t.id); return; }
  if (e.target.closest('[data-ddone]')) { await doneToggle(t); return; }
  if (e.target.closest('[data-ddel]')) {
    if (!delSure) { delSure = true; $('#drawer').dataset.id = ''; renderDrawer(); clearTimeout(delT); delT = setTimeout(() => { delSure = false; $('#drawer').dataset.id = ''; renderDrawer(); }, 4000); return; }
    delSure = false; openId = null;
    const r = await TF.remove(t.id); if (r && r.ok === false) toast(r.error);
    await load();
  }
});

/* ---------- ações ---------- */
let toastT = null, undoFn = null;
function toast(msg, undo) {
  const el = $('#toast'); undoFn = undo || null;
  el.innerHTML = esc(msg) + (undo ? ' <button type="button" data-undo>Desfazer</button>' : '');
  el.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; undoFn = null; }, 5000);
}
$('#toast').addEventListener('click', async e => { if (e.target.closest('[data-undo]') && undoFn) { const f = undoFn; undoFn = null; $('#toast').hidden = true; await f(); } });
// o visto tira logo a tarefa (com uma pequena animação); o Zeus e o Google são atualizados por trás
async function doneToggle(t) {
  const undo = !!t.done;
  const el = document.querySelector(`[data-id="${CSS.escape(t.id)}"]`);
  const snapshot = { tasks: S.tasks.slice(), done: S.done.slice() };
  if (!undo) {
    S.tasks = S.tasks.filter(x => x.id !== t.id);
    S.done = [Object.assign({}, t, { done: true, doneAt: Date.now() })].concat(S.done);
    if (el) { el.classList.add('leaving'); el.style.height = el.offsetHeight + 'px'; requestAnimationFrame(() => el.classList.add('gone')); }
    toast(`Feita: ${t.title}`, async () => { S.done = S.done.filter(x => x.id !== t.id); S.tasks.push(Object.assign({}, t, { done: false })); render(); await TF.done(t.id, true); load(); });
  } else {
    S.done = S.done.filter(x => x.id !== t.id);
    S.tasks.push(Object.assign({}, t, { done: false }));
  }
  if (openId === t.id && !undo && !showDone) openId = null;
  setTimeout(() => { if (!dragging) render(); }, el && !undo ? 260 : 0);
  const r = await TF.done(t.id, undo);
  if (r && r.ok === false) { S.tasks = snapshot.tasks; S.done = snapshot.done; render(); toast(r.error); return; }
  if (r && r.next) { setTimeout(() => toast(`Repete — a próxima fica para ${r.next === S.today ? 'hoje' : r.next === S.tomorrow ? 'amanhã' : shortDate(r.next)}.`), 300); await load(); }
  else if (undo && t.repeat) await load();
}
const addDue = {};
async function addIn(input) {
  const title = input.value.trim(); if (!title) return;
  const area = input.dataset.addin;
  const row = input.closest('.add'), sel = row && row.querySelector('[data-adue]'), pick = row && row.querySelector('[data-apick]');
  const due = !sel ? '' : sel.value === 'today' ? S.today : sel.value === 'tomorrow' ? S.tomorrow : sel.value === 'pick' ? (pick.value || '') : '';
  input.value = '';
  const r = await TF.add({ title, area, due });
  if (r && r.ok === false) { toast(r.error); return; }
  addDue[area] = sel ? { v: sel.value, d: pick ? pick.value : '' } : null;
  await load();
  const again = document.querySelector(`[data-addin="${CSS.escape(area)}"]`);
  if (again && addDue[area]) { const r2 = again.closest('.add'); r2.querySelector('[data-adue]').value = addDue[area].v; const pk = r2.querySelector('[data-apick]'); pk.value = addDue[area].d; pk.hidden = addDue[area].v !== 'pick'; }
  if (again) { again.focus(); const c = again.closest('.col').querySelector('.cards'); c.scrollTop = c.scrollHeight; }
}
async function newArea(name) {
  name = String(name || '').trim(); if (!name) return;
  const r = await TF.addArea(name);
  if (r && r.ok === false) { toast(r.error); return; }
  await load();
  setTimeout(() => { const i = document.querySelector(`[data-addin="${CSS.escape(r.area.id)}"]`); if (i) { i.scrollIntoView({ block: 'center' }); i.focus(); } }, 30);
}
function newAreaInput() {
  const nc = $('#newcol') || null;
  if (!nc) { view = 'board'; render(); return newAreaInput(); }
  nc.innerHTML = '<input id="naIn" placeholder="Nome do tema" maxlength="60"><small>Enter para criar · Esc cancela</small>';
  const i = $('#naIn'); i.focus();
  i.addEventListener('keydown', e => { if (e.key === 'Enter') newArea(i.value); if (e.key === 'Escape') render(); });
  i.addEventListener('blur', () => setTimeout(() => { if ($('#naIn') && !$('#naIn').value.trim()) render(); }, 150));
  nc.scrollIntoView({ block: 'center' });
}

/* menu de um tema */
function areaMenu(id, anchor) {
  const a = areaById(id); if (!a) return;
  const pop = $('#pop');
  pop.innerHTML = `<button type="button" data-ar="rename">Mudar o nome</button>
    <div class="sw">${S.colors.map(c => `<i data-color="${c}" class="${c === a.color ? 'on' : ''}" title="${COLOR_NAMES[c] || c}" style="background:var(--c-${c})"></i>`).join('')}</div>
    <hr><button type="button" data-ar="left">← Mover para a esquerda</button><button type="button" data-ar="right">Mover para a direita →</button>
    <hr><button type="button" class="red" data-ar="del">Apagar o tema…</button>`;
  const r = anchor.getBoundingClientRect();
  pop.style.left = Math.min(innerWidth - 210, r.left - 160) + 'px'; pop.style.top = (r.bottom + 6) + 'px';
  pop.hidden = false; pop.dataset.area = id;
}
$('#pop').addEventListener('click', async e => {
  const id = $('#pop').dataset.area, a = areaById(id); if (!a) return;
  const c = e.target.closest('[data-color]');
  if (c) { $('#pop').hidden = true; await TF.changeArea(id, { color: c.dataset.color }); return load(); }
  const ar = e.target.closest('[data-ar]'); if (!ar) return;
  const k = ar.dataset.ar;
  if (k === 'rename') {
    $('#pop').hidden = true;
    const h2 = document.querySelector(`.col[data-area="${CSS.escape(id)}"] h2`); if (!h2) return;
    const inp = document.createElement('input'); inp.value = a.name; inp.maxLength = 60; h2.replaceWith(inp); inp.focus(); inp.select();
    const done = async ok => { if (ok && inp.value.trim() && inp.value.trim() !== a.name) await TF.changeArea(id, { name: inp.value.trim() }); load(); };
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); inp.blur(); } if (ev.key === 'Escape') { inp.value = a.name; inp.blur(); } });
    inp.addEventListener('blur', () => done(true));
    return;
  }
  if (k === 'left' || k === 'right') { $('#pop').hidden = true; await TF.changeArea(id, { move: k === 'left' ? -1 : 1 }); return load(); }
  if (k === 'del') {
    if (ar.dataset.sure) { $('#pop').hidden = true; await TF.removeArea(id); toast(`Tema “${a.name}” apagado; as tarefas ficaram sem tema.`); return load(); }
    const n = S.tasks.filter(t => t.area === id).length;
    ar.dataset.sure = '1'; ar.textContent = n ? `Apagar? (${n} tarefa${n > 1 ? 's' : ''} fica${n > 1 ? 'm' : ''} sem tema)` : 'Apagar mesmo?';
  }
});
document.addEventListener('mousedown', e => { if (!$('#pop').hidden && !e.target.closest('#pop') && !e.target.closest('[data-amenu]')) $('#pop').hidden = true; });

/* cliques no palco */
$('#stage').addEventListener('click', async e => {
  if (dragJustEnded) return;
  const t = e.target;
  const m = t.closest('[data-amenu]'); if (m) { areaMenu(m.dataset.amenu, m); return; }
  if (t.closest('[data-newarea]') || t.closest('[data-firstarea]')) { if (t.closest('[data-firstarea]')) { view = 'board'; $('#stage').innerHTML = '<div class="board"><div class="newcol" id="newcol"></div></div>'; } newAreaInput(); return; }
  if (t.closest('[data-mg]')) { TF.macgyver(); return; }
  const el = t.closest('[data-id]'); if (!el) return;
  const task = byId(el.dataset.id); if (!task) return;
  if (t.closest('[data-ck]')) { await doneToggle(task); return; }
  if (t.closest('[data-openlink]')) { TF.open(task.id); return; }
  openDrawer(task.id);
});
$('#stage').addEventListener('change', e => {
  const sel = e.target.closest('[data-adue]'); if (!sel) return;
  const pk = sel.parentElement.querySelector('[data-apick]');
  pk.hidden = sel.value !== 'pick';
  if (sel.value === 'pick') { if (!pk.value) pk.value = S.tomorrow; try { pk.showPicker(); } catch (x) { pk.focus(); } }
  else sel.parentElement.querySelector('[data-addin]').focus();
});
$('#stage').addEventListener('keydown', e => { const i = e.target.closest('[data-addin]'); if (i && e.key === 'Enter') { e.preventDefault(); addIn(i); } if (i && e.key === 'Escape') { i.value = ''; i.blur(); } });

/* ---------- arrastar cartões (entre temas e para mudar a ordem) ---------- */
let dragJustEnded = false;
$('#stage').addEventListener('pointerdown', e => {
  if (view !== 'board' || e.button !== 0) return;
  const card = e.target.closest('.card'); if (!card || e.target.closest('[data-ck]')) return;
  const t = byId(card.dataset.id); if (!t || t.done) return;
  const start = { x: e.clientX, y: e.clientY };
  const r = card.getBoundingClientRect();
  const off = { x: e.clientX - r.left, y: e.clientY - r.top };
  let ghost = null, slot = null, raf = 0, last = e;
  const move = ev => {
    last = ev;
    if (!ghost) {
      if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 5) return;
      dragging = t.id;
      ghost = card.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px'; document.body.appendChild(ghost);
      slot = document.createElement('div'); slot.className = 'slot'; slot.style.height = r.height + 'px';
      card.after(slot); card.style.display = 'none';
      document.body.style.cursor = 'grabbing';
      if (!raf) raf = requestAnimationFrame(autoScroll);
    }
    ghost.style.left = (ev.clientX - off.x) + 'px'; ghost.style.top = (ev.clientY - off.y) + 'px';
    place(ev.clientX, ev.clientY);
  };
  function place(x, y) {
    // o tema debaixo do rato (ou o mais perto, nos espaços entre colunas e linhas)
    let col = null, best = 1e9;
    for (const c of document.querySelectorAll('.col')) { const b = c.getBoundingClientRect(); const dx = x < b.left ? b.left - x : x > b.right ? x - b.right : 0, dy = y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0; const d = dx + dy; if (d < best) { best = d; col = c; } }
    if (best > 60) col = null;
    document.querySelectorAll('.col.drop').forEach(c => c !== col && c.classList.remove('drop'));
    if (!col) return;
    col.classList.add('drop');
    const list = col.querySelector('.cards');
    const cards = [...list.querySelectorAll('.card')].filter(c => c !== card && c.style.display !== 'none' && !c.classList.contains('done'));
    let before = null;
    for (const c of cards) { const b = c.getBoundingClientRect(); if (y < b.top + b.height / 2) { before = c; break; } }
    const emp = list.querySelector('.empty-col'); if (emp) emp.remove();
    if (before) { if (slot.nextSibling !== before) list.insertBefore(slot, before); }
    else { const firstDone = list.querySelector('.card.done'); if (firstDone) list.insertBefore(slot, firstDone); else if (slot.parentElement !== list || slot.nextSibling) list.appendChild(slot); }
  }
  function autoScroll() {
    raf = 0; if (!ghost) return;
    const st = $('#stage'), b = st.getBoundingClientRect(), x = last.clientX, y = last.clientY;
    if (y > b.bottom - 60) st.scrollTop += Math.ceil((y - (b.bottom - 60)) / 3); else if (y < b.top + 60) st.scrollTop -= Math.ceil(((b.top + 60) - y) / 3);
    place(x, y);
    raf = requestAnimationFrame(autoScroll);
  }
  const up = async () => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('keydown', esc_);
    if (!ghost) return;
    cancelAnimationFrame(raf); raf = 0;
    document.body.style.cursor = '';
    document.querySelectorAll('.col.drop').forEach(c => c.classList.remove('drop'));
    const col = slot.closest('.col');
    const ids = col ? [...col.querySelectorAll('.cards > .card:not(.done), .cards > .slot')].filter(el => el !== card).map(el => el === slot ? t.id : el.dataset.id).filter(id => id) : null;
    ghost.remove(); ghost = null;
    dragJustEnded = true; setTimeout(() => { dragJustEnded = false; }, 50);
    if (ids && col) {
      const area = col.dataset.area;
      // a lista muda logo; o processo principal confirma
      ids.forEach((id, i) => { const x = byId(id); if (x) { x.area = area; x.order = i + 1; } });
      slot.replaceWith(card); card.style.display = '';
      dragging = null; render();
      const r2 = await TF.reorder(area, ids);
      if (r2 && r2.ok === false) toast(r2.error);
      const a = areaById(area); if (a && t.area !== area) toast(`Passou para “${a.name}”.`);
    } else { slot.replaceWith(card); card.style.display = ''; dragging = null; }
    load();
  };
  const esc_ = ev => { if (ev.key === 'Escape' && ghost) { ghost.remove(); ghost = null; slot.replaceWith(card); card.style.display = ''; dragging = null; document.body.style.cursor = ''; window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); render(); } };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('keydown', esc_);
});

/* ---------- arrastar os temas (colunas) para mudar a ordem ---------- */
$('#stage').addEventListener('pointerdown', e => {
  if (view !== 'board' || e.button !== 0) return;
  const head = e.target.closest('.ch'); if (!head || e.target.closest('button, input')) return;
  const col = head.closest('.col'); if (!col || !col.dataset.area) return;   // "Sem tema" fica sempre no fim
  e.preventDefault();   // sem seleção de texto ao arrastar
  const id = col.dataset.area, start = { x: e.clientX, y: e.clientY };
  const r = col.getBoundingClientRect(), off = { x: e.clientX - r.left, y: e.clientY - r.top };
  let ghost = null, slot = null, raf = 0, last = e;
  const board = $('#board');
  function place(x, y) {
    let best = null, bd = 1e9;
    for (const c of board.querySelectorAll('.col')) {
      if (c === col || !c.dataset.area) continue;
      const b = c.getBoundingClientRect();
      const dx = x < b.left ? b.left - x : x > b.right ? x - b.right : 0, dy = y < b.top ? b.top - y : y > b.bottom ? y - b.bottom : 0;
      if (dx + dy < bd) { bd = dx + dy; best = c; }
    }
    if (!best) return;
    const b = best.getBoundingClientRect(), after = x > b.left + b.width / 2;
    const ref = after ? best.nextElementSibling : best;
    if (ref === slot || (after && best.nextElementSibling === slot) || (!after && best.previousElementSibling === slot)) return;
    board.insertBefore(slot, ref);
  }
  function autoScroll() {
    raf = 0; if (!ghost) return;
    const st = $('#stage'), b = st.getBoundingClientRect(), y = last.clientY;
    if (y > b.bottom - 60) st.scrollTop += Math.ceil((y - (b.bottom - 60)) / 3); else if (y < b.top + 60) st.scrollTop -= Math.ceil(((b.top + 60) - y) / 3);
    place(last.clientX, last.clientY);
    raf = requestAnimationFrame(autoScroll);
  }
  const move = ev => {
    last = ev;
    if (!ghost) {
      if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 6) return;
      dragging = 'area:' + id;
      ghost = col.cloneNode(true); ghost.classList.add('colghost'); ghost.style.width = r.width + 'px'; ghost.style.height = Math.min(r.height, 420) + 'px';
      document.body.appendChild(ghost);
      slot = document.createElement('div'); slot.className = 'colslot'; slot.style.height = Math.min(r.height, 420) + 'px';
      col.after(slot); col.style.display = 'none';
      document.body.style.cursor = 'grabbing';
      if (!raf) raf = requestAnimationFrame(autoScroll);
    }
    ghost.style.left = (ev.clientX - off.x) + 'px'; ghost.style.top = (ev.clientY - off.y) + 'px';
    place(ev.clientX, ev.clientY);
  };
  const finish = async ok => {
    window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('keydown', key);
    if (!ghost) return;
    cancelAnimationFrame(raf); raf = 0;
    ghost.remove(); ghost = null; document.body.style.cursor = '';
    dragJustEnded = true; setTimeout(() => { dragJustEnded = false; }, 50);
    const order = [...board.children].filter(el => el === slot || (el.classList.contains('col') && el.dataset.area && el !== col)).map(el => el === slot ? id : el.dataset.area);
    const position = order.indexOf(id);
    slot.replaceWith(col); col.style.display = '';
    dragging = null;
    if (!ok) { render(); return; }
    const before = S.areas.slice().sort((a, b) => a.order - b.order).map(a => a.id);
    if (before.join('|') === order.join('|')) { render(); return; }
    order.forEach((aid, i) => { const a = areaById(aid); if (a) a.order = i; });
    S.areas.sort((a, b) => a.order - b.order);
    render();
    const res = await TF.changeArea(id, { position });
    if (res && res.ok === false) toast(res.error);
    load();
  };
  const up = () => finish(true);
  const key = ev => { if (ev.key === 'Escape') finish(false); };
  window.addEventListener('pointermove', move); window.addEventListener('pointerup', up); window.addEventListener('keydown', key);
});

/* ---------- cabeçalho e teclado ---------- */
$('#views').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (!b) return; view = b.dataset.view; try { localStorage.setItem('tarefas.view', view); } catch (x) { /* ok */ } render(); });
$('#showDone').addEventListener('change', e => { showDone = e.target.checked; try { localStorage.setItem('tarefas.done', showDone ? '1' : '0'); } catch (x) { /* ok */ } render(); });
$('#q').addEventListener('input', () => render());
$('#addArea').addEventListener('click', () => newAreaInput());
$('#mgBtn').addEventListener('click', () => TF.macgyver());
document.addEventListener('keydown', e => {
  const inField = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if (e.key === 'Escape') {
    if (!$('#pop').hidden) { $('#pop').hidden = true; return; }
    if (inField) { document.activeElement.blur(); return; }
    if (openId) { openId = null; renderDrawer(); return; }
    if ($('#q').value) { $('#q').value = ''; render(); }
    return;
  }
  if (inField) return;
  if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key === 'k')) { e.preventDefault(); $('#q').focus(); return; }
  if ((e.key === 'n' || e.key === 'N') && !e.metaKey && !e.ctrlKey) { e.preventDefault(); if (view !== 'board') { view = 'board'; render(); } const i = document.querySelector('[data-addin]'); if (i) i.focus(); }
});

load(true);
setInterval(() => { if (!dragging && !document.hidden) load(); }, 120000);

/* ---------- vista Rede (como no Apolo / Obsidian): temas = quadrados, tarefas = círculos ---------- */
const NET = { nodes: new Map(), links: [], raf: 0, k: 1, tx: 0, ty: 0, alpha: 0, hover: null, focus: null, drag: null, pan: null, wired: false, fitted: false };
let netPos = {};
try { netPos = JSON.parse(localStorage.getItem('tarefas.netpos') || '{}'); } catch (e) { netPos = {}; }
const saveNetPos = () => { const o = {}; NET.nodes.forEach((n, id) => { if (n.pin) o[id] = [Math.round(n.x), Math.round(n.y)]; }); netPos = o; try { localStorage.setItem('tarefas.netpos', JSON.stringify(o)); } catch (e) { /* ok */ } };
const PRIO_COL = { alta: 'var(--net-alta)', media: 'var(--net-media)', baixa: 'var(--net-baixa)' };
function stopNet() { cancelAnimationFrame(NET.raf); NET.raf = 0; }
function netGraph() {
  const old = NET.nodes, nodes = new Map(), links = [];
  const tasks = allTasks();
  const used = new Set(tasks.map(t => t.area || ''));
  const areas = S.areas.slice();
  if (used.has('') || tasks.some(t => t.area && !areaById(t.area))) areas.push({ id: '', name: 'Sem tema', color: 'grafite', none: true });
  const W = 900, H = 600;
  areas.forEach((a, i) => {
    const id = 'A:' + a.id, o = old.get(id), p = netPos[id];
    const ang = (i / Math.max(1, areas.length)) * Math.PI * 2;
    nodes.set(id, { id, kind: 'area', area: a, label: a.name, x: o ? o.x : p ? p[0] : W / 2 + Math.cos(ang) * 260, y: o ? o.y : p ? p[1] : H / 2 + Math.sin(ang) * 200, vx: 0, vy: 0, pin: !!(o ? o.pin : p) });
  });
  tasks.forEach((t, i) => {
    const aid = 'A:' + (t.area && areaById(t.area) ? t.area : ''), an = nodes.get(aid);
    const id = 'T:' + t.id, o = old.get(id), p = netPos[id];
    const ang = i * 2.4;
    nodes.set(id, { id, kind: 'task', task: t, label: t.title, x: o ? o.x : p ? p[0] : (an ? an.x : W / 2) + Math.cos(ang) * 90, y: o ? o.y : p ? p[1] : (an ? an.y : H / 2) + Math.sin(ang) * 90, vx: 0, vy: 0, pin: !!(o ? o.pin : p) });
    if (an) links.push([an, nodes.get(id)]);
  });
  NET.nodes = nodes; NET.links = links;
}
function netTick() {
  const ns = [...NET.nodes.values()], a = NET.alpha, drag = NET.drag;
  for (let i = 0; i < ns.length; i++) for (let j = i + 1; j < ns.length; j++) {
    const n = ns[i], m = ns[j]; let dx = m.x - n.x, dy = m.y - n.y, d2 = dx * dx + dy * dy || 1;
    if (d2 > 250000) continue;
    const big = (n.kind === 'area' ? 2 : 1) * (m.kind === 'area' ? 2 : 1);
    const d = Math.sqrt(d2), sideways = Math.abs(dx) / d;   // os nomes são largos: afastar mais na horizontal
    const f = (3400 + 2400 * sideways * sideways) * big / d2 * a;
    dx /= d; dy /= d; n.vx -= dx * f; n.vy -= dy * f; m.vx += dx * f; m.vy += dy * f;
  }
  // molas: as tarefas seguem o tema como elásticos (mais firmes enquanto se arrasta, para acompanharem sem atraso)
  NET.links.forEach(([s, t]) => {
    let dx = t.x - s.x, dy = t.y - s.y; const d = Math.sqrt(dx * dx + dy * dy) || 1;
    const held = drag && (s === drag || t === drag);
    const k = held ? 0.11 : 0.045 * Math.max(a, drag ? 0.6 : 0.2);
    const f = (d - 120) * k;
    dx /= d; dy /= d; s.vx += dx * f * 0.25; s.vy += dy * f * 0.25; t.vx -= dx * f; t.vy -= dy * f;
  });
  let cx = 0, cy = 0; ns.forEach(n => { cx += n.x; cy += n.y; }); cx /= ns.length || 1; cy /= ns.length || 1;
  const damp = drag ? 0.78 : 0.66;
  ns.forEach(n => {
    if (n.kind === 'area' && !drag) { n.vx += (450 - cx) * 0.002 * a + (450 - n.x) * 0.0015 * a; n.vy += (300 - cy) * 0.002 * a + (300 - n.y) * 0.0015 * a; }
    if (n.pin || drag === n) { n.vx = n.vy = 0; return; }
    n.vx *= damp; n.vy *= damp;
    const v = Math.hypot(n.vx, n.vy); if (v > 45) { n.vx *= 45 / v; n.vy *= 45 / v; }
    n.x += n.vx; n.y += n.vy;
  });
  NET.alpha = drag ? Math.max(a, 0.5) : a * 0.985;
}
function renderNet() {
  const st = $('#stage');
  if (!st.querySelector('.net')) {
    st.innerHTML = `<div class="net"><svg class="netsvg" id="netsvg"><g id="netg"><g id="netl"></g><g id="netn"></g></g></svg>
      <div class="netlegend"><span><i class="c alta"></i>Alta</span><span><i class="c media"></i>Média</span><span><i class="c baixa"></i>Baixa</span><span><i class="c none"></i>Sem prioridade</span><span><i class="sq"></i>Tema</span></div>
      <div class="nettools"><button type="button" class="btn" data-net="fit" title="Ver tudo">Ver tudo</button><button type="button" class="btn" data-net="relax" title="Soltar os nós fixados e voltar a arrumar">Reorganizar</button></div>
      <p class="nethint">Arrasta os nós · roda do rato aproxima · clica numa tarefa para a abrir · o + de um tema (dois cliques, ou Shift + arrastar a partir dele) cria uma tarefa nele</p></div>`;
    NET.fitted = false; wireNet();
  }
  netGraph(); netDraw(true);
  NET.alpha = Math.max(NET.alpha, NET.fitted ? 0.3 : 1);
  if (!NET.raf) netLoop();
}
function netLoop() {
  if (view !== 'net' || !$('#netsvg')) { NET.raf = 0; return; }
  if (NET.alpha > 0.02 || NET.drag) { netTick(); netDraw(false); }
  if (!NET.fitted && NET.alpha < 0.35) { netFit(); NET.fitted = true; }
  NET.raf = requestAnimationFrame(netLoop);
}
function netShort(s, n) { s = String(s || ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function netDraw(full) {
  const gl = $('#netl'), gn = $('#netn'); if (!gl) return;
  const q = $('#q').value.trim(), hit = n => !q || (n.kind === 'task' ? matches(n.task) : fold(n.label).includes(fold(q)));
  const focus = NET.hover || NET.focus, near = new Set();
  if (focus) { near.add(focus.id); NET.links.forEach(([s, t]) => { if (s === focus || t === focus) { near.add(s.id); near.add(t.id); } }); }
  const dim = n => (focus && !near.has(n.id)) || !hit(n);
  if (full) {
    gl.innerHTML = NET.links.map((l, i) => `<line data-l="${i}"/>`).join('');
    gn.innerHTML = [...NET.nodes.values()].map(n => {
      if (n.kind === 'area') return `<g class="nn area" data-n="${esc(n.id)}"><rect x="-17" y="-17" width="34" height="34" rx="8" style="fill:var(--c-${n.area.color})"/><path d="M-6 -6h12v12h-12z M-6 -2h12 M-6 2h12 M-2 -6v12 M2 -6v12" class="grid"/><text y="34" class="lb area">${esc(netShort(n.label, 30))}</text><title>${esc(n.label)}</title><g class="nadd" data-add="${esc(n.id)}" transform="translate(19,-19)"><circle r="9.5"/><path d="M-4 0h8M0 -4v8"/><title>Nova tarefa em ${esc(n.label)}</title></g></g>`;
      const t = n.task, col = PRIO_COL[t.prio] || 'var(--net-none)';
      return `<g class="nn task ${t.done ? 'done' : ''} ${t.overdue && !t.done ? 'late' : ''}" data-n="${esc(n.id)}"><circle r="${t.prio === 'alta' ? 11 : 9.5}" style="fill:${col}"/>${t.done ? '<path d="M-4 0l3 3 5-6" class="ckm"/>' : ''}<text y="27" class="lb">${esc(netShort(t.title, 34))}</text><title>${esc(t.title)}${t.due ? ' · ' + esc(dueLabel(t)) : ''}</title></g>`;
    }).join('');
  }
  const lines = gl.children;
  NET.links.forEach(([s, t], i) => { const el = lines[i]; if (!el) return; el.setAttribute('x1', s.x); el.setAttribute('y1', s.y); el.setAttribute('x2', t.x); el.setAttribute('y2', t.y); el.classList.toggle('dim', dim(s) || dim(t)); el.classList.toggle('hl', !!focus && (s === focus || t === focus)); });
  gn.querySelectorAll('[data-n]').forEach(g => { const n = NET.nodes.get(g.dataset.n); if (!n) return; g.setAttribute('transform', `translate(${n.x.toFixed(1)},${n.y.toFixed(1)})`); g.classList.toggle('dim', dim(n)); g.classList.toggle('foc', focus === n); });
  $('#netg').setAttribute('transform', `translate(${NET.tx},${NET.ty}) scale(${NET.k})`);
  if (NET.link || NET.ghost) netGhost();
}
// o fio (e a bolinha) da tarefa que está a nascer: enquanto se arrasta com Shift e enquanto a caixa do nome está aberta
function netGhost() {
  const g = $('#netg'); if (!g) return;
  let el = $('#netghost');
  const L = NET.link || NET.ghost;
  if (!L) { if (el) el.remove(); return; }
  if (!el) { el = document.createElementNS('http://www.w3.org/2000/svg', 'g'); el.id = 'netghost'; el.innerHTML = '<line class="gl"/><circle class="gc" r="10"/><path class="gp" d="M-4 0h8M0 -4v8"/>'; g.appendChild(el); }
  const [ln, c, pl] = el.children;
  ln.setAttribute('x1', L.from.x); ln.setAttribute('y1', L.from.y); ln.setAttribute('x2', L.x); ln.setAttribute('y2', L.y);
  c.setAttribute('cx', L.x); c.setAttribute('cy', L.y); pl.setAttribute('transform', `translate(${L.x},${L.y})`);
  el.style.setProperty('--gc', `var(--c-${L.from.area.color})`);
}
function netFit() {
  const svg = $('#netsvg'); if (!svg || !NET.nodes.size) return;
  const r = svg.getBoundingClientRect(); let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  NET.nodes.forEach(n => { x0 = Math.min(x0, n.x - 80); y0 = Math.min(y0, n.y - 60); x1 = Math.max(x1, n.x + 80); y1 = Math.max(y1, n.y + 75); });
  NET.k = Math.max(0.3, Math.min(1.6, Math.min(r.width / (x1 - x0), r.height / (y1 - y0))));
  NET.tx = (r.width - (x1 + x0) * NET.k) / 2; NET.ty = (r.height - (y1 + y0) * NET.k) / 2;
  netDraw(false);
}
function netPt(e) { const r = $('#netsvg').getBoundingClientRect(); return { x: (e.clientX - r.left - NET.tx) / NET.k, y: (e.clientY - r.top - NET.ty) / NET.k }; }
function wireNet() {
  const svg = $('#netsvg');
  svg.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const add = e.target.closest('[data-add]'); if (add) { e.preventDefault(); netAddAt(add.dataset.add); return; }
    const g = e.target.closest('[data-n]'); svg.setPointerCapture(e.pointerId);
    // Shift + arrastar a partir de um tema: puxa um fio e, onde se largar, nasce uma tarefa nesse tema
    if (g && e.shiftKey && g.dataset.n.startsWith('A:')) { e.preventDefault(); const n = NET.nodes.get(g.dataset.n), p = netPt(e); NET.link = { from: n, x: p.x, y: p.y, sx: e.clientX, sy: e.clientY }; netGhost(); return; }
    if (g) { const n = NET.nodes.get(g.dataset.n), p = netPt(e); NET.drag = n; n.dx = p.x - n.x; n.dy = p.y - n.y; n.moved = false; n.sx = e.clientX; n.sy = e.clientY; NET.alpha = Math.max(NET.alpha, 0.25); }
    else NET.pan = { x: e.clientX, y: e.clientY, tx: NET.tx, ty: NET.ty, moved: false };
  });
  svg.addEventListener('pointermove', e => {
    if (NET.link) { const p = netPt(e); NET.link.x = p.x; NET.link.y = p.y; netGhost(); return; }
    if (NET.drag) {
      const n = NET.drag, p = netPt(e); if (Math.hypot(e.clientX - n.sx, e.clientY - n.sy) > 3) n.moved = true;
      const nx = p.x - n.dx, ny = p.y - n.dy, ddx = nx - n.x, ddy = ny - n.y;
      n.x = nx; n.y = ny;
      // as tarefas fixadas (arrastadas antes, ou criadas com Shift) vão com o tema, à mesma distância
      if (n.kind === 'area') NET.links.forEach(([s, t]) => { if (s === n && t.pin) { t.x += ddx; t.y += ddy; t.movedWith = true; } });
      return;
    }
    if (NET.pan) { NET.pan.moved = NET.pan.moved || Math.hypot(e.clientX - NET.pan.x, e.clientY - NET.pan.y) > 3; NET.tx = NET.pan.tx + e.clientX - NET.pan.x; NET.ty = NET.pan.ty + e.clientY - NET.pan.y; netDraw(false); return; }
    const g = e.target.closest('[data-n]'), h = g ? NET.nodes.get(g.dataset.n) : null;
    if (h !== NET.hover) { NET.hover = h; netDraw(false); }
  });
  const up = e => {
    if (NET.link) {
      const L = NET.link; NET.link = null;
      if (e && e.type === 'pointerup' && Math.hypot(e.clientX - L.sx, e.clientY - L.sy) > 24) { NET.ghost = { from: L.from, x: L.x, y: L.y }; netGhost(); netAddAt(L.from.id, { x: L.x, y: L.y }); }
      else { NET.ghost = null; netGhost(); }
      return;
    }
    if (NET.drag) {
      const n = NET.drag; NET.drag = null;
      if (n.moved) { n.pin = true; NET.nodes.forEach(m => { delete m.movedWith; }); saveNetPos(); NET.alpha = Math.max(NET.alpha, 0.4); }
      else if (n.kind === 'task') openDrawer(n.task.id);
      else { NET.focus = NET.focus === n ? null : n; netDraw(false); }
    } else if (NET.pan) { if (!NET.pan.moved && NET.focus) { NET.focus = null; netDraw(false); } NET.pan = null; }
  };
  svg.addEventListener('dblclick', e => { const g = e.target.closest('[data-n^="A:"]'); if (g) netAddAt(g.dataset.n); });
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('pointerleave', () => { if (NET.hover) { NET.hover = null; netDraw(false); } });
  svg.addEventListener('wheel', e => {
    e.preventDefault();
    const r = svg.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    const k = Math.max(0.25, Math.min(3, NET.k * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022))));
    NET.tx = mx - (mx - NET.tx) * k / NET.k; NET.ty = my - (my - NET.ty) * k / NET.k; NET.k = k; netDraw(false);
  }, { passive: false });

}
$('#stage').addEventListener('click', e => {
  const b = e.target.closest('[data-net]'); if (!b) return;
  if (b.dataset.net === 'fit') netFit();
  if (b.dataset.net === 'relax') { NET.nodes.forEach(n => { n.pin = false; }); saveNetPos(); NET.alpha = 1; NET.fitted = false; }
});
$('#q').addEventListener('input', () => { if (view === 'net') netDraw(false); });

// criar uma tarefa a partir de um tema, na Rede: o «+» do tema (ou dois cliques no tema) abre uma caixa junto dele
function netAddAt(nid, at) {
  const n = NET.nodes.get(nid); if (!n || n.kind !== 'area') return;
  document.querySelector('.netadd')?.remove();
  const box = document.createElement('div'); box.className = 'netadd';
  box.innerHTML = `<div class="na-h"><i style="background:var(--c-${n.area.color})"></i>Nova tarefa em <b>${esc(n.label)}</b></div><input type="text" placeholder="O que há a fazer?" maxlength="300"><small>Enter cria (e podes escrever a seguinte) · Esc fecha</small>`;
  $('.net').appendChild(box);
  const place = () => { const r = $('#netsvg').getBoundingClientRect(), wr = $('.net').getBoundingClientRect(), o = at || n; const x = o.x * NET.k + NET.tx + (r.left - wr.left), y = o.y * NET.k + NET.ty + (r.top - wr.top); box.style.left = Math.max(10, Math.min(wr.width - box.offsetWidth - 10, x + 30)) + 'px'; box.style.top = Math.max(10, Math.min(wr.height - box.offsetHeight - 10, y - 20)) + 'px'; };
  place();
  const inp = box.querySelector('input'); inp.focus();
  const close = () => { box.remove(); document.removeEventListener('pointerdown', outside, true); if (at) { NET.ghost = null; netGhost(); } };
  const outside = e => { if (!box.contains(e.target)) close(); };
  setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
  inp.addEventListener('keydown', async e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Enter' || !inp.value.trim()) return;
    e.preventDefault();
    const title = inp.value.trim(); inp.value = ''; inp.disabled = true;
    const r = await TF.add({ title, area: n.area.none ? '' : n.area.id });
    inp.disabled = false; inp.focus();
    if (r && r.ok === false) { toast(r.error || 'Não consegui criar a tarefa.'); return; }
    // criada com Shift + arrastar: a tarefa fica onde se largou (a seguinte, um pouco abaixo)
    if (at && r && r.id) {
      netPos['T:' + r.id] = [Math.round(at.x), Math.round(at.y)];
      try { localStorage.setItem('tarefas.netpos', JSON.stringify(netPos)); } catch (x) { /* ok */ }
      at = { x: at.x, y: at.y + 46 }; NET.ghost = { from: n, x: at.x, y: at.y };
    }
    NET.alpha = Math.max(NET.alpha, 0.5);
    await load(true);
    toast('Tarefa criada em ' + n.label);
  });
}

if (TF.onCmd) TF.onCmd(c => { if (c && c.cmd === 'open' && c.id) { const go = () => { if (view !== 'board' && view !== 'list') { view = 'board'; } render(); openDrawer(c.id); }; if (S) go(); else load().then(go); } });
/* ---------- vista "Fazer primeiro": fila numerada que se ordena à mão (sincroniza com o Apolo) ---------- */
function fqList() { return S.tasks.filter(t => !t.done && +t.first > 0 && matches(t)).sort((a, b) => a.first - b.first || (a.created || 0) - (b.created || 0)); }
function fqNext() { return S.tasks.reduce((m, t) => Math.max(m, +t.first || 0), 0) + 1; }
function fqRow(t, i) {
  const a = areaById(t.area), color = a ? `var(--c-${a.color})` : '';
  const bits = [];
  if (a) bits.push(`<span class="fa"><i style="background:${color}"></i>${esc(a.name)}</span>`);
  if (t.due) bits.push(`<span class="${t.overdue ? 'late' : ''}">${t.overdue ? 'atrasada · ' : ''}${esc(dueLabel(t))}</span>`);
  if (t.prio) bits.push(prioSign(t.prio));
  return `<div class="fq ${i === 0 ? 'first' : ''} ${a ? '' : 'nocolor'}" data-id="${esc(t.id)}" data-fq="${esc(t.id)}" ${color ? `style="--cc:${color}"` : ''}>
    <span class="fg" title="Arrastar para mudar a ordem">⋮⋮</span><span class="fn">${i + 1}</span>
    <button class="ck" type="button" data-ck title="Feita" aria-label="Feita"></button>
    <div class="tt">${esc(t.title)}</div><div class="fm">${bits.join('')}</div>
    <span class="fops"><button class="ib" type="button" data-fqmove="-1" title="Subir" aria-label="Subir">↑</button><button class="ib" type="button" data-fqmove="1" title="Descer" aria-label="Descer">↓</button><button class="ib" type="button" data-fqout title="Tirar da fila" aria-label="Tirar da fila">✕</button></span></div>`;
}
function renderFirst() {
  const q = fqList(), inQ = new Set(q.map(t => t.id));
  const pr = t => ({ alta: 0, media: 1, baixa: 2 }[t.prio] ?? 3);
  const sug = S.tasks.filter(t => !t.done && !inQ.has(t.id) && matches(t) && (t.prio === 'alta' || (t.due && t.due <= S.today) || t.overdue))
    .sort((a, b) => pr(a) - pr(b) || String(a.due || '9').localeCompare(String(b.due || '9'))).slice(0, 12);
  const keep = $('#fqNew') ? $('#fqNew').value : '', foc = document.activeElement && document.activeElement.id === 'fqNew';
  const keepF = $('#fqFind') ? $('#fqFind').value : '', focF = document.activeElement && document.activeElement.id === 'fqFind';
  const html = `<div class="fqwrap">
    <div class="fqh"><span>FAZER PRIMEIRO · ${q.length}</span><span>${q.length > 1 ? 'arrasta ⋮⋮ para mudar a ordem' : ''}</span></div>
    <div class="fqlist" id="fqList">${q.map(fqRow).join('') || '<p class="fqempty">A fila está vazia. Junta tarefas a partir das sugestões, escreve uma nova aqui em baixo, ou abre uma tarefa e carrega em “Fazer primeiro”.</p>'}</div>
    <label class="fqadd"><span>+</span><input id="fqNew" placeholder="Tarefa nova direto para a fila (Enter)" autocomplete="off"></label>
    <div class="fqh sug"><span>PROCURAR UMA TAREFA PARA A FILA</span><span></span></div>
    <label class="fqfind"><span>⌕</span><input id="fqFind" placeholder="Escreve parte do título, das notas ou o tema…" autocomplete="off"></label>
    <div class="fqsug" id="fqRes"></div>
    ${sug.length ? `<div class="fqh sug"><span>SUGESTÕES · HOJE, ATRASADAS E ALTA PRIORIDADE</span><span></span></div>
    <div class="fqsug">${sug.map(t => { const a = areaById(t.area); return `<div class="fs" data-id="${esc(t.id)}"><div class="tt">${esc(t.title)}</div><div class="fm">${a ? `<span class="fa"><i style="background:var(--c-${a.color})"></i>${esc(a.name)}</span>` : ''}${t.due ? `<span class="${t.overdue ? 'late' : ''}">${esc(dueLabel(t))}</span>` : ''}${t.prio ? prioSign(t.prio) : ''}</div><button class="btn" type="button" data-fqadd="${esc(t.id)}">+ Pôr na fila</button></div>`; }).join('')}</div>` : ''}
  </div>`;
  // só se mexe no ecrã se a fila mudou — senão um clique a meio de um redesenho perdia-se
  const st = $('#stage'); if (st.dataset.fq !== html || !st.querySelector('.fqwrap')) { st.innerHTML = html; st.dataset.fq = html; }
  const ni = $('#fqNew'); if (ni) { ni.value = keep; if (foc) { ni.focus(); ni.setSelectionRange(keep.length, keep.length); } }
  const fi = $('#fqFind'); if (fi) { fi.value = keepF; if (focF) { fi.focus(); fi.setSelectionRange(keepF.length, keepF.length); } }
  fqFindRender();
}
/* procurar qualquer tarefa (por fazer, fora da fila) para a pôr em Fazer primeiro */
const fqNorm = x => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function fqFindRender() {
  const box = $('#fqRes'), fi = $('#fqFind'); if (!box || !fi) return;
  const words = fqNorm(fi.value).split(/\s+/).filter(Boolean);
  if (!words.length) { box.innerHTML = ''; return; }
  const inQ = new Set(fqList().map(t => t.id));
  const hits = S.tasks.filter(t => !t.done && !inQ.has(t.id)).filter(t => { const a = areaById(t.area); const hay = fqNorm(t.title + ' ' + (t.notes || '') + ' ' + (a ? a.name : '')); return words.every(w => hay.includes(w)); }).slice(0, 15);
  box.innerHTML = hits.length ? hits.map(t => { const a = areaById(t.area); return `<div class="fs" data-id="${esc(t.id)}"><div class="tt">${esc(t.title)}</div><div class="fm">${a ? `<span class="fa"><i style="background:var(--c-${a.color})"></i>${esc(a.name)}</span>` : ''}${t.due ? `<span class="${t.overdue ? 'late' : ''}">${esc(dueLabel(t))}</span>` : ''}${t.prio ? prioSign(t.prio) : ''}</div><button class="btn" type="button" data-fqadd="${esc(t.id)}">+ Pôr na fila</button></div>`; }).join('') : '<p class="fqempty">Nenhuma tarefa por fazer com essas palavras (as que já estão na fila não aparecem).</p>';
}
document.addEventListener('input', e => { if (e.target.id === 'fqFind') fqFindRender(); });
document.addEventListener('keydown', e => { if (e.target.id === 'fqFind' && e.key === 'Enter') { const b = $('#fqRes [data-fqadd]'); if (b) { e.preventDefault(); fqToggle(b.dataset.fqadd, true); } } if (e.target.id === 'fqFind' && e.key === 'Escape') { e.target.value = ''; fqFindRender(); } });
async function fqSet(ids) {
  // a ordem nova vê-se logo; depois grava-se tudo de uma vez
  ids.forEach((id, i) => { const t = byId(id); if (t) t.first = i + 1; });
  render();
  await TF.firstOrder(ids);
  load(true);
}
/* ☆ em todas as vistas: pôr ou tirar da fila «Fazer primeiro» sem abrir a tarefa (e no menu do botão direito, também na Rede) */
document.addEventListener('pointerdown', e => { if (e.target.closest('[data-qf]')) e.stopPropagation(); }, true);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-qf]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const el = b.closest('[data-id]'); const t = el && byId(el.dataset.id); if (!t) return;
  fqToggle(t.id, !(+t.first > 0));
}, true);
function qfMenu(t, x, y) {
  let m = $('#qfMenu'); if (!m) { m = document.createElement('div'); m.id = 'qfMenu'; m.className = 'qfmenu'; document.body.appendChild(m); }
  const on = +t.first > 0;
  m.innerHTML = `<button type="button" data-qfm="${esc(t.id)}">${on ? '★ Tirar de Fazer primeiro' : '☆ Pôr em Fazer primeiro'}</button><button type="button" data-qfo="${esc(t.id)}">Abrir a tarefa</button>`;
  m.style.left = Math.min(x, innerWidth - 230) + 'px'; m.style.top = Math.min(y, innerHeight - 90) + 'px'; m.hidden = false;
}
document.addEventListener('contextmenu', e => {
  let id = null;
  const el = e.target.closest('[data-id]'); if (el && byId(el.dataset.id)) id = el.dataset.id;
  if (!id) { const g = e.target.closest('.nn.task[data-n]'); if (g && typeof NET !== 'undefined') { const n = NET.nodes.get(g.dataset.n); if (n && n.task) id = n.task.id; } }
  const t = id && byId(id); if (!t || t.done) return;
  e.preventDefault(); qfMenu(t, e.clientX, e.clientY);
});
document.addEventListener('click', e => {
  const m = $('#qfMenu'); if (!m || m.hidden) return;
  const a = e.target.closest('[data-qfm]'), o = e.target.closest('[data-qfo]');
  m.hidden = true;
  if (a) { const t = byId(a.dataset.qfm); if (t) fqToggle(t.id, !(+t.first > 0)); e.stopPropagation(); }
  else if (o) { openDrawer(o.dataset.qfo); e.stopPropagation(); }
}, true);
async function fqToggle(id, on) {
  const t = byId(id); if (!t) return;
  // a fila muda logo no ecrã; a gravação (e a sincronização) segue por trás
  t.first = on ? fqNext() : 0;
  render();
  if (on) toast('Na fila “Fazer primeiro”.');
  try { await TF.change(id, { first: t.first }); } finally { load(true); }
}
$('#stage').addEventListener('click', e => {
  if (view !== 'first') return;
  const ad = e.target.closest('[data-fqadd]'); if (ad) { e.stopPropagation(); if (!ad.dataset.done) fqToggle(ad.dataset.fqadd, true); return; }
  const row = e.target.closest('[data-fq]'); if (!row) return;
  const id = row.dataset.fq;
  if (e.target.closest('[data-fqout]')) { e.stopPropagation(); fqToggle(id, false); return; }
  const mv = e.target.closest('[data-fqmove]');
  if (mv) { e.stopPropagation(); const ids = fqList().map(t => t.id), i = ids.indexOf(id), j = i + +mv.dataset.fqmove; if (j < 0 || j >= ids.length) return; ids.splice(i, 1); ids.splice(j, 0, id); fqSet(ids); }
}, true);
$('#stage').addEventListener('keydown', async e => {
  if (e.target.id !== 'fqNew' || e.key !== 'Enter' || !e.target.value.trim()) return;
  const title = e.target.value.trim(); e.target.value = '';
  const r = await TF.add({ title, due: '', first: fqNext() }); if (r && r.ok === false) toast(r.error);
  load(true);
});
// "+ Pôr na fila" reage logo ao carregar (não espera pelo largar do botão)
$('#stage').addEventListener('pointerdown', e => {
  if (view !== 'first' || e.button !== 0) return; const ad = e.target.closest('[data-fqadd]'); if (!ad || ad.dataset.done) return;
  ad.dataset.done = '1'; ad.textContent = '✓ Na fila'; ad.closest('.fs')?.classList.add('going'); fqToggle(ad.dataset.fqadd, true);
});
// arrastar pela pega ⋮⋮ para mudar a ordem: a linha segue o rato, as outras abrem espaço, e a página corre sozinha junto às margens
let fqDrag = null, fqNoClick = false;
document.addEventListener('click', e => { if (fqNoClick || (e.target.closest && e.target.closest('.fg'))) { e.stopPropagation(); e.preventDefault(); } }, true);
$('#stage').addEventListener('pointerdown', e => {
  if (view !== 'first' || e.button !== 0) return; const g = e.target.closest('.fg'); if (!g) return;
  const row = g.closest('.fq'), list = $('#fqList'); e.preventDefault(); try { row.setPointerCapture(e.pointerId); } catch (x) { /* ok */ }
  const r = row.getBoundingClientRect();
  const ph = document.createElement('div'); ph.className = 'fqph'; ph.style.height = r.height + 'px';
  row.before(ph);
  const L0 = list.getBoundingClientRect();   // a lista tem vidro (backdrop-filter): a linha flutua dentro dela, em posição absoluta
  Object.assign(row.style, { position: 'absolute', left: (r.left - L0.left) + 'px', top: (r.top - L0.top) + 'px', width: r.width + 'px', zIndex: 50, pointerEvents: 'none' });
  row.classList.add('dragging');
  fqDrag = { row, ph, list, id: row.dataset.fq, dy: e.clientY - r.top, y: e.clientY };
  fqDrag.timer = setInterval(fqAutoScroll, 30);
});
function fqPlace(y) {
  const D = fqDrag; if (!D) return;
  D.row.style.top = (y - D.dy - D.list.getBoundingClientRect().top) + 'px';
  const rows = [...D.list.querySelectorAll('.fq')].filter(x => x !== D.row);
  let before = null; for (const x of rows) { const r = x.getBoundingClientRect(); if (y < r.top + r.height / 2) { before = x; break; } }
  if (before) { if (D.ph.nextElementSibling !== before) D.list.insertBefore(D.ph, before); } else if (D.list.lastElementChild !== D.ph) D.list.appendChild(D.ph);
  // os números acompanham a posição
  let n = 0; for (const x of D.list.children) { if (x === D.row) continue; n++; if (x === D.ph) { D.row.querySelector('.fn').textContent = n; continue; } const f = x.querySelector('.fn'); if (f) f.textContent = n; }
}
function fqAutoScroll() {
  const D = fqDrag; if (!D) return; const st = $('#stage'), r = st.getBoundingClientRect(), m = 70;
  let v = 0; if (D.y < r.top + m) v = -Math.ceil((r.top + m - D.y) / 6); else if (D.y > r.bottom - m) v = Math.ceil((D.y - (r.bottom - m)) / 6);
  if (v) { st.scrollTop += v; fqPlace(D.y); }
}
$('#stage').addEventListener('pointermove', e => { if (!fqDrag) return; fqDrag.y = e.clientY; fqPlace(e.clientY); });
function fqDrop(cancel) {
  const D = fqDrag; if (!D) return; fqDrag = null; clearInterval(D.timer); fqNoClick = true; setTimeout(() => { fqNoClick = false; }, 0);
  const ids = []; for (const x of D.list.children) { if (x === D.ph) ids.push(D.id); else if (x !== D.row && x.dataset.fq) ids.push(x.dataset.fq); }
  D.ph.replaceWith(D.row); D.row.removeAttribute('style'); D.row.classList.remove('dragging');
  if (D.row.style) { const t = byId(D.id); const a = t && areaById(t.area); if (a) D.row.style.setProperty('--cc', `var(--c-${a.color})`); }
  const before = fqList().map(t => t.id);
  if (cancel || ids.join() === before.join()) { render(); return; }
  fqSet(ids);
}
$('#stage').addEventListener('pointerup', () => fqDrop(false));
$('#stage').addEventListener('pointercancel', () => fqDrop(true));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && fqDrag) fqDrop(true); });
