'use strict';
/*
 * Zeus para Android 0.10.0 — o que veio do Zeus do Mac 0.36.42–0.36.63:
 *   · Notas: espaçamento dos parágrafos (entre linhas; antes/depois) — guardado em cada parágrafo, como no Mac,
 *     e mantido quando se edita no tablet; anular/refazer; a pesquisa procura em todas as notas
 *   · Tarefas: calendário (Mês, Semana, Dia) com as tarefas com data e os eventos das contas Google (cada conta
 *     liga e desliga); links das notas de uma tarefa abrem; mostra quando a tarefa está marcada na agenda
 * Carregado antes de app.js: só funções e constantes.
 */

/* ================= Notas: espaçamento ================= */
const LH_OPTS = [['Simples', '1.2'], ['1,15', '1.4'], ['1,5', '1.6', 'normal'], ['Duplo', '2.1']];
const LH_OK = new Set(LH_OPTS.map(x => x[1]));
const SP_MT = '14px';
// estilos de bloco que se guardam (iguais aos do Mac: notasapp/notas.js, blockStyle)
function keepBlockStyle(tag, decl) {
  if (!/^(P|H1|H2|H3|LI|BLOCKQUOTE|DIV)$/.test(tag)) return false;
  const m = decl.match(/^(line-height|margin-top|margin-bottom)\s*:\s*(.+)$/i); if (!m) return false;
  const v = m[2].trim();
  return m[1].toLowerCase() === 'line-height' ? LH_OK.has(v) : (v === '0' || v === '0px' || v === SP_MT);
}
const spPop = document.createElement('div');
spPop.className = 'nspop'; spPop.hidden = true; document.body.appendChild(spPop);
document.addEventListener('pointerdown', e => { if (e.target.closest('.nspop')) e.preventDefault(); });
function selBlocks() {
  const body = $('#nBody'), s = getSelection(); if (!body || !s || !s.rangeCount) return [];
  const r = s.getRangeAt(0); if (!body.contains(r.commonAncestorContainer)) return [];
  const blockOf = n => { while (n && n !== body) { if (n.nodeType === 1 && /^(P|H1|H2|H3|LI|BLOCKQUOTE|DIV)$/.test(n.tagName) && n.parentElement && (n.parentElement === body || /^(UL|OL|BLOCKQUOTE)$/.test(n.parentElement.tagName))) return n; n = n.parentNode; } return null; };
  const all = [...body.querySelectorAll('p,h1,h2,h3,li,blockquote,div')].filter(x => blockOf(x) === x);
  const hit = all.filter(x => r.intersectsNode(x));
  if (hit.length) return hit;
  const b = blockOf(r.startContainer); return b ? [b] : [];
}
const hasSpace = (x, w) => parseFloat(getComputedStyle(x)[w === 'before' ? 'marginTop' : 'marginBottom']) > 0.5;
function openSpacing(btn) {
  if (!spPop.hidden) { spPop.hidden = true; return; }
  const blks = selBlocks();
  if (!blks.length) { toast('Toca primeiro no parágrafo (ou seleciona vários).'); return; }
  const lh = LH_OK.has(blks[0].style.lineHeight) ? blks[0].style.lineHeight : (/^H/.test(blks[0].tagName) ? '' : '1.6');
  const bef = blks.every(x => hasSpace(x, 'before')), aft = blks.every(x => hasSpace(x, 'after'));
  spPop.innerHTML = `<div class="hd">Espaço entre linhas</div>${LH_OPTS.map(([n, v, d]) => `<button data-lh="${v}" class="${v === lh ? 'on' : ''}"><i>${v === lh ? '✓' : ''}</i>${n}${d ? `<small>${d}</small>` : ''}</button>`).join('')}<hr><div class="hd">Entre parágrafos</div><button data-sp="before" class="${bef ? 'on' : ''}"><i>${bef ? '✓' : ''}</i>Espaço antes do parágrafo</button><button data-sp="after" class="${aft ? 'on' : ''}"><i>${aft ? '✓' : ''}</i>Espaço depois do parágrafo</button><p>Muda os parágrafos selecionados.</p>`;
  spPop.hidden = false;
  const r = btn.getBoundingClientRect(), w = spPop.offsetWidth;
  spPop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
  spPop.style.top = (r.bottom + 6) + 'px';
}
spPop.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const blks = selBlocks(); if (!blks.length) { spPop.hidden = true; return; }
  const o = b.dataset.lh ? { lh: b.dataset.lh } : { [b.dataset.sp]: !b.classList.contains('on') };
  blks.forEach(x => {
    if (o.lh) x.style.lineHeight = o.lh === '1.6' && !/^H/.test(x.tagName) ? '' : o.lh;
    if ('before' in o) { x.style.marginTop = ''; if (o.before !== hasSpace(x, 'before')) x.style.marginTop = o.before ? SP_MT : '0'; }
    if ('after' in o) { x.style.marginBottom = ''; if (o.after !== hasSpace(x, 'after')) x.style.marginBottom = o.after ? SP_MT : '0'; }
    if (!x.getAttribute('style')) x.removeAttribute('style');
  });
  editedSoon();
  const btn = document.querySelector('[data-act="nspace"]'); spPop.hidden = true; if (btn) openSpacing(btn);
});
document.addEventListener('click', e => { if (!spPop.hidden && e.target.isConnected && !e.target.closest('.nspop') && !e.target.closest('[data-act="nspace"]')) spPop.hidden = true; });
document.addEventListener('scroll', e => { if (!spPop.hidden && !(e.target.closest && e.target.closest('.nspop'))) spPop.hidden = true; }, true);

/* ================= Tarefas: links nas notas e evento na agenda ================= */
function taskNoteLinks(t) {
  const urls = []; const rx = /\b(?:https?:\/\/|www\.)[^\s<>"']+[^\s<>"'.,;:!?)\]]/gi; let m;
  while ((m = rx.exec(t.notes || '')) && urls.length < 6) { const u = /^https?:/i.test(m[0]) ? m[0] : 'https://' + m[0]; if (!urls.includes(u)) urls.push(u); }
  return urls.length ? `<div class="tsh-links">${urls.map(u => `<button data-act="openUrl" data-url="${esc(u)}">🔗 ${esc(u.replace(/^https?:\/\/(www\.)?/, '').slice(0, 50))}</button>`).join('')}</div>` : '';
}
function taskEvLine(t) {
  if (!t.ev) return '';
  const h = Math.floor(t.ev.dur / 60), mi = t.ev.dur % 60, d = (h ? h + ' h' : '') + (mi ? (h ? ' ' : '') + mi + ' min' : '');
  return `<p class="tsh-ev">📅 Na agenda${t.ev.label ? ' · ' + esc(t.ev.label) : ''}${t.time ? ` · ${esc(t.time)}, ${d}` : ' · dia todo'}<small>Mudar a data ou a hora aqui muda o evento quando o Mac sincronizar.</small></p>`;
}

/* ================= Tarefas: calendário (Mês, Semana, Dia) ================= */
const WD_SHORT = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
const CAL_H0 = 7, CAL_H1 = 24, CAL_HP = 48;   // horas mostradas e altura de cada hora (px)
const calFeeds = () => { const m = S.macCfg || {}, seen = new Map(); Object.values(m.ctxs || {}).forEach(c => { const f = c && c.feed; if (f && f.url && f.key && !seen.has(f.id || f.url)) seen.set(f.id || f.url, f); }); return [...seen.values()]; };
const feedName = f => f.label || f.account || 'Google';
const CAL_COLS = ['#4285F4', '#0B8043', '#8E24AA', '#E67C73', '#F6BF26'];
const CEV = {};   // cache: feedId|from|days → { at, events, busy, err }
const mondayOf = s => { const d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return ymd(d); };
function calRange() {
  const v = S.calView || 'month', a = S.calDay || ymd();
  if (v === 'day') return { from: a, days: 1 };
  if (v === 'week') return { from: mondayOf(a), days: 7 };
  const first = a.slice(0, 8) + '01';
  return { from: mondayOf(first), days: 42 };
}
function calEvents(from, days) {
  const out = [], seen = new Set();   // um evento que passa de um bloco de 31 dias para o seguinte aparece uma vez
  calFeeds().forEach((f, i) => {
    const fid = f.id || f.url; if ((S.calOff || {})[fid]) return;
    // o Apps Script dá no máximo 31 dias de cada vez
    for (let o = 0; o < days; o += 31) {
      const st = addDays(from, o), n = Math.min(31, days - o), k = fid + '|' + st + '|' + n, c = CEV[k] || (CEV[k] = {});
      if (!c.busy && (!c.at || Date.now() - c.at > 5 * 60 * 1000)) {
        c.busy = true;
        feedCall(f, { date: st, days: n }).then(d => { c.events = d.events || []; c.err = ''; }, e => { c.err = e.message; }).finally(() => { c.busy = false; c.at = Date.now(); if (S.view === 'tarefas' && S.tfView === 'cal') render(); });
      }
      (c.events || []).forEach(e => { const key = fid + '|' + (e.id || e.title) + '|' + e.start; if (seen.has(key)) return; seen.add(key); out.push(Object.assign({}, e, { feed: feedName(f), col: e.color || CAL_COLS[i % CAL_COLS.length] })); });
    }
  });
  return out;
}
const evDay = e => (e.allDay || !/T/.test(String(e.start)) ? String(e.start).slice(0, 10) : ymd(new Date(e.start)));
const minsOf = s => { const d = new Date(s); return isNaN(d) ? 0 : d.getHours() * 60 + d.getMinutes(); };
function calHTML(vis) {
  const v = S.calView || 'month', a = S.calDay || ymd(), today = ymd(), { from, days } = calRange();
  const tasks = vis.filter(t => t.due && !t.done);
  const evs = calEvents(from, days);
  const fs = calFeeds();
  const tDay = d => tasks.filter(t => t.due === d).sort((x, y) => (x.time || '99').localeCompare(y.time || '99'));
  const eDay = d => evs.filter(e => evDay(e) === d || (e.allDay && evDay(e) <= d && String(e.end).slice(0, 10) > d));
  const tChip = t => { const ar = areaById(t.area); return `<button class="cal-t" data-act="topen" data-id="${esc(t.id)}" style="--cc:${ar ? `var(--c-${ar.color})` : 'var(--muted)'}">${t.time ? `<b>${esc(t.time)}</b> ` : ''}${esc(t.title)}</button>`; };
  const eChip = e => `<div class="cal-e" style="--ec:${esc(e.col)}">${e.allDay ? '' : `<b>${hhmm(e.start)}</b> `}${esc(e.title)}</div>`;
  let title, grid;
  if (v === 'month') {
    const d0 = new Date(a + 'T12:00:00');
    title = `${MES_LONG[d0.getMonth()]} ${d0.getFullYear()}`;
    const cells = []; for (let i = 0; i < 42; i++) cells.push(addDays(from, i));
    grid = `<div class="cal-m"><div class="cal-wd">${WD_SHORT.map(w => `<span>${w}</span>`).join('')}</div><div class="cal-mg">${cells.map(d => {
      const tt = tDay(d), ee = eDay(d), items = ee.map(eChip).concat(tt.map(tChip)), more = items.length - 4;
      return `<div class="cal-c ${d.slice(0, 7) !== a.slice(0, 7) ? 'out' : ''} ${d === today ? 'today' : ''}" data-act="calday" data-d="${d}"><span class="n">${+d.slice(8)}</span>${items.slice(0, 4).join('')}${more > 0 ? `<small>+${more}</small>` : ''}</div>`;
    }).join('')}</div></div>`;
  } else {
    const ds = []; for (let i = 0; i < days; i++) ds.push(addDays(from, i));
    const d0 = new Date(from + 'T12:00:00'), d1 = new Date(addDays(from, days - 1) + 'T12:00:00');
    title = v === 'day' ? new Date(a + 'T12:00:00').toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' }) : `${d0.getDate()} ${MES_LONG[d0.getMonth()].slice(0, 3)} – ${d1.getDate()} ${MES_LONG[d1.getMonth()].slice(0, 3)} ${d1.getFullYear()}`;
    const hours = []; for (let h = CAL_H0; h < CAL_H1; h++) hours.push(h);
    const nowM = new Date().getHours() * 60 + new Date().getMinutes();
    const block = (top, hgt, html, cls, extra) => `<div class="cal-b ${cls}" style="top:${top}px;height:${Math.max(22, hgt)}px;${extra}">${html}</div>`;
    const pos = m => (Math.max(CAL_H0 * 60, m) - CAL_H0 * 60) / 60 * CAL_HP;
    grid = `<div class="cal-w ${v}" style="--n:${days}">
      <div class="cal-wh"><span></span>${ds.map(d => { const x = new Date(d + 'T12:00:00'); return `<button class="${d === today ? 'today' : ''}" data-act="calday" data-d="${d}"><small>${WD_SHORT[(x.getDay() + 6) % 7]}</small><b>${x.getDate()}</b></button>`; }).join('')}</div>
      <div class="cal-ad"><span>dia</span>${ds.map(d => `<div>${eDay(d).filter(e => e.allDay).map(eChip).join('')}${tDay(d).filter(t => !t.time).map(tChip).join('')}</div>`).join('')}</div>
      <div class="cal-hg" style="height:${hours.length * CAL_HP}px">
        <div class="cal-hl">${hours.map(h => `<span style="top:${(h - CAL_H0) * CAL_HP}px">${String(h).padStart(2, '0')}:00</span>`).join('')}</div>
        ${ds.map(d => `<div class="cal-col" data-d="${d}">${hours.map(h => `<button class="cal-slot" data-act="calnew" data-d="${d}" data-h="${h}" style="top:${(h - CAL_H0) * CAL_HP}px" aria-label="Nova tarefa às ${h}h"></button>`).join('')}
          ${eDay(d).filter(e => !e.allDay).map(e => { const s = evDay(e) < d ? 0 : minsOf(e.start), en = ymd(new Date(e.end)) > d ? 24 * 60 : minsOf(e.end); return block(pos(s), pos(en) - pos(s), `<b>${hhmm(e.start)}</b> ${esc(e.title)}`, 'ev', `--ec:${esc(e.col)}`); }).join('')}
          ${tDay(d).filter(t => t.time).map(t => { const s = +t.time.slice(0, 2) * 60 + +t.time.slice(3), dur = (t.ev && t.ev.dur) || 30, ar = areaById(t.area); return `<button class="cal-b tk" data-act="topen" data-id="${esc(t.id)}" style="top:${pos(s)}px;height:${Math.max(26, dur / 60 * CAL_HP)}px;--cc:${ar ? `var(--c-${ar.color})` : 'var(--muted)'}"><b>${esc(t.time)}</b> ${esc(t.title)}</button>`; }).join('')}
          ${d === today && nowM >= CAL_H0 * 60 ? `<i class="cal-now" style="top:${pos(nowM)}px"></i>` : ''}</div>`).join('')}
      </div></div>`;
  }
  const errs = Object.values(CEV).filter(c => c.err).length;
  return `<div class="cal">
    <div class="cal-top"><button class="tb" data-act="calmove" data-n="-1" aria-label="Anterior">‹</button><button class="btn ghost sm" data-act="calmove" data-n="0">Hoje</button><button class="tb" data-act="calmove" data-n="1" aria-label="Seguinte">›</button><h2>${esc(title.charAt(0).toUpperCase() + title.slice(1))}</h2><span class="grow"></span>
      <div class="seg2">${[['month', 'Mês'], ['week', 'Semana'], ['day', 'Dia']].map(([k, l]) => `<button class="${v === k ? 'on' : ''}" data-act="calview" data-v="${k}">${l}</button>`).join('')}</div></div>
    ${fs.length ? `<div class="chips">${fs.map((f, i) => { const id = f.id || f.url, off = (S.calOff || {})[id]; return `<button class="chip ${off ? '' : 'on'}" data-act="calfeed" data-f="${esc(id)}"><i class="cdot" style="background:${CAL_COLS[i % CAL_COLS.length]}"></i>${esc(feedName(f))}</button>`; }).join('')}${errs ? '<small class="err">Não foi possível ler a agenda de uma conta.</small>' : ''}</div>` : '<p class="hint">Os eventos das contas Google aparecem aqui quando o Zeus do Mac sincronizar as contas da agenda.</p>'}
    ${grid}
  </div>`;
}
const V10_ACTS = new Set(['nspace', 'calview', 'calmove', 'calday', 'calnew', 'calfeed']);
function v10Click(e) {
  const b = e.target.closest('[data-act]'); if (!b || !V10_ACTS.has(b.dataset.act)) return false;
  const v = S.calView || 'month', a = S.calDay || ymd();
  switch (b.dataset.act) {
    case 'nspace': openSpacing(b); break;
    case 'calview': S.calView = b.dataset.v; savePrefs(); render(true); break;
    case 'calmove': {
      const n = +b.dataset.n;
      if (!n) S.calDay = ymd();
      else if (v === 'day') S.calDay = addDays(a, n);
      else if (v === 'week') S.calDay = addDays(a, 7 * n);
      else { const d = new Date(a.slice(0, 8) + '15T12:00:00'); d.setMonth(d.getMonth() + n); S.calDay = ymd(d).slice(0, 8) + '01'; }
      render(true); break;
    }
    case 'calday': S.calDay = b.dataset.d; S.calView = 'day'; render(true); break;
    case 'calnew': {
      const d = b.dataset.d, h = String(b.dataset.h).padStart(2, '0') + ':00';
      const n = prompt(`Nova tarefa para ${new Date(d + 'T12:00:00').toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}, às ${h}`);
      if (n && n.trim()) { taskAdd(n, { due: d, time: h }); toast('Tarefa criada'); }
      break;
    }
    case 'calfeed': S.calOff = Object.assign({}, S.calOff, { [b.dataset.f]: !(S.calOff || {})[b.dataset.f] }); savePrefs(); render(true); break;
  }
  return true;
}
