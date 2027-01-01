'use strict';
/* Notas do Zeus — pastas, favoritas, editor (sempre Arial), cópia em Word, gravação e transcrição de reuniões. */
const Z = window.notasApp;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fold = t => String(t || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const HL = { yellow: '#fff1a6', green: '#c6f3cc', blue: '#c9e4ff', pink: '#ffd3e4', orange: '#ffe1bd' };
const HL_NAMES = { yellow: 'Amarelo', green: 'Verde', blue: 'Azul', pink: 'Rosa', orange: 'Laranja' };
const COLORS = [['', 'Automática'], ['#c62828', 'Vermelho'], ['#e65100', 'Laranja'], ['#2e7d32', 'Verde'], ['#1a5fb4', 'Azul'], ['#6a1b9a', 'Roxo'], ['#757575', 'Cinzento']];
// tamanhos em pontos, como no Word e no Google Docs (12 pt = o texto normal; 1 pt = 1,333 px no ecrã)
const SIZES = [9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 36];
const BASE = 12;
const PT = px => { const v = px * 0.75, r = Math.round(v); return Math.abs(v - r) < 0.3 ? r : Math.round(v * 2) / 2; };   // px → pt (os px guardam-se inteiros: 19 px = 14 pt)
const PX = pt => Math.round(pt / 0.75);
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

let L = { where: {}, folders: [], notes: [] };
let view = 'all';            // all | fav | recent | f:<pasta>
let cur = null;              // nota aberta { id, title, html, fav, folder, audioUrl… }
let q = '', qIds = null;
let jobs = [];
let dirty = false, saveT = null, savedAt = 0, saving = false;
let addingFolder = false, editingFolder = null, confirmDel = null;
/* subpastas e meses: o que está fechado fica lembrado */
let addingSub = null;
const fName = f => f.includes('/') ? f.slice(f.indexOf('/') + 1) : f;      // nome que se vê
const fNice = f => String(f || '').replace('/', ' › ');                   // «Pasta › Subpasta»
const inFolder = (nf, f) => nf === f;   // cada nota aparece só na pasta (ou subpasta) onde está
const lsGet = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ok */ } };
let fClosed = new Set(lsGet('notas.fclosed', []));      // pastas com as subpastas fechadas
let mOpen = lsGet('notas.mopen', {});
// cores das pastas (as subpastas ficam com a cor da pasta-mãe, se não tiverem a sua)
let fCol = lsGet('notas.fcol', {}), colPick = null;
// as cores vêm do Zeus (ficam iguais no Apolo); as que só estavam neste ecrã passam para lá da primeira vez
async function fColLoad() {
  try {
    const r = await Z.folderColors();
    if (r && r.at) { if (JSON.stringify(r.fcols) !== JSON.stringify(fCol)) { fCol = r.fcols || {}; lsSet('notas.fcol', fCol); renderSide(); renderList(); renderDrive(); } }
    else if (Object.keys(fCol).length) await Z.setFolderColors(fCol);
  } catch (e) { /* fica a cópia local */ }
}
function fColSave() { lsSet('notas.fcol', fCol); Z.setFolderColors(fCol).catch(() => {}); }
const F_COLS = ['#E5534B', '#F0883E', '#D4A72C', '#57AB5A', '#39C5CF', '#539BF5', '#986EE2', '#E275AD', '#8B949E'];
const fColor = f => fCol[f] || (f && f.includes('/') ? fCol[f.split('/')[0]] : '') || '';                     // meses abertos/fechados à mão: { 'pasta|2026-11': true/false }
let lastColor = '#c62828', lastHl = 'yellow';

function when(ms) {
  const d = new Date(ms), now = new Date(), diff = (now - d) / 60000;
  if (diff < 1) return 'agora';
  if (diff < 60) return `há ${Math.floor(diff)} min`;
  if (d.toDateString() === now.toDateString()) return 'hoje, ' + d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  const y = new Date(); y.setDate(y.getDate() - 1);
  if (d.toDateString() === y.toDateString()) return 'ontem';
  if (now - d < 6 * 864e5) return d.toLocaleDateString('pt-PT', { weekday: 'long' });
  return d.toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric' }).replace('.', '');
}

/* ================================================================== */
/* Limpeza do HTML: só ficam as formatações que o editor sabe fazer      */
/* ================================================================== */
const KEEP = { P: 'p', DIV: 'p', H1: 'h1', H2: 'h2', H3: 'h3', H4: 'h3', UL: 'ul', OL: 'ol', LI: 'li', BLOCKQUOTE: 'blockquote', HR: 'hr', BR: 'br', B: 'b', STRONG: 'b', I: 'i', EM: 'i', U: 'u', S: 's', STRIKE: 's', DEL: 's', A: 'a', SPAN: 'span', FONT: 'span', MARK: 'span' };
const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED', 'NOSCRIPT', 'TEMPLATE', 'SVG', 'MATH', 'IMG', 'VIDEO', 'AUDIO', 'CANVAS', 'INPUT', 'BUTTON', 'SELECT', 'TEXTAREA', 'META', 'LINK', 'TITLE', 'HEAD']);
const BLOCK = new Set(['p', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'blockquote', 'hr']);
const okColor = c => { c = String(c || '').trim(); return /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(c) && !/rgba\([^)]*,\s*0\s*\)/i.test(c) ? c : ''; };
const NAMED_SIZE = { 'x-small': 12, small: 14, medium: 16, large: 18, 'x-large': 24, 'xx-large': 32, 'xxx-large': 40 };
function okSize(v) {
  v = String(v || '').trim();
  if (NAMED_SIZE[v]) return NAMED_SIZE[v];
  const m = /^([\d.]+)(px|pt)$/.exec(v); if (!m) return 0;
  const px = m[2] === 'pt' ? +m[1] / 0.75 : +m[1];
  return px >= 8 && px <= 96 ? Math.round(px) : 0;
}
function cleanStyle(el, tag) {
  const st = el.style, out = [];
  if (!st) return '';
  const c = okColor(st.color || (tag === 'FONT' ? el.getAttribute('color') : ''));
  if (c) out.push('color:' + c);
  const bg = okColor(st.backgroundColor || (tag === 'MARK' ? HL.yellow : ''));
  if (bg && !/^(#fff(fff)?|rgb\(255,\s*255,\s*255\))$/i.test(bg)) out.push('background-color:' + bg);
  const sz = okSize(st.fontSize); if (sz) out.push('font-size:' + sz + 'px');
  if (/^(bold|[6-9]00)$/.test(st.fontWeight)) out.push('font-weight:bold');
  if (st.fontStyle === 'italic') out.push('font-style:italic');
  const td = st.textDecorationLine || st.textDecoration || '';
  if (/underline/.test(td)) out.push('text-decoration:underline');
  if (/line-through/.test(td)) out.push((/underline/.test(td) ? 'text-decoration:underline line-through' : 'text-decoration:line-through'));
  return out.join(';');
}
/* espaçamento dos parágrafos (como no Google Docs): entre linhas e antes/depois, guardado em cada parágrafo */
const LH = [['Simples', '1.2'], ['1,15', '1.4'], ['1,5', '1.6', 'normal'], ['Duplo', '2.1']];
const LH_OK = new Set(LH.map(x => x[1]));
const MT = '14px';
function blockStyle(n, tag) {
  const st = n.style, out = [];
  if ((tag === 'p' || /^h/.test(tag)) && okSize(st.fontSize)) out.push('font-size:' + okSize(st.fontSize) + 'px');
  const lh = String(st.lineHeight || '').trim(); if (LH_OK.has(lh)) out.push('line-height:' + lh);
  if (st.marginTop === '0px' || st.marginTop === '0') out.push('margin-top:0'); else if (st.marginTop === MT) out.push('margin-top:' + MT);
  if (st.marginBottom === '0px' || st.marginBottom === '0') out.push('margin-bottom:0'); else if (st.marginBottom === MT) out.push('margin-bottom:' + MT);
  return out.join(';');
}
function cleanInto(src, dst, doc) {
  for (const n of [...src.childNodes]) {
    if (n.nodeType === 3) { dst.appendChild(doc.createTextNode(n.nodeValue)); continue; }
    if (n.nodeType !== 1) continue;
    const T = n.tagName;
    if (DROP.has(T)) continue;
    const tag = KEEP[T];
    if (!tag) { cleanInto(n, dst, doc); continue; }          // elemento desconhecido: fica só o conteúdo
    const el = doc.createElement(tag);
    if (tag === 'a') {
      const href = n.getAttribute('href') || '';
      if (/^(https?:|mailto:)/i.test(href)) el.setAttribute('href', href); else { cleanInto(n, dst, doc); continue; }
    }
    if (tag === 'span') {
      const cls = n.getAttribute('class') || '';
      if (/\bts\b/.test(cls) && /^\d+$/.test(n.getAttribute('data-t') || '')) { el.className = 'ts'; el.setAttribute('data-t', n.getAttribute('data-t')); el.setAttribute('contenteditable', 'false'); }
      else if (/\bsrc\b/.test(cls)) el.className = 'src';
      const st = cleanStyle(n, T);
      if (st) el.setAttribute('style', st);
      if (!el.className && !st) { cleanInto(n, dst, doc); continue; }   // <span> sem nada: desfaz-se
    }
    if (tag === 'ul' && /\btodo\b/.test(n.getAttribute('class') || '')) el.className = 'todo';
    if (tag === 'hr') { const m = /\bhw([234])\b/.exec(n.getAttribute('class') || ''); if (m) el.className = 'hw' + m[1]; }
    if (tag === 'li' && n.hasAttribute('data-done')) el.setAttribute('data-done', '');
    if (/^(p|h1|h2|h3|li|blockquote)$/.test(tag) && n.style) { const bs = blockStyle(n, tag); if (bs) el.setAttribute('style', bs); }
    cleanInto(n, el, doc);
    // <div> com blocos lá dentro: desfaz-se em vez de criar parágrafos dentro de parágrafos
    if ((T === 'DIV' || BLOCK.has(tag) && tag !== 'li' && tag !== 'blockquote' && tag !== 'ul' && tag !== 'ol') && [...el.children].some(c => BLOCK.has(c.tagName.toLowerCase()))) { while (el.firstChild) dst.appendChild(el.firstChild); continue; }
    dst.appendChild(el);
  }
}
function sanitize(html) {
  const d = new DOMParser().parseFromString('<body>' + String(html || '') + '</body>', 'text/html');
  const box = document.createElement('div');
  cleanInto(d.body, box, document);
  // texto solto no topo vai para dentro de parágrafos
  const out = document.createElement('div');
  let p = null;
  for (const n of [...box.childNodes]) {
    const isBlock = n.nodeType === 1 && BLOCK.has(n.tagName.toLowerCase());
    if (isBlock) { p = null; out.appendChild(n); continue; }
    if (n.nodeType === 3 && !n.nodeValue.trim() && !p) continue;
    if (!p) { p = document.createElement('p'); out.appendChild(p); }
    p.appendChild(n);
  }
  return out.innerHTML;
}

/* ================================================================== */
/* Texto → blocos para a cópia em Word                                  */
/* ================================================================== */
function runsOf(node, stopAt) {
  const out = [];
  const walk = n => {
    if (n.nodeType === 3) {
      if (!n.nodeValue) return;
      const r = { x: n.nodeValue.replace(/\s+/g, ' ') };
      for (let a = n.parentNode; a && a !== stopAt; a = a.parentNode) {
        if (a.nodeType !== 1) continue;
        const T = a.tagName;
        if (T === 'B' || T === 'STRONG') r.b = true;
        if (T === 'I' || T === 'EM') r.i = true;
        if (T === 'U') r.u = true;
        if (T === 'S') r.s = true;
        if (T === 'A' && !r.a) r.a = a.getAttribute('href');
        if (a.classList && a.classList.contains('ts')) r.mono = true;
        const st = a.style;
        if (st) {
          if (!r.c && st.color) r.c = st.color;
          if (!r.bg && st.backgroundColor) r.bg = st.backgroundColor;
          if (!r.sz && st.fontSize) r.sz = okSize(st.fontSize);
          if (/bold|[6-9]00/.test(st.fontWeight)) r.b = true;
          if (st.fontStyle === 'italic') r.i = true;
          const td = st.textDecorationLine || '';
          if (/underline/.test(td)) r.u = true;
          if (/line-through/.test(td)) r.s = true;
        }
      }
      out.push(r);
      return;
    }
    if (n.nodeType !== 1) return;
    if (n.tagName === 'BR') { out.push({ br: true }); return; }
    if (n.tagName === 'UL' || n.tagName === 'OL') return;     // listas dentro de listas tratam-se à parte
    for (const c of n.childNodes) walk(c);
  };
  for (const c of node.childNodes) walk(c);
  // tira o espaço do princípio e do fim
  while (out.length && out[0].x != null && !out[0].x.trim()) out.shift();
  if (out.length && out[0].x) out[0].x = out[0].x.replace(/^\s+/, '');
  if (out.length && out[out.length - 1].x) out[out.length - 1].x = out[out.length - 1].x.replace(/\s+$/, '');
  return out;
}
function toBlocks(root) {
  const out = []; let listId = 0;
  const list = (el, level) => {
    const kind = el.tagName === 'OL' ? 'ol' : el.classList.contains('todo') ? 'todo' : 'ul';
    const id = ++listId;
    for (const li of el.children) {
      if (li.tagName !== 'LI') continue;
      out.push({ t: 'li', list: kind, listId: id, level, done: li.hasAttribute('data-done'), runs: runsOf(li, li) });
      for (const sub of li.children) if (sub.tagName === 'UL' || sub.tagName === 'OL') list(sub, level + 1);
    }
  };
  for (const el of root.children) {
    const T = el.tagName;
    if (T === 'HR') { const m = /\bhw([234])\b/.exec(el.className || ''); out.push({ t: 'hr', w: m ? +m[1] : 1 }); continue; }
    if (T === 'UL' || T === 'OL') list(el, 0);
    else if (T === 'H1' || T === 'H2' || T === 'H3') out.push({ t: T.toLowerCase(), runs: runsOf(el, el) });
    else if (T === 'BLOCKQUOTE') {
      const kids = [...el.children].filter(c => BLOCK.has(c.tagName.toLowerCase()));
      if (kids.length) kids.forEach(k => out.push({ t: 'quote', runs: runsOf(k, k) }));
      else out.push({ t: 'quote', runs: runsOf(el, el) });
    } else out.push({ t: 'p', runs: runsOf(el, el) });
  }
  return out;
}

/* ================================================================== */
/* Lista e pastas                                                       */
/* ================================================================== */
let loadPending = false, dragSince = 0;
// «a arrastar» só conta enquanto há mesmo um arrasto: se o fim se perder, desliga-se sozinho (senão nada novo aparecia no ecrã)
const dragging = () => document.body.classList.contains('dragnote') && Date.now() - dragSince < 20000;
function dragDone() { if (!document.body.classList.contains('dragnote')) return; document.body.classList.remove('dragnote'); setTimeout(() => { if (loadPending) { loadPending = false; renderSide(); renderList(); renderSync(); renderDrive(); } else if (drivePending) renderDrive(); }, 0); }
['dragend', 'drop'].forEach(k => window.addEventListener(k, () => setTimeout(dragDone, 0), true));
['mouseup', 'pointerdown', 'keydown'].forEach(k => window.addEventListener(k, () => setTimeout(dragDone, 0), true));
new MutationObserver(() => { if (document.body.classList.contains('dragnote')) dragSince = Date.now(); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
document.addEventListener('dragend', () => setTimeout(() => { if (loadPending && !document.body.classList.contains('dragnote')) { loadPending = false; renderSide(); renderList(); renderSync(); renderDrive(); } }, 0));
async function load(keepCur = true) {
  L = (await Z.list()) || L;
  fColLoad();
  if (cur && !L.notes.some(n => n.id === cur.id)) { cur = null; showNote(null); }
  else if (cur) {
    const n = L.notes.find(x => x.id === cur.id); cur.folder = n.folder; cur.fav = n.fav; renderMeta();
    // a nota aberta mudou fora daqui (Apolo, tablet) e não há nada por gravar: mostra o que está mesmo guardado
    if (!dirty && !saving && n.updated && cur.updated && Math.abs(n.updated - cur.updated) > 1500) openNote(cur.id);
  }
  // a meio de um arrasto não se redesenha nada (a pasta por baixo do rato era trocada e a largada perdia-se): fica para o fim
  if (dragging()) { loadPending = true; return; }
  renderSide(); renderList(); renderSync(); renderDrive();
  if (!keepCur && !cur && filtered().length) openNote(filtered()[0].id);
}
function filtered() {
  if (view === 'trash') return [];
  let ns = L.notes;
  // a pesquisa procura em todas as notas, seja qual for a pasta aberta
  if (q) {
    const words = fold(q).split(/\s+/).filter(Boolean);
    return ns.filter(n => (qIds && qIds.has(n.id)) || words.every(w => fold(n.title + ' ' + n.excerpt).includes(w)));
  }
  if (view === 'fav') ns = ns.filter(n => n.fav);
  else if (view === 'recent') ns = ns.filter(n => Date.now() - n.updated < 7 * 864e5);
  else if (view === 'root') ns = ns.filter(n => !n.folder);
  else if (view.startsWith('f:')) ns = ns.filter(n => inFolder(n.folder, view.slice(2)));
  if (q) {
    const words = fold(q).split(/\s+/).filter(Boolean);
    ns = ns.filter(n => (qIds && qIds.has(n.id)) || words.every(w => fold(n.title + ' ' + n.excerpt).includes(w)));
  }
  return ns;
}
const FOLDER_SVG = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
function renderSide() {
  const n = L.notes, recent = n.filter(x => Date.now() - x.updated < 7 * 864e5).length, rootN = n.filter(x => !x.folder).length;
  const item = (id, icon, name, count, own, extra) => {
    if (own && editingFolder === name) return `<div class="newf ${name.includes('/') ? 'sub' : ''}"><input id="renF" value="${esc(fName(name))}" maxlength="80" data-old="${esc(name)}"></div>`;
    const del = confirmDel === 'folder:' + name, isSub = own && name.includes('/');
    const subs = own && !isSub ? L.folders.filter(f => f.name.startsWith(name + '/')) : [];
    const tw = own && !isSub ? `<button class="tw ${subs.length ? '' : 'none'}" type="button" data-tw="${esc(name)}" aria-label="Abrir ou fechar as subpastas">${fClosed.has(name) ? '▸' : '▾'}</button>` : '';
    const col = own ? fColor(name) : '';
    const actId = drivePath != null ? (drivePath ? 'f:' + drivePath : 'drive') : view;
    const pc = isSub ? fColor(name.split('/')[0]) : col;
    return `<div class="f ${actId === id ? 'on' : ''} ${isSub ? 'sub' : own ? 'top' : ''} ${col ? 'hascol' : ''}" ${pc ? `data-pc style="--pc:${pc}${col ? ';--fc:' + col : ''}"` : ''} role="button" tabindex="0" title="${esc(own ? fNice(name) + (isSub ? '' : ' · duplo clique abre ou fecha as subpastas') : name)}" data-view="${esc(id)}" ${own ? `data-drop="${esc(name)}"` : id === 'root' ? 'data-drop=""' : ''} ${col && !pc ? `style="--fc:${col}"` : ''}>${tw}<span class="fi">${col && own ? icon.replace('fill="none"', `fill="${col}" fill-opacity=".6"`) : icon}</span><span class="n">${esc(own ? fName(name) : name)}</span>
      ${own && colPick === name ? `<span class="fcols">${F_COLS.map(c => `<button type="button" data-setcol="${c}" style="background:${c}" class="${fCol[name] === c ? 'on' : ''}" aria-label="Cor"></button>`).join('')}<button type="button" data-setcol="" class="none" title="Sem cor">✕</button></span>` : ''}
      ${own ? `<span class="ops"><button class="ico" type="button" data-col="${esc(name)}" title="Cor da pasta">●</button>${!isSub ? `<button class="ico" type="button" data-addsub="${esc(name)}" title="Nova subpasta">+</button>` : ''}<button class="ico" type="button" data-ren="${esc(name)}" title="Mudar o nome">✎</button><button class="ico ${del ? 'warn' : ''}" type="button" data-delf="${esc(name)}" title="${del ? `Carrega outra vez para apagar (as notas passam para ${isSub ? esc(name.split('/')[0]) : 'Sem pasta'})` : isSub ? 'Apagar a subpasta' : 'Apagar a pasta'}">✕</button></span>` : ''}
      <span class="c">${count || ''}</span></div>`;
  };
  const tops = L.folders.filter(f => !f.name.includes('/'));
  const tree = tops.map(f => {
    const subs = L.folders.filter(x => x.name.startsWith(f.name + '/'));
    const open = !fClosed.has(f.name) || (view.startsWith('f:' + f.name + '/'));
    return item('f:' + f.name, FOLDER_SVG, f.name, f.count, true)
      + (open ? subs.map(x => item('f:' + x.name, FOLDER_SVG, x.name, x.count, true)).join('') : '')
      + (addingSub === f.name ? `<div class="newf sub"><input id="newSub" data-parent="${esc(f.name)}" placeholder="Nome da subpasta" maxlength="80"></div>` : '');
  }).join('');
  $('#side').innerHTML =
    `<div class="side-top">` + item('drive', '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>', 'Pastas', '') +
    item('all', '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h10"/></svg>', 'Todas', n.length) +
    item('fav', '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3l2.6 5.6 6 .6-4.5 4 1.3 6-5.4-3.2-5.4 3.2 1.3-6-4.5-4 6-.6z"/></svg>', 'Favoritas', n.filter(x => x.fav).length) +
    item('recent', '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>', 'Recentes', recent) + `</div>` +
    `<div class="lbl lblsz">Pastas<span class="szb"><button type="button" data-sidesz="-1" title="Pastas mais pequenas"${sideSz() <= 0 ? ' disabled' : ''}>A−</button><button type="button" data-sidesz="1" title="Pastas maiores"${sideSz() >= 2 ? ' disabled' : ''}>A+</button></span></div>` +
    tree +
    (rootN && L.folders.length ? item('root', FOLDER_SVG.replace('stroke-linejoin', 'stroke-dasharray="2 2" stroke-linejoin'), 'Sem pasta', rootN) : '') +
    `<div class="f trash ${view === 'trash' ? 'on' : ''}" role="button" tabindex="0" data-view="trash"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg><span class="n">Lixo</span><span class="c">${TR.length || ''}</span></div>` +
        (addingFolder ? `<div class="newf"><input id="newF" placeholder="Nome da pasta" maxlength="80"></div>` : `<button class="addf" type="button" id="addF">+ Nova pasta</button>`) +
    `<div class="foot"><div><b>Pasta das notas</b>${esc(L.where.nice || '')}${L.where.wordCopy ? '<br>Com cópia em Word de cada nota' : ''}</div><button class="ico" type="button" id="settings" title="Definições das Notas">⚙</button></div>`;
  const nf = $('#newF') || $('#newSub'); if (nf) nf.focus();
  const rf = $('#renF'); if (rf) { rf.focus(); rf.select(); }
}
$('#side').addEventListener('click', async e => {
  const t = e.target;
  if (t.closest('#settings')) return openSettings();
  if (t.closest('#addF')) { addingFolder = true; return renderSide(); }
  const tw = t.closest('[data-tw]'); if (tw) { e.stopPropagation(); const k = tw.dataset.tw; fClosed.has(k) ? fClosed.delete(k) : fClosed.add(k); lsSet('notas.fclosed', [...fClosed]); return renderSide(); }
  const cb = t.closest('[data-col]'); if (cb) { e.stopPropagation(); colPick = colPick === cb.dataset.col ? null : cb.dataset.col; return renderSide(); }
  const sc = t.closest('[data-setcol]');
  if (sc && colPick) { e.stopPropagation(); if (sc.dataset.setcol) fCol[colPick] = sc.dataset.setcol; else delete fCol[colPick]; fColSave(); colPick = null; renderSide(); renderList(); return; }
  if (colPick) { colPick = null; renderSide(); }
  const as = t.closest('[data-addsub]'); if (as) { e.stopPropagation(); addingSub = as.dataset.addsub; fClosed.delete(addingSub); return renderSide(); }
  const ren = t.closest('[data-ren]'); if (ren) { e.stopPropagation(); editingFolder = ren.dataset.ren; return renderSide(); }
  const del = t.closest('[data-delf]');
  if (del) {
    e.stopPropagation();
    const k = 'folder:' + del.dataset.delf;
    if (confirmDel !== k) { confirmDel = k; renderSide(); setTimeout(() => { if (confirmDel === k) { confirmDel = null; renderSide(); } }, 4000); return; }
    confirmDel = null; await flush();
    await Z.removeFolder(del.dataset.delf); if (view === 'f:' + del.dataset.delf) view = 'all';
    return load();
  }
  const v0 = t.closest('[data-view="trash"]'); if (v0) { await openTrash(); return; }
  const v = t.closest('[data-view]');
  // escolher uma pasta (ou Todas, Favoritas…) acaba com a pesquisa: senão a lista continuava a mostrar os resultados de todas as notas
  if (v && q) { q = ''; qIds = null; $('#q').value = ''; }
  // vista de pastas: «Pastas» abre-a; com ela aberta, as pastas da barra navegam dentro dela
  if (v && (v.dataset.view === 'drive' || (drivePath != null && (v.dataset.view.startsWith('f:') || v.dataset.view === 'root')))) {
    const dv = v.dataset.view; if (dv.startsWith('f:') && lastFClick.v === dv && Date.now() - lastFClick.t < 450) { lastFClick = { v: '', t: 0 }; return folderDbl(dv.slice(2)); }
    lastFClick = { v: dv, t: Date.now() };
    return openDrive(dv === 'drive' || dv === 'root' ? '' : dv.slice(2));
  }
  if (v && drivePath != null) closeDrive();
  if (v) { driveBack = null; leaveDriveNote(); }
  if (v && v.dataset.view.startsWith('f:')) { const now = Date.now(); if (lastFClick.v === v.dataset.view && now - lastFClick.t < 450) { lastFClick = { v: '', t: 0 }; getSelection().removeAllRanges(); return folderDbl(v.dataset.view.slice(2)); } lastFClick = { v: v.dataset.view, t: now }; }
  if (v) { if (view === 'trash') leaveTrash(); const changed = view !== v.dataset.view; view = v.dataset.view; renderSide(); renderList(); const first = filtered()[0]; if (changed && first && (!cur || cur.id !== first.id)) openNote(first.id); }   // ao mudar de pasta, mostra a nota mais recente dessa pasta
});
// duplo clique numa pasta: abre ou fecha as subpastas (sem subpastas, começa uma nova).
// Detetado à mão: o primeiro clique redesenha a barra e o navegador já não junta os dois cliques
let lastFClick = { v: '', t: 0 };
function folderDbl(name) {
  if (!name || name.includes('/')) return;
  const has = L.folders.some(f => f.name.startsWith(name + '/'));
  if (!has) { addingSub = name; fClosed.delete(name); }
  else if (fClosed.has(name)) fClosed.delete(name); else fClosed.add(name);
  lsSet('notas.fclosed', [...fClosed]); renderSide();
}
$('#side').addEventListener('keydown', async e => {
  if (e.target.id === 'newF') {
    if (e.key === 'Enter') { const name = e.target.value.trim(); addingFolder = false; if (name) { const f = await Z.addFolder(name); if (f) view = 'f:' + f; } load(); }
    if (e.key === 'Escape') { addingFolder = false; renderSide(); }
  }
  if (e.target.id === 'newSub') {
    if (e.key === 'Enter') { const name = e.target.value.trim(), par = e.target.dataset.parent; addingSub = null; if (name) { const f = await Z.addFolder(name, par); if (f) view = 'f:' + f; } load(); }
    if (e.key === 'Escape') { addingSub = null; renderSide(); }
  }
  if (e.target.id === 'renF') {
    if (e.key === 'Enter') { const old = e.target.dataset.old, name = e.target.value.trim(); editingFolder = null; await flush(); const f = name && name !== old ? await Z.renameFolder(old, name) : null; if (f && view === 'f:' + old) view = 'f:' + f; if (f) { for (const k of Object.keys(fCol)) if (k === old || k.startsWith(old + '/')) { fCol[f + k.slice(old.length)] = fCol[k]; delete fCol[k]; } fColSave(); } load(); }
    if (e.key === 'Escape') { editingFolder = null; renderSide(); }
  }
});
$('#side').addEventListener('focusout', e => {
  if (e.target.id === 'newF' && addingFolder) { const inp = e.target; setTimeout(async () => { if (addingFolder && (!document.activeElement || document.activeElement.id !== 'newF')) { const name = inp.value.trim(); addingFolder = false; if (name) { const f = await Z.addFolder(name); if (f) view = 'f:' + f; await load(); } else renderSide(); } }, 150); }
  // clicar fora também cria (se houver nome)
  if (e.target.id === 'newSub' && addingSub) { const inp = e.target; setTimeout(async () => { if (addingSub && (!document.activeElement || document.activeElement.id !== 'newSub')) { const name = inp.value.trim(), par = addingSub; addingSub = null; if (name) { const f = await Z.addFolder(name, par); if (f) view = 'f:' + f; await load(); } else renderSide(); } }, 150); }
  if (e.target.id === 'renF' && editingFolder) { setTimeout(() => { if (editingFolder && (!document.activeElement || document.activeElement.id !== 'renF')) { editingFolder = null; renderSide(); } }, 150); }
});
// arrastar uma nota para uma pasta
$('#side').addEventListener('dragover', e => {
  const d = e.target.closest('[data-drop]');
  if (dragFold) {
    const t = d && (d.dataset.drop || '').replace(/^f:/, '');
    if (!d || !foldDropOk(t)) { document.querySelectorAll('#side .drop').forEach(x => x.classList.remove('drop')); return; }
    e.preventDefault(); e.dataTransfer.dropEffect = 'move';
    document.querySelectorAll('#side .drop').forEach(x => { if (x !== d) x.classList.remove('drop'); }); d.classList.add('drop');
    return;
  }
  if (!d || !e.dataTransfer.types.includes('text/zeus-nota')) return;
  e.preventDefault(); e.dataTransfer.dropEffect = 'move';
  document.querySelectorAll('#side .drop').forEach(x => { if (x !== d) x.classList.remove('drop'); });
  d.classList.add('drop');
  // ao parar em cima de uma pasta com as subpastas fechadas, elas abrem-se
  const f = d.dataset.drop;
  if (f && !f.includes('/') && fClosed.has(f) && springOn !== f) {
    springOn = f; clearTimeout(springT);
    springT = setTimeout(() => { if (springOn === f) { fClosed.delete(f); lsSet('notas.fclosed', [...fClosed]); renderSide(); } }, 600);
  }
});
$('#side').addEventListener('dragleave', e => { const d = e.target.closest('[data-drop]'); if (d) d.classList.remove('drop'); });
$('#side').addEventListener('drop', async e => {
  const d = e.target.closest('[data-drop]'); if (!d) return;
  e.preventDefault(); d.classList.remove('drop');
  if (dragFold) return foldDrop(d.dataset.drop);
  const id = e.dataTransfer.getData('text/zeus-nota'); if (!id) return;
  await moveNote(id, d.dataset.drop);
});

function renderList() {
  if (view === 'trash') return renderTrashList();
  if (driveBack != null) setTimeout(() => { if (driveBack != null && !$('#list .dback')) $('#list').insertAdjacentHTML('afterbegin', `<button class="dback" type="button" data-dback>‹ Pastas${driveBack ? ' · ' + esc(fNice(driveBack)) : ''}</button>`); });
  const ns = filtered();
  const busy = new Map(jobs.map(j => [j.id, j]));
  if (!ns.length) {
    $('#list').innerHTML = `<div class="none">${q ? `Nada encontrado para “${esc(q)}” em nenhuma nota.` : L.notes.length ? 'Não há notas aqui.' : 'Ainda não há notas.<br>Carrega em <b>+ Nova nota</b> ou em <b>Gravar reunião</b>.'}</div>`;
    return;
  }
  // arrumadas por mês (a data de criação); os meses antigos começam fechados
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const now = new Date(), curM = now.getFullYear() * 12 + now.getMonth();
  const mk = n => { const d = new Date(Date.parse(n.created) || n.updated); return d.getFullYear() * 12 + d.getMonth(); };
  const groups = []; for (const n of ns) { const k = mk(n); let g = groups[groups.length - 1]; if (!g || g.k !== k) groups.push(g = { k, ns: [] }); g.ns.push(n); }
  const grouped = !q && groups.length > 1;
  const isOpen = g => { const key = view + '|' + g.k; if (key in mOpen) return mOpen[key]; return curM - g.k <= 1 || (cur && g.ns.some(n => n.id === cur.id)); };
  const card = n => {
    const j = busy.get(n.id);
    const jb = j ? `<span class="busy">${j.stage === 'erro' ? 'erro na transcrição' : j.stage === 'resumir' ? 'a resumir' : j.stage === 'espera-modelo' ? 'à espera do modelo' : j.stage === 'pronto' ? 'transcrição pronta' : 'a transcrever'}</span>` : '';
    const made = Date.parse(n.created) || n.updated;
    const tagF = !n.folder ? '' : (q || !view.startsWith('f:')) ? fNice(n.folder) : n.folder !== view.slice(2) ? fName(n.folder) : '';
    const meta = [dateTile ? '' : when(made), tagF ? `<span class="tag" ${fColor(n.folder) ? `style="--fc:${fColor(n.folder)}"` : ''}>${esc(tagF)}</span>` : '', n.audio ? '🎙' : ''].filter(Boolean).join(' · ') + jb;
    const body = `<h3>${n.fav ? '★ ' : ''}${esc(n.title)}</h3>
      ${n.excerpt ? `<p>${esc(n.excerpt)}</p>` : ''}
      ${meta ? `<small>${meta}</small>` : ''}`;
    return `<button class="n ${cur && cur.id === n.id ? 'on' : ''}${dateTile ? ' dt' : ''}" type="button" data-id="${esc(n.id)}" draggable="true">
      ${dateTile ? `${tileHTML(made)}<span class="nb">${body}</span>` : body}</button>`;
  };
  if (!grouped) { $('#list').innerHTML = (q ? `<div class="qhead">${ns.length} resultado${ns.length === 1 ? '' : 's'} em todas as notas</div>` : '') + ns.map(card).join(''); return; }
  $('#list').innerHTML = groups.map(g => {
    const o = isOpen(g), y = Math.floor(g.k / 12), m = g.k % 12;
    return `<button class="mh ${o ? 'open' : ''}" type="button" data-mk="${g.k}"><i>${o ? '▾' : '▸'}</i>${MES[m]} ${y}<span>${g.ns.length}</span></button>` + (o ? g.ns.map(card).join('') : '');
  }).join('');
}
$('#list').addEventListener('click', e => {
  if (view !== 'trash') return;
  if (e.target.closest('[data-empty-trash]')) { emptyTrash(e.target.closest('[data-empty-trash]')); return; }
  const k = e.target.closest('[data-tkey]'); if (k) showTrashed(k.dataset.tkey);
});
$('#list').addEventListener('click', e => { if (view === 'trash') return; const mh = e.target.closest('[data-mk]'); if (mh) { const key = view + '|' + mh.dataset.mk; mOpen[key] = !mh.classList.contains('open'); lsSet('notas.mopen', mOpen); renderList(); return; } const c = e.target.closest('[data-id]'); if (c && (!cur || c.dataset.id !== cur.id)) openNote(c.dataset.id); });
// arrastar uma nota: em vez do cartão inteiro, segue o rato uma etiqueta pequena com o título
const dragChip = document.createElement('div'); dragChip.className = 'dragchip'; document.body.appendChild(dragChip);
let springT = null, springOn = '';
$('#list').addEventListener('dragstart', e => {
  const c = e.target.closest('[data-id]'); if (!c) return;
  e.dataTransfer.setData('text/zeus-nota', c.dataset.id); e.dataTransfer.effectAllowed = 'move';
  const n = L.notes.find(x => x.id === c.dataset.id);
  dragChip.innerHTML = `<span>📄</span><b>${esc((n && n.title) || 'Nota')}</b>`;
  e.dataTransfer.setDragImage(dragChip, 14, 14);
  c.classList.add('dragging'); document.body.classList.add('dragnote');
});
$('#list').addEventListener('dragend', e => {
  const c = e.target.closest('[data-id]'); if (c) c.classList.remove('dragging');
  document.body.classList.remove('dragnote'); clearTimeout(springT); springOn = '';
  document.querySelectorAll('#side .drop').forEach(x => x.classList.remove('drop'));
});
$('#drive').addEventListener('contextmenu', e => { const c = e.target.closest('[data-dnote]'); if (c) { e.preventDefault(); Z.noteMenu(c.dataset.dnote, { x: e.clientX, y: e.clientY }); } });
$('#list').addEventListener('contextmenu', e => { const c = e.target.closest('[data-id]'); if (c) { e.preventDefault(); Z.noteMenu(c.dataset.id, { x: e.clientX, y: e.clientY }); } });

function renderSync() {
  const w = L.where || {};
  $('#sync').innerHTML = w.drive ? `<i></i>${esc(w.drive)}` : `<i style="background:var(--muted)"></i>No Mac`;
  $('#sync').title = w.root || '';
}

/* ================================================================== */
/* Lixo: notas apagadas (30 dias), recuperar ou apagar de vez           */
/* ================================================================== */
let TR = [], trKey = null, trSure = '', trT = null;
async function loadTrash() { try { TR = (await Z.trashList()) || []; } catch (e) { TR = []; } }
const dayLong = ms => new Date(ms).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long' });
const leftDays = ms => Math.max(0, 30 - Math.floor((Date.now() - ms) / 864e5));
async function openTrash() {
  await flush();
  view = 'trash'; cur = null; dirty = false;
  await loadTrash();
  renderSide(); renderList();
  if (TR.length) showTrashed(TR[0].key); else showTrashEmpty();
}
function leaveTrash() { trKey = null; $('#trashv').hidden = true; $('#tools').classList.remove('off'); }
function renderTrashList() {
  if (!TR.length) { $('#list').innerHTML = '<div class="none">O Lixo está vazio.<br>As notas apagadas ficam aqui 30 dias, para as poderes recuperar.</div>'; return; }
  $('#list').innerHTML = `<div class="trhead"><span>Ficam aqui 30 dias</span><button class="btn small ${trSure === '*' ? 'danger' : ''}" type="button" data-empty-trash>${trSure === '*' ? 'Apagar todas?' : 'Esvaziar o Lixo'}</button></div>` + TR.map(t => `<button class="n tr ${trKey === t.key ? 'on' : ''}" type="button" data-tkey="${esc(t.key)}">
      <h3>${esc(t.title)}</h3>${t.excerpt ? `<p>${esc(t.excerpt)}</p>` : ''}
      <small>apagada ${when(t.deletedAt)} · ${esc(fNice(t.folder) || 'Sem pasta')}${t.audio ? ' · 🎙' : ''}</small></button>`).join('');
}
function showTrashEmpty() {
  trKey = null; showNote(null);
  const tv = $('#trashv'); tv.hidden = false; $('#tools').classList.add('off');
  tv.innerHTML = '<div class="trnone"><b>Nada no Lixo</b>Quando apagas uma nota, ela fica aqui 30 dias.</div>';
}
async function showTrashed(key) {
  const t = TR.find(x => x.key === key); if (!t) return;
  trKey = key; trSure = '';
  renderTrashList();
  const n = await Z.trashRead(key); if (trKey !== key) return;
  showNote(null);
  const tv = $('#trashv'); tv.hidden = false; $('#tools').classList.add('off');
  const where = t.folder ? (t.folderExists ? `volta para a pasta <b>${esc(t.folder)}</b>` : `a pasta <b>${esc(t.folder)}</b> já não existe — volta para <b>Sem pasta</b>`) : 'volta para <b>Sem pasta</b>';
  tv.innerHTML = `<div class="trbar"><div><b>Esta nota está no Lixo.</b> Apagada a ${esc(dayLong(t.deletedAt))}; apaga-se de vez daqui a ${leftDays(t.deletedAt)} dia${leftDays(t.deletedAt) === 1 ? '' : 's'}. Se a recuperares, ${where}.</div>
      <div class="trbtns"><button class="btn primary" type="button" data-restore>↩ Recuperar</button><button class="btn ${trSure === key ? 'danger' : ''}" type="button" data-purge>${trSure === key ? 'Apagar mesmo?' : 'Apagar de vez'}</button></div></div>
    <div class="docwrap ro"><h1 class="trtitle">${esc(n ? n.title : t.title)}</h1><div class="doc">${n ? sanitize(n.html) : '<p>Não consegui abrir esta nota.</p>'}</div></div>`;
}
async function emptyTrash(btn) {
  if (trSure !== '*') { trSure = '*'; renderTrashList(); clearTimeout(trT); trT = setTimeout(() => { trSure = ''; if (view === 'trash') renderTrashList(); }, 4000); return; }
  trSure = ''; await Z.purge('*'); await loadTrash(); renderSide(); renderList(); showTrashEmpty();
}
$('#trashv').addEventListener('click', async e => {
  if (!trKey) return;
  const key = trKey, t = TR.find(x => x.key === key);
  if (e.target.closest('[data-restore]')) {
    const r = await Z.restore(key);
    if (!r) return;
    leaveTrash();
    view = r.folder ? 'f:' + r.folder : (L.folders.length ? 'root' : 'all');
    await load(); await loadTrash(); renderSide(); renderList();
    const n = L.notes.find(x => x.id === r.id) || L.notes.find(x => x.title === r.title);
    if (n) openNote(n.id);
    flashSaved(`Recuperada${r.folder ? ' para “' + r.folder + '”' : ''}: ${t ? t.title : ''}`);
    return;
  }
  if (e.target.closest('[data-purge]')) {
    if (trSure !== key) { trSure = key; showTrashed(key).then(() => { trSure = key; const b = $('#trashv [data-purge]'); if (b) { b.classList.add('danger'); b.textContent = 'Apagar mesmo?'; } }); clearTimeout(trT); trT = setTimeout(() => { if (trKey === key && trSure === key) { trSure = ''; showTrashed(key); } }, 4000); return; }
    trSure = ''; await Z.purge(key); await loadTrash(); renderSide(); renderList();
    if (TR.length) showTrashed(TR[0].key); else showTrashEmpty();
  }
});
function flashSaved(msg) { const el = $('#saved'); if (!el) return; el.textContent = '✓ ' + msg; }

/* ================================================================== */
/* Abrir, editar e gravar uma nota                                      */
/* ================================================================== */
const doc = $('#doc'), titleEl = $('#title');
/* abrir notas depressa: as notas já lidas ficam em memória (e as da lista são lidas ao passar o rato);
   a nota que se deixa grava-se por trás, sem esperar */
const NC = new Map();   // id -> nota lida
let openTok = 0;
function prefetch(id) { if (!id || NC.has(id)) return; Z.read(id).then(n => { if (n && !NC.has(id)) NC.set(id, n); }, () => {}); }
async function openNote(id) {
  const tok = ++openTok;
  if (dirty) save();   // grava a nota anterior por trás (o texto é apanhado já, antes de mudar)
  document.querySelectorAll('#list .n.on').forEach(x => x.classList.remove('on'));
  const li = document.querySelector(`#list .n[data-id="${CSS.escape(id)}"]`); if (li) li.classList.add('on');
  const cached = NC.get(id);
  if (cached) { cur = Object.assign({}, cached); showNote(cur); applyResults(); }
  const n = await Z.read(id);
  if (tok !== openTok) return;   // entretanto abriu-se outra
  if (!n) { NC.delete(id); cur = null; showNote(null); return; }
  if (!saveLive.has(id)) NC.set(id, n);
  if (cached && cur && cur.id === id) {
    // já está à vista: só se atualiza se o ficheiro mudou noutro sítio e não se escreveu entretanto
    // (nem há uma gravação desta nota ainda a caminho do disco — aí a memória é que tem o texto certo)
    if (!dirty && !saveLive.has(id) && (n.html !== cached.html || n.title !== cached.title)) { cur = n; showNote(n); }
    else { cur.updated = n.updated; cur.folder = n.folder; cur.fav = n.fav; cur.audioUrl = n.audioUrl; renderMeta(); }
  } else { cur = n; showNote(n); applyResults(); }
  renderList();
}
$('#list').addEventListener('mouseover', e => { const c = e.target.closest('.n[data-id]'); if (c) prefetch(c.dataset.id); });
function showNote(n) {
  const has = !!n;
  $('#ed').classList.toggle('off', !has);
  $('#empty').hidden = has;
  $('#empty').innerHTML = has ? '' : `<div><b>${L.notes.length ? 'Escolhe uma nota' : 'As tuas notas ficam aqui'}</b>${L.notes.length ? 'ou começa uma nova.' : 'Cada nota é um ficheiro na pasta do ' + esc(L.where.drive || 'Mac') + '.'}
    <div class="emptybtns"><button class="btn primary" type="button" data-empty="new">+ Nova nota</button><button class="btn" type="button" data-empty="rec"><span class="rd"></span>Gravar reunião</button></div></div>`;
  if (!has) { doc.innerHTML = ''; titleEl.value = ''; $('#player').hidden = true; renderJob(); return; }
  titleEl.value = n.title; requestAnimationFrame(fitTitle);
  doc.innerHTML = sanitize(n.html) || '<p><br></p>';
  doc.scrollTop = 0; $('#page').scrollTop = 0; renderOutline(); paginate();
  const a = $('#audio');
  if (n.audioUrl) { if (a.getAttribute('src') !== n.audioUrl) a.src = n.audioUrl; $('#player').hidden = false; } else { a.removeAttribute('src'); $('#player').hidden = true; }
  dirty = false;
  renderMeta(); renderStatus(); renderJob();
}
function renderMeta() {
  if (!cur) return;
  const parts = [`<button class="star ${cur.fav ? 'on' : ''}" type="button" id="star" title="${cur.fav ? 'Tirar das favoritas' : 'Marcar como favorita'}">${cur.fav ? '★' : '☆'}</button>`];
  parts.push(esc(fNice(cur.folder) || 'Sem pasta'));
  parts.push(`editada ${when(cur.updated || Date.now())}`);
  renderStamp();
  $('#meta').innerHTML = parts.join(' · ').replace(' · ', ' ') + (needsSummary(doc) ? `<button class="sumbtn" type="button" id="sumBtn" title="${failedSummary(doc) ? 'O resumo não foi feito quando a transcrição acabou' : 'Fazer o resumo da transcrição com o Claude'}">✦ Fazer o resumo</button>` : '');
}
// uma transcrição sem resumo (por exemplo, porque não havia internet): botão para o fazer
const h2s = box => [...box.querySelectorAll('h2')].map(h => h.textContent.trim().toLowerCase());
const needsSummary = box => h2s(box).includes('transcrição') && !h2s(box).includes('resumo');
const failedSummary = box => [...box.querySelectorAll('p')].some(p => /^O resumo não foi feito/.test(p.textContent.trim()));
$('#meta').addEventListener('click', e => { if (e.target.closest('#star') && cur) setFav(cur.id, !cur.fav); if (e.target.closest('#sumBtn') && cur) summarizeNote(cur.id); });
// data e hora da nota, sempre por baixo do título (a data em que foi criada)
function renderStamp() {
  const el = $('#stamp'); if (!el) return;
  if (!cur) { el.textContent = ''; return; }
  const d = new Date(Date.parse(cur.created) || cur.updated || Date.now());
  const dia = d.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  el.textContent = dia.charAt(0).toUpperCase() + dia.slice(1) + ' · ' + d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
}
function wordCount() { return (doc.innerText.match(/\S+/g) || []).length; }
// contagem de palavras e caracteres: do texto todo, ou da seleção quando há texto selecionado na nota
const nf = n => n.toLocaleString('pt-PT');
function countOf(t) {
  t = String(t || '').replace(/\u00a0/g, ' ').replace(/\n+$/, '');
  return { w: (t.match(/\S+/g) || []).length, c: [...t.replace(/\n/g, '')].length, cs: [...t.replace(/\s/g, '')].length };
}
function selText() {
  const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return '';
  const r = s.getRangeAt(0); if (!doc.contains(r.commonAncestorContainer)) return '';
  return s.toString();
}
function renderCount() {
  const el = $('#words'); if (!el || !cur) return;
  const sel = selText();
  if (sel.trim()) {
    const k = countOf(sel);
    el.classList.add('sel');
    el.innerHTML = `<b>Seleção:</b> ${nf(k.w)} palavra${k.w === 1 ? '' : 's'} · ${nf(k.c)} caracteres <span>(${nf(k.cs)} sem espaços)</span>`;
    el.title = 'Contagem do texto selecionado';
  } else {
    const k = countOf(doc.innerText);
    el.classList.remove('sel');
    el.innerHTML = `${nf(k.w)} palavra${k.w === 1 ? '' : 's'} · ${nf(k.c)} caracteres <span>(${nf(k.cs)} sem espaços)</span>${k.w > 200 ? ' · ' + Math.max(1, Math.round(k.w / 220)) + ' min de leitura' : ''}`;
    el.title = 'Contagem do texto todo · seleciona texto para contar só essa parte';
  }
}
let countT = null;
document.addEventListener('selectionchange', () => { clearTimeout(countT); countT = setTimeout(renderCount, 80); });
function renderStatus() {
  if (!cur) return;
  renderCount();
  const where = L.where.drive ? `no ${L.where.drive}` : 'no Mac';
  $('#saved').innerHTML = saving ? 'A guardar…' : dirty ? 'Por guardar…' : `<span class="ok">✓ Guardado ${esc(where)}${L.where.wordCopy ? ', com cópia em Word' : ''}</span>`;
}
function touch() { if (!cur) return; dirty = true; renderStatus(); clearTimeout(saveT); saveT = setTimeout(save, 900); clearTimeout(outlT); outlT = setTimeout(renderOutline, 250); paginateSoon(); }
const saveLive = new Map();   // notas com gravação a caminho do disco: id → quantas
async function save() {
  clearTimeout(saveT);
  if (!cur || !dirty) return;
  const id = cur.id;
  const html = sanitize(doc.innerHTML);
  const title = titleEl.value.trim() || 'Nota sem título';
  const blocks = toBlocks(doc);
  { const c = NC.get(id) || Object.assign({}, cur); NC.set(id, Object.assign(c, { html, title })); }   // a memória fica já com o texto novo
  dirty = false; saving = true; renderStatus();
  saveLive.set(id, (saveLive.get(id) || 0) + 1);
  let r = null;
  try { r = await Z.save(id, { title, html }, blocks); } catch (e) { r = null; }
  { const k = (saveLive.get(id) || 1) - 1; if (k > 0) saveLive.set(id, k); else saveLive.delete(id); }
  saving = false;
  if (!r) {
    // não ficou gravada: volta a ficar por guardar (tenta outra vez daqui a pouco) e avisa — o texto continua à vista
    if (cur && cur.id === id) { dirty = true; clearTimeout(saveT); saveT = setTimeout(save, 4000); }
    renderStatus(); $('#saved').innerHTML = '<span class="err">⚠ Não consegui guardar — vou tentar outra vez</span>';
    return;
  }
  if (cur && cur.id === id) { cur.title = r.title; cur.updated = r.updated; cur.folder = r.folder; }
  renderStatus();
  load();
}
async function flush() { if (dirty) await save(); }
doc.addEventListener('input', () => { fixNesting(); touch(); syncTools(); });
const fitTitle = () => { titleEl.style.height = 'auto'; titleEl.style.height = titleEl.scrollHeight + 'px'; };
titleEl.addEventListener('input', () => { titleEl.value = titleEl.value.replace(/\n/g, ' '); fitTitle(); touch(); });
window.addEventListener('resize', fitTitle);
titleEl.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); placeCaretStart(); } });
function placeCaretStart() { doc.focus(); const r = document.createRange(); r.setStart(doc.firstChild || doc, 0); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
window.addEventListener('beforeunload', () => { if (dirty) save(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); else load(); });

// título por defeito: "Nova nota", selecionado para escrever por cima; a data e a hora ficam por baixo do título (pedido do João)
const NEW_LABEL = 'Nova nota';
function stampTitle() { return NEW_LABEL; }
async function newNote(title, html) {
  await flush();
  const folder = view.startsWith('f:') ? view.slice(2) : '';
  const auto = !title, t = title || stampTitle();
  const id = await Z.create(folder, t, html || '');
  if (view === 'trash') leaveTrash();
  if (view === 'fav' || view === 'recent' || view === 'trash') view = 'all';
  await load();
  await openNote(id);
  if (auto) { titleEl.focus(); const i = titleEl.value.lastIndexOf(NEW_LABEL); if (i > -1) titleEl.setSelectionRange(i, i + NEW_LABEL.length); else titleEl.select(); }
  return id;
}
$('#newNote').addEventListener('click', e => openNewMenu(e.currentTarget));
$('#empty').addEventListener('click', e => { const b = e.target.closest('[data-empty]'); if (!b) return; if (b.dataset.empty === 'new') newNote(); else $('#recMeeting').click(); });
async function setFav(id, on) {
  if (cur && cur.id === id) { await flush(); cur.fav = on; renderMeta(); }
  await Z.save(id, { fav: on });
  load();
}
/* ---------- vista de pastas (ao estilo do Google Drive) ---------- */
let drivePath = null, driveBack = null;
let driveMode = lsGet('notas.dmode', 'grid');
// nota aberta a partir das Pastas: mostra a lista das notas dessa pasta ao lado (só desaparece no modo foco), com «‹ Pastas» para voltar
async function openDriveNote(id) {
  const p = drivePath; view = p ? 'f:' + p : 'root';
  closeDrive(); driveBack = p;
  document.body.classList.add('drivenote');
  renderList(); await openNote(id); dvBackBtn();
}
function dvBackBtn() {
  let b = $('#dvBack');
  if (!document.body.classList.contains('drivenote')) { if (b) b.remove(); return; }
  if (!b) { b = document.createElement('button'); b.id = 'dvBack'; b.type = 'button'; b.className = 'dvback'; $('#tools').prepend(b); b.addEventListener('click', () => openDrive(driveUp(driveBack))); }
  b.innerHTML = `‹ Pastas${driveBack ? ' <span>› ' + esc(fNice(driveBack)) + '</span>' : ''}`;
  b.title = 'Voltar às pastas, onde estavas';
}
function leaveDriveNote() { if (document.body.classList.contains('drivenote')) { document.body.classList.remove('drivenote'); dvBackBtn(); } }
/* pasta sem subpastas (só notas): abre-se logo como lista de notas com datas à esquerda e a nota mais recente aberta */
const parentOf = p => p && p.includes('/') ? p.slice(0, p.lastIndexOf('/')) : '';
function driveLeaf(p) { return !!p && !L.folders.some(f => f.name.startsWith(p + '/')) && L.notes.some(n => n.folder === p); }
const driveUp = p => driveLeaf(p) ? parentOf(p) : (p || '');
function openDrive(path, grid) {
  if (!grid && driveLeaf(path)) {
    const ns = L.notes.filter(n => n.folder === path).sort((a, b) => (Date.parse(b.created) || b.updated || 0) - (Date.parse(a.created) || a.updated || 0));
    drivePath = path; return openDriveNote(ns[0].id);
  }
  leaveDriveNote();
  drivePath = path || ''; driveBack = null;
  document.body.classList.add('drive'); $('#drive').hidden = false;
  if (drivePath && drivePath.includes('/')) fClosed.delete(drivePath.split('/')[0]);
  renderSide(); renderDrive();
}
function closeDrive() { drivePath = null; document.body.classList.remove('drive'); $('#drive').hidden = true; renderSide(); }
function dDate(n) { const d = new Date(Date.parse(n.created) || n.updated); const s = d.toLocaleDateString('pt-PT', { weekday: 'short', day: 'numeric', month: 'short' }).replace('.', ''); return s.charAt(0).toUpperCase() + s.slice(1) + ' · ' + d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' }); }
let drivePending = false;
// tamanho das pastas e das notas na vista de pastas (3 tamanhos; fica lembrado)
function dSz() { let v = 0; try { v = +JSON.parse(localStorage.getItem('notas.dsz') || '0') || 0; } catch (e) { /* ok */ } return Math.max(0, Math.min(2, v)); }
function renderDrive() {
  if (drivePath == null) return;
  // a meio de um arrasto não se redesenha (o cartão arrastado deixaria de existir e o arrasto era cancelado)
  if (dragging()) { drivePending = true; return; }
  drivePending = false;
  const p = drivePath, parts = p ? p.split('/') : [];
  const crumbs = [`<button type="button" data-dgo="" data-drop="">Pastas</button>`].concat(parts.map((x, i) => `<i>›</i><button type="button" data-dgo="${esc(parts.slice(0, i + 1).join('/'))}" ${i < parts.length - 1 ? `data-drop="${esc(parts.slice(0, i + 1).join('/'))}"` : 'class="here"'}>${esc(x)}</button>`)).join('');
  const kids = L.folders.filter(f => p ? f.name.startsWith(p + '/') && !f.name.slice(p.length + 1).includes('/') : !f.name.includes('/'));
  const count = f => f.count + (f.name.includes('/') ? 0 : L.folders.filter(x => x.name.startsWith(f.name + '/')).reduce((a, x) => a + x.count, 0));
  const ns = L.notes.filter(n => (n.folder || '') === p).sort((a, b) => (Date.parse(b.created) || b.updated) - (Date.parse(a.created) || a.updated));
  const canSub = !p.includes('/');
  const FOLD = c => `<svg width="26" height="22" viewBox="0 0 26 22"><path d="M2 4.5A2.5 2.5 0 0 1 4.5 2h5.2l2.3 2.6h9.5A2.5 2.5 0 0 1 24 7.1v10.4A2.5 2.5 0 0 1 21.5 20h-17A2.5 2.5 0 0 1 2 17.5z" fill="${c || 'var(--muted)'}" ${c ? '' : 'fill-opacity=".55"'}/></svg>`;
  const tiles = kids.map(f => { const n = count(f), nm = f.name.split('/').pop();
    if (dRen === f.name) return `<div class="dfold newing">${FOLD(fColor(f.name))}<input id="dRenF" data-old="${esc(f.name)}" value="${esc(nm)}" maxlength="80"></div>`;
    return `<div role="button" tabindex="0" class="dfold" data-dfold="${esc(f.name)}" data-drop="${esc(f.name)}" draggable="true" title="Arrasta para dentro de outra pasta para a tornar subpasta">${FOLD(fColor(f.name))}<span><b>${esc(nm)}</b><small>${n} ${n === 1 ? 'nota' : 'notas'}</small></span></div>`; }).join('');
  const cards = driveMode === 'list'
    ? `<div class="dlist"><div class="dlh"><span>Nome</span><span>Criada</span><span>Editada</span></div>${ns.map(n => `<div role="button" tabindex="0" class="dli" data-dnote="${esc(n.id)}" draggable="true"><span class="nm">${n.fav ? '★ ' : ''}${esc(n.title || 'Sem título')}</span><span>${esc(dDate(n))}</span><span>${esc(when(n.updated))}</span></div>`).join('')}</div>`
    : `<div class="dcards">${ns.map(n => `<div role="button" tabindex="0" class="dcard" data-dnote="${esc(n.id)}" draggable="true"><span class="pv">${esc((n.excerpt || '').slice(0, 220)) || '<i>Sem texto</i>'}</span><span class="t">${n.fav ? '★ ' : ''}${esc(n.title || 'Sem título')}</span><span class="d">${esc(dDate(n))}</span></div>`).join('')}</div>`;
  $('#drive').classList.toggle('dz1', dSz() === 1); $('#drive').classList.toggle('dz2', dSz() === 2);
  $('#drive').innerHTML = `<div class="dtop"><div class="dcrumb">${crumbs}</div><span class="dsp"></span>
      <span class="dseg"><button type="button" data-dmode="grid" class="${driveMode === 'grid' ? 'on' : ''}">▦ Grelha</button><button type="button" data-dmode="list" class="${driveMode === 'list' ? 'on' : ''}">☰ Lista</button></span><span class="dseg dsz" title="Tamanho das pastas e das notas"><button type="button" data-dsz="-1" ${dSz() <= 0 ? 'disabled' : ''} title="Mais pequenas">A−</button><button type="button" data-dsz="1" ${dSz() >= 2 ? 'disabled' : ''} title="Maiores">A+</button></span>
      ${canSub ? `<button type="button" class="dbtn" data-dnewf>+ ${p ? 'Subpasta' : 'Pasta'}</button>` : ''}<button type="button" class="dbtn pri" data-dnewn>+ Nova nota</button></div>
    <div class="dscroll">
    ${kids.length || canSub ? `<div class="dh">${p ? 'Subpastas' : 'Pastas'}</div><div class="dgrid">${tiles}${dNewF ? `<div class="dfold newing">${FOLD('')}<input id="dNewF" placeholder="Nome da ${p ? 'subpasta' : 'pasta'}" maxlength="80"></div>` : ''}${!kids.length && !dNewF ? `<div class="dempty">Ainda não há ${p ? 'subpastas' : 'pastas'} aqui.</div>` : ''}</div>` : ''}
    <div class="dh">${p ? 'Notas' : 'Notas sem pasta'} · ${ns.length}</div>
    ${ns.length ? cards : `<div class="dempty">${p ? 'Esta pasta ainda não tem notas. Carrega em <b>+ Nova nota</b> ou arrasta notas para aqui.' : 'Não há notas fora das pastas.'}</div>`}
    </div>`;
  const ni = $('#dNewF') || $('#dRenF'); if (ni) { ni.focus(); if (ni.id === 'dRenF') ni.select(); }
}
let dNewF = false, dRen = null, dSpringT = null, dSpringOn = '';
$('#drive').addEventListener('click', async e => {
  const t = e.target;
  const g = t.closest('[data-dgo]'); if (g) return openDrive(g.dataset.dgo);
  const zb = t.closest('[data-dsz]'); if (zb) { const v = Math.max(0, Math.min(2, dSz() + +zb.dataset.dsz)); lsSet('notas.dsz', v); return renderDrive(); }
  const m = t.closest('[data-dmode]'); if (m) { driveMode = m.dataset.dmode; lsSet('notas.dmode', driveMode); return renderDrive(); }
  const f = t.closest('[data-dfold]'); if (f) return openDrive(f.dataset.dfold);
  if (t.closest('[data-dnewf]')) { dNewF = true; return renderDrive(); }
  if (t.closest('[data-dnewn]')) { const p = drivePath; view = p ? 'f:' + p : 'all'; closeDrive(); driveBack = p; document.body.classList.add('drivenote'); await newNote(); dvBackBtn(); return; }
  const n = t.closest('[data-dnote]');
  if (n) return openDriveNote(n.dataset.dnote);
});
$('#drive').addEventListener('keydown', async e => {
  if (e.target.id === 'dRenF') {
    if (e.key === 'Enter') { const old = e.target.dataset.old, name = e.target.value.trim(); dRen = null; const f = name && name !== old.split('/').pop() ? await Z.renameFolder(old, name) : null; if (f) { for (const k of Object.keys(fCol)) if (k === old || k.startsWith(old + '/')) { fCol[f + k.slice(old.length)] = fCol[k]; delete fCol[k]; } fColSave(); } await load(); renderDrive(); }
    if (e.key === 'Escape') { dRen = null; renderDrive(); }
    return;
  }
  if (e.target.id !== 'dNewF') return;
  if (e.key === 'Enter') { const name = e.target.value.trim(), p = drivePath; dNewF = false; if (name) await Z.addFolder(name, p || ''); await load(); renderDrive(); }
  if (e.key === 'Escape') { dNewF = false; renderDrive(); }
});
$('#drive').addEventListener('focusout', e => { if (e.target.id === 'dNewF') { const inp = e.target; setTimeout(async () => { if (dNewF && document.activeElement?.id !== 'dNewF') { const name = inp.value.trim(), p = drivePath; dNewF = false; if (name) { await Z.addFolder(name, p || ''); await load(); } renderDrive(); } }, 150); return; } if (e.target.id === 'dRenF') setTimeout(() => { if (dRen && document.activeElement?.id !== 'dRenF') { dRen = null; renderDrive(); } }, 150); if (e.target.id === 'dNewF') setTimeout(() => { if (dNewF && document.activeElement?.id !== 'dNewF') { dNewF = false; renderDrive(); } }, 150); });
$('#list').addEventListener('click', e => { if (e.target.closest('[data-dback]')) { e.stopPropagation(); const p = driveBack; openDrive(driveUp(p)); } }, true);
// arrastar notas dentro da vista de pastas
async function foldDrop(to) {
    to = (to || '').replace(/^f:/, '');
    const from = dragFold, ok = foldDropOk(to); dragFold = null;
    if (!ok) return;
    await flush();
    const r = await Z.moveFolder(from, to);
    if (!r || r.error) { nToast(r && r.error === 'tem-subpastas' ? `«${from.split('/').pop()}» tem subpastas: só pode haver um nível de subpastas.` : r && r.error === 'existe' ? `Já há uma pasta «${from.split('/').pop()}» aí.` : 'Não consegui mover a pasta.'); return; }
    if (r.rel !== from) {
      for (const k of Object.keys(fCol)) if (k === from || k.startsWith(from + '/')) { fCol[r.rel + k.slice(from.length)] = fCol[k]; delete fCol[k]; }
      fColSave();
      if (view === 'f:' + from) view = 'f:' + r.rel;
      nToast(to ? `«${from.split('/').pop()}» passou a subpasta de «${to}».` : `«${from.split('/').pop()}» passou a pasta principal.`);
    }
    await load(); if (drivePath != null) renderDrive();
}
/* arrastar uma pasta para dentro de outra (fica subpasta) ou para «Pastas» no topo (volta a ser pasta principal) */
let dragFold = null;
function foldDropOk(target) {
  if (!dragFold || target == null) return false;
  if (target === dragFold) return false;
  const cur = dragFold.includes('/') ? dragFold.slice(0, dragFold.lastIndexOf('/')) : '';
  if (target === cur) return false;                       // já está aí
  if (target === '') return true;                           // para o topo
  if (target.includes('/')) return false;                   // só há um nível de subpastas
  return true;
}
let dragHome = null;   // pasta onde se estava quando se começou a arrastar: depois de largar, volta-se para lá
$('#drive').addEventListener('dragstart', e => {
  dragHome = drivePath;
  const fd = e.target.closest('[data-dfold]');
  if (fd && !e.target.closest('[data-dnote]')) {
    dragFold = fd.dataset.dfold;
    e.dataTransfer.setData('text/zeus-pasta', dragFold); e.dataTransfer.effectAllowed = 'move';
    dragChip.innerHTML = `<span>📁</span><b>${esc(dragFold.split('/').pop())}</b>`; e.dataTransfer.setDragImage(dragChip, 14, 14);
    fd.classList.add('dragging'); document.body.classList.add('dragnote', 'dragfold');
    return;
  }
  const c = e.target.closest('[data-dnote]'); if (!c) return;
  e.dataTransfer.setData('text/zeus-nota', c.dataset.dnote); e.dataTransfer.effectAllowed = 'move';
  const n = L.notes.find(x => x.id === c.dataset.dnote);
  dragChip.innerHTML = `<span>📄</span><b>${esc((n && n.title) || 'Nota')}</b>`; e.dataTransfer.setDragImage(dragChip, 14, 14);
  c.classList.add('dragging'); document.body.classList.add('dragnote');
});
$('#drive').addEventListener('dragend', e => { if (dragHome != null && drivePath !== dragHome) { const h = dragHome; setTimeout(() => openDrive(h), 0); } dragHome = null; dragFold = null; document.body.classList.remove('dragfold'); document.querySelectorAll('#drive .dfold.dragging').forEach(x => x.classList.remove('dragging')); clearTimeout(dSpringT); dSpringOn = ''; setTimeout(() => { if (drivePending) renderDrive(); }, 0); const c = e.target.closest('[data-dnote]'); if (c) c.classList.remove('dragging'); document.body.classList.remove('dragnote'); document.querySelectorAll('.drop').forEach(x => x.classList.remove('drop')); });
$('#drive').addEventListener('dragover', e => {
  const d = e.target.closest('[data-drop]');
  if (dragFold) {
    if (!d || !foldDropOk(d.dataset.drop)) { document.querySelectorAll('#drive .drop').forEach(x => x.classList.remove('drop')); return; }
    e.preventDefault(); e.dataTransfer.dropEffect = 'move';
    document.querySelectorAll('#drive .drop').forEach(x => { if (x !== d) x.classList.remove('drop'); }); d.classList.add('drop');
    return;
  }
  if (!d || !e.dataTransfer.types.includes('text/zeus-nota')) return;
  e.preventDefault(); e.dataTransfer.dropEffect = 'move';
  document.querySelectorAll('#drive .drop').forEach(x => { if (x !== d) x.classList.remove('drop'); }); d.classList.add('drop');
  // parar em cima de uma pasta com subpastas abre-a, para se poder largar numa subpasta
  const f = d.dataset.drop;
  if (f && !f.includes('/') && L.folders.some(x => x.name.startsWith(f + '/')) && dSpringOn !== f) { dSpringOn = f; clearTimeout(dSpringT); dSpringT = setTimeout(() => { if (dSpringOn === f && document.body.classList.contains('dragnote')) { dSpringOn = ''; openDrive(f); } }, 800); }
});
$('#drive').addEventListener('dragleave', e => { const d = e.target.closest('[data-drop]'); if (d && !d.contains(e.relatedTarget)) d.classList.remove('drop'); });
$('#drive').addEventListener('drop', async e => {
  const d = e.target.closest('[data-drop]'); if (!d) return;
  if (dragFold) { e.preventDefault(); d.classList.remove('drop'); return foldDrop(d.dataset.drop); }
  e.preventDefault(); d.classList.remove('drop'); const id = e.dataTransfer.getData('text/zeus-nota');
  const home = dragHome; dragHome = null;
  if (id) { await moveNote(id, d.dataset.drop); const n = L.notes.find(x => x.id === id); nToast(`Nota movida para «${d.dataset.drop || 'Sem pasta'}»${n ? '' : ''}.`); }
  if (home != null && drivePath !== home) openDrive(home);
});
/* menu do botão direito nas pastas (na vista de pastas e na barra lateral) */
const fMenu = document.createElement('div'); fMenu.className = 'fmenu'; fMenu.hidden = true; document.body.appendChild(fMenu);
let fMenuF = null, fMenuDel = false;
function openFMenu(f, x, y) {
  fMenuF = f; fMenuDel = false; renderFMenu();
  fMenu.hidden = false;
  const w = fMenu.offsetWidth, h = fMenu.offsetHeight;
  fMenu.style.left = Math.min(x, innerWidth - w - 8) + 'px'; fMenu.style.top = Math.min(y, innerHeight - h - 8) + 'px';
}
function renderFMenu() {
  const f = fMenuF, isSub = f.includes('/');
  fMenu.innerHTML = `<div class="fm-h">${esc(fNice(f))}</div>
    <button type="button" data-fm="open">Abrir</button>
    ${!isSub ? `<button type="button" data-fm="sub">Nova subpasta</button>` : ''}
    <button type="button" data-fm="note">Nova nota aqui</button>
    <button type="button" data-fm="ren">Mudar o nome</button>
    <div class="fm-sep"></div><div class="fm-lbl">Cor</div>
    <div class="fm-cols">${F_COLS.map(c => `<button type="button" data-fmcol="${c}" style="background:${c}" class="${fCol[f] === c ? 'on' : ''}" aria-label="Cor"></button>`).join('')}<button type="button" data-fmcol="" class="none" title="Sem cor">✕</button></div>
    <div class="fm-sep"></div>
    <button type="button" data-fm="del" class="warn">${fMenuDel ? `Carrega outra vez para apagar (as notas passam para ${isSub ? esc(f.split('/')[0]) : 'Sem pasta'})` : 'Apagar a pasta'}</button>`;
}
function closeFMenu() { fMenu.hidden = true; fMenuF = null; }
fMenu.addEventListener('mousedown', e => e.preventDefault());
fMenu.addEventListener('click', async e => {
  const f = fMenuF; if (!f) return;
  const c = e.target.closest('[data-fmcol]');
  if (c) { if (c.dataset.fmcol) fCol[f] = c.dataset.fmcol; else delete fCol[f]; fColSave(); renderFMenu(); renderSide(); renderList(); renderDrive(); return; }
  const a = e.target.closest('[data-fm]'); if (!a) return;
  const k = a.dataset.fm;
  if (k === 'del' && !fMenuDel) { fMenuDel = true; renderFMenu(); return; }
  closeFMenu();
  if (k === 'open') { if (drivePath != null) openDrive(f); else { view = 'f:' + f; renderSide(); renderList(); } }
  else if (k === 'sub') { if (drivePath != null) { openDrive(f); dNewF = true; renderDrive(); } else { addingSub = f; fClosed.delete(f); renderSide(); } }
  else if (k === 'note') { const back = drivePath; if (back != null) { closeDrive(); driveBack = back; } view = 'f:' + f; await newNote(); }
  else if (k === 'ren') { if (drivePath != null && (f.includes('/') ? f.slice(0, f.lastIndexOf('/')) : '') === drivePath) { dRen = f; renderDrive(); } else { editingFolder = f; renderSide(); } }
  else if (k === 'del') { await Z.removeFolder(f); if (view === 'f:' + f || view.startsWith('f:' + f + '/')) view = 'all'; if (drivePath != null && (drivePath === f || drivePath.startsWith(f + '/'))) drivePath = f.includes('/') ? f.split('/')[0] : ''; await load(); }
});
document.addEventListener('mousedown', e => { if (!fMenu.hidden && !fMenu.contains(e.target)) closeFMenu(); });
document.addEventListener('contextmenu', e => {
  const t = e.target.closest('#drive [data-dfold], #side [data-view^="f:"]'); if (!t) return;
  e.preventDefault(); e.stopPropagation();
  openFMenu(t.dataset.dfold || t.dataset.view.slice(2), e.clientX, e.clientY);
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !fMenu.hidden) { closeFMenu(); e.stopPropagation(); } }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && drivePath != null && !e.target.closest('input, textarea, [contenteditable]')) closeDrive(); });

async function moveNote(id, folder) {
  if (cur && cur.id === id) await flush();
  await Z.save(id, { folder });
  load();
}

/* ================================================================== */
/* Barra de formatação                                                  */
/* ================================================================== */
let savedRange = null;
const inDoc = r => r && doc.contains(r.commonAncestorContainer);
function keepRange() { const s = getSelection(); if (s.rangeCount && inDoc(s.getRangeAt(0))) savedRange = s.getRangeAt(0).cloneRange(); }
function restoreRange() { doc.focus(); if (savedRange) { const s = getSelection(); s.removeAllRanges(); s.addRange(savedRange); } }
document.addEventListener('selectionchange', () => { keepRange(); syncTools(); });
const exec = (cmd, val = null) => document.execCommand(cmd, false, val);
const css = on => exec('styleWithCSS', on);
exec('defaultParagraphSeparator', 'p');
// listas feitas à mão (o execCommand do Chrome junta listas vizinhas e mete listas dentro de parágrafos)
function caretIn(el, end) { const r = document.createRange(); r.selectNodeContents(el); r.collapse(!end ? true : false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
function blockToList(blk, kind) {
  const list = document.createElement(kind === 'ol' ? 'ol' : 'ul');
  if (kind === 'todo') list.className = 'todo';
  const li = document.createElement('li');
  while (blk.firstChild) li.appendChild(blk.firstChild);
  if (!li.textContent && !li.querySelector('br')) li.innerHTML = '<br>';
  list.appendChild(li); blk.replaceWith(list);
  const prev = list.previousElementSibling;
  if (prev && prev.tagName === list.tagName && prev.className === list.className) { prev.appendChild(li); list.remove(); }
  caretIn(li, true);
  return li;
}
function listToParas(list) {
  const frag = document.createDocumentFragment(); let first = null;
  for (const li of [...list.children]) { const p = document.createElement('p'); [...li.childNodes].forEach(c => { if (!/^(UL|OL)$/.test(c.nodeName)) p.appendChild(c); }); if (!p.firstChild) p.innerHTML = '<br>'; frag.appendChild(p); first = first || p; }
  list.replaceWith(frag);
  if (first) caretIn(first, true);
}
// parágrafos com blocos lá dentro (acontece com algumas operações do Chrome): desfazem-se
function fixNesting() {
  doc.querySelectorAll('p, h1, h2, h3').forEach(p => {
    if (![...p.children].some(c => /^(P|H1|H2|H3|UL|OL|BLOCKQUOTE)$/.test(c.tagName))) return;
    const frag = document.createDocumentFragment(); let run = null;
    for (const c of [...p.childNodes]) {
      if (c.nodeType === 1 && /^(P|H1|H2|H3|UL|OL|BLOCKQUOTE)$/.test(c.tagName)) { run = null; frag.appendChild(c); }
      else { if (c.nodeType === 3 && !c.nodeValue.trim() && !run) continue; if (!run) { run = document.createElement(p.tagName.toLowerCase()); frag.appendChild(run); } run.appendChild(c); }
    }
    p.replaceWith(frag);
  });
}
function blockOf(n) { for (let a = n && (n.nodeType === 1 ? n : n.parentNode); a && a !== doc; a = a.parentNode) if (/^(P|H1|H2|H3|LI|BLOCKQUOTE)$/.test(a.tagName)) return a; return null; }
function closestIn(n, sel) { const e = n && (n.nodeType === 1 ? n : n.parentElement); const r = e && e.closest(sel); return r && doc.contains(r) ? r : null; }
function curSize() {
  const s = getSelection(); if (!s.rangeCount) return BASE;
  const n = s.anchorNode; const e = n && (n.nodeType === 1 ? n : n.parentElement);
  if (!e || !doc.contains(e)) return BASE;
  return PT(parseFloat(getComputedStyle(e).fontSize)) || BASE;
}
function syncTools() {
  const s = getSelection();
  if (!s.rangeCount || !inDoc(s.getRangeAt(0))) return;
  $('#tSizeV').textContent = curSize();
  $('#tStyleV').textContent = PSTYLES.find(x => x[0] === curPStyle())[1];
  const st = c => { try { return document.queryCommandState(c); } catch (e) { return false; } };
  document.querySelectorAll('#tools [data-cmd]').forEach(b => {
    const c = b.dataset.cmd;
    let on = false;
    if (['bold', 'italic', 'underline', 'strikeThrough'].includes(c)) on = st(c);
    else if (c === 'h1' || c === 'h2' || c === 'h3') on = !!closestIn(s.anchorNode, c);
    else if (c === 'ul') on = !!closestIn(s.anchorNode, 'ul:not(.todo)');
    else if (c === 'ol') on = !!closestIn(s.anchorNode, 'ol');
    else if (c === 'todo') on = !!closestIn(s.anchorNode, 'ul.todo');
    else if (c === 'quote') on = !!closestIn(s.anchorNode, 'blockquote');
    b.classList.toggle('on', on);
  });
}
// os botões não roubam a seleção do texto
$('#tools').addEventListener('mousedown', e => { if (e.target.closest('button') && !e.target.closest('.mode')) e.preventDefault(); });
$('#tools').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !cur) return;
  if (b.id === 'tSize') return sizePop(b);
  if (b.id === 'tStyle') return stylePop(b);
  if (b.id === 'tSpace') return spacePop(b);
  if (b.id === 'tColor') return colorPop(b);
  if (b.id === 'tHl') return hlPop(b);
  if (b.id === 'tLink') return linkPop(b);
  if (b.id === 'tZoom') return zoomPop(b);
  if (b.id === 'tMic') return rec ? null : startRec(cur.id);
  if (b.id === 'tMore') { const r = b.getBoundingClientRect(); return Z.noteMenu(cur.id, { x: r.left, y: r.bottom + 4 }); }
  if (b.id === 'mFocus') return setFocusMode(!document.body.classList.contains('focus'));
  if (b.id === 'tPaged') return vistaPop(b);
  if (b.id === 'tOutline') return setOutline($('#outline').hidden);
  const c = b.dataset.cmd; if (!c) return;
  restoreRange();
  if (c === 'undo' || c === 'redo') exec(c);
  else if (['bold', 'italic', 'underline', 'strikeThrough'].includes(c)) { css(false); exec(c); }
  else if (c === 'h1' || c === 'h2' || c === 'h3') { const blk = closestIn(getSelection().anchorNode, c); exec('formatBlock', blk ? 'p' : c); }
  else if (c === 'quote') { const blk = closestIn(getSelection().anchorNode, 'blockquote'); exec('formatBlock', blk ? 'p' : 'blockquote'); }
  else if (c === 'hr') return rulePop(b);
  else if (c === 'ul' || c === 'ol' || c === 'todo') {
    const a = getSelection().anchorNode, s0 = getSelection();
    const list = closestIn(a, 'ul, ol');
    const kindOf = l => l.tagName === 'OL' ? 'ol' : l.classList.contains('todo') ? 'todo' : 'ul';
    if (list && kindOf(list) === c) listToParas(list);                         // carregar outra vez tira a lista
    else if (list && c !== 'ol' && list.tagName === 'UL') list.classList.toggle('todo', c === 'todo');
    else if (list) { const nl = document.createElement(c === 'ol' ? 'ol' : 'ul'); if (c === 'todo') nl.className = 'todo'; while (list.firstChild) nl.appendChild(list.firstChild); list.replaceWith(nl); caretIn(nl.lastElementChild || nl, true); }
    else {
      const blk = blockOf(a);
      const single = s0.isCollapsed || (blockOf(s0.focusNode) === blk);
      if (blk && single && blk.tagName === 'P') blockToList(blk, c);
      else { exec(c === 'ol' ? 'insertOrderedList' : 'insertUnorderedList'); fixNesting(); if (c === 'todo') { const ul = closestIn(getSelection().anchorNode, 'ul'); if (ul) ul.classList.add('todo'); } }
    }
  }
  else if (c === 'clear') { exec('removeFormat'); exec('unlink'); }
  else if (c === 'bigger' || c === 'smaller') {
    const now = curSize();
    const next = c === 'bigger' ? SIZES.find(v => v > now) || 48 : [...SIZES].reverse().find(v => v < now) || 8;
    applySize(next);
  }
  fixNesting(); touch(); syncTools(); keepRange();
});
function applySize(px) {
  restoreRange();
  const s = getSelection(); if (!s.rangeCount || s.isCollapsed) return;
  css(false); exec('fontSize', '7');
  doc.querySelectorAll('font[size="7"]').forEach(f => {
    const sp = document.createElement('span');
    sp.style.fontSize = PX(px) + 'px';   // px aqui é o tamanho escolhido, em pontos
    while (f.firstChild) sp.appendChild(f.firstChild);
    sp.querySelectorAll('[style*="font-size"]').forEach(x => { x.style.fontSize = ''; if (!x.getAttribute('style')) x.removeAttribute('style'); });
    f.replaceWith(sp);
    const r = document.createRange(); r.selectNodeContents(sp); s.removeAllRanges(); s.addRange(r);
  });
  touch(); keepRange(); syncTools();
}
// cor "automática" e "sem destaque": aplica-se uma cor marcadora e depois tira-se o estilo
function stripMarked(prop, marker) {
  doc.querySelectorAll('span[style], font[color]').forEach(el => {
    const v = el.tagName === 'FONT' ? el.getAttribute('color') : el.style[prop];
    if (!v || !sameColor(v, marker)) return;
    if (el.tagName === 'FONT') el.removeAttribute('color'); else el.style[prop] = '';
    const empty = el.tagName === 'FONT' ? !el.attributes.length : (!el.getAttribute('style') && !el.className);
    if (empty) el.replaceWith(...el.childNodes);
  });
}
const sameColor = (a, b) => { const t = document.createElement('i'); t.style.color = a; const x = t.style.color; t.style.color = b; return x === t.style.color; };
function applyColor(c) {
  restoreRange(); css(true);
  if (c) { exec('foreColor', c); lastColor = c; $('#tColorBar').style.background = c; }
  else { exec('foreColor', '#010203'); stripMarked('color', '#010203'); }
  css(false); touch();
}
function applyHl(k) {
  restoreRange(); css(true);
  if (k) { exec('hiliteColor', HL[k]); lastHl = k; $('#tHlBar').style.background = HL[k]; }
  else { exec('hiliteColor', '#010203'); stripMarked('backgroundColor', '#010203'); }
  css(false); touch();
}

/* destaque rápido: ao selecionar texto na nota, aparecem logo as cores por cima da seleção */
const selbar = document.createElement('div');
selbar.className = 'selbar'; selbar.hidden = true;
selbar.innerHTML = Object.keys(HL).map(k => `<button type="button" class="swc" data-qhl="${k}" title="Destacar a ${HL_NAMES[k].toLowerCase()}" style="background:${HL[k]}"></button>`).join('') + '<button type="button" class="lnk" data-qhl="" title="Tirar o destaque">Tirar</button>';
document.body.appendChild(selbar);
selbar.addEventListener('mousedown', e => e.preventDefault());   // não perde a seleção
selbar.addEventListener('click', e => { const b = e.target.closest('[data-qhl]'); if (!b) return; applyHl(b.dataset.qhl); hideSelbar(); const s = getSelection(); if (s.rangeCount) s.collapseToEnd(); });
function hideSelbar() { selbar.hidden = true; }
function showSelbar() {
  const s = getSelection();
  if (!s.rangeCount || s.isCollapsed || !inDoc(s.getRangeAt(0)) || !String(s).trim()) { hideSelbar(); return; }
  const r = s.getRangeAt(0).getBoundingClientRect(); if (!r.width && !r.height) { hideSelbar(); return; }
  selbar.hidden = false;
  const w = selbar.offsetWidth, h = selbar.offsetHeight;
  let top = r.top - h - 8; if (top < 8) top = r.bottom + 8;
  selbar.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
  selbar.style.top = top + 'px';
}
let selT = null;
doc.addEventListener('mouseup', () => { clearTimeout(selT); selT = setTimeout(showSelbar, 10); });
doc.addEventListener('keyup', e => { if (e.shiftKey || e.key === 'Shift' || ((e.metaKey || e.ctrlKey) && e.key === 'a')) { clearTimeout(selT); selT = setTimeout(showSelbar, 10); } });
doc.addEventListener('mousedown', () => hideSelbar());
doc.addEventListener('keydown', e => { if (!e.shiftKey && e.key !== 'Shift') hideSelbar(); if (e.key === 'Escape') hideSelbar(); });
document.addEventListener('selectionchange', () => { if (!selbar.hidden) { const s = getSelection(); if (!s.rangeCount || s.isCollapsed) hideSelbar(); } });
document.addEventListener('scroll', () => hideSelbar(), true);
window.addEventListener('resize', () => hideSelbar());
$('#tools').addEventListener('mousedown', () => hideSelbar());   // ao usar a barra de cima, a barrinha das cores sai

/* janelas pequenas */
const pop = $('#pop');
let popFor = null;
function openPop(anchor, html, cls = '') {
  pop.className = 'pop ' + cls; pop.innerHTML = html; pop.hidden = false; popFor = anchor;
  const r = anchor.getBoundingClientRect(), w = pop.offsetWidth;
  pop.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left - 6)) + 'px';
  pop.style.top = (r.bottom + 6) + 'px';
}
function closePop() { pop.hidden = true; popFor = null; }
document.addEventListener('mousedown', e => { if (!pop.hidden && !pop.contains(e.target) && !(popFor && popFor.contains(e.target))) closePop(); });
pop.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
function sizePop(b) {
  if (popFor === b) return closePop();
  const now = curSize();
  openPop(b, `<div class="sizes">${SIZES.map(s => `<button type="button" data-size="${s}" class="${s === now ? 'on' : ''}" style="font-size:${Math.min(PX(s), 24)}px;font-family:Arial">${s} pt${s === BASE ? ' <span style="color:var(--muted);font-size:11px">normal</span>' : ''}</button>`).join('')}</div>`);
}
/* estilo do parágrafo: Texto normal tira o título (como o «Normal text» do Google Docs) */
// linha separadora entre secções: entra a seguir ao parágrafo onde está o cursor (ou no lugar dele, se estiver vazio)
function insertRule(w) {
  if (w == null) w = ruleW();
  let blk = closestIn(getSelection().anchorNode, 'p, h1, h2, h3, blockquote, ul, ol');
  while (blk && blk.parentElement && blk.parentElement !== doc) blk = blk.parentElement;
  const hr = document.createElement('hr'); if (w > 1) hr.className = 'hw' + w;
  if (blk && blk.parentElement === doc) {
    if (blk.tagName === 'P' && !blk.textContent.trim()) blk.before(hr); else blk.after(hr);
  } else doc.appendChild(hr);
  let nx = hr.nextElementSibling;
  if (!nx || nx.tagName !== 'P') { nx = document.createElement('p'); nx.appendChild(document.createElement('br')); hr.after(nx); }
  if (blk && blk.tagName === 'P' && !blk.textContent.trim() && blk !== nx) blk.remove();
  caretIn(nx, false);
  touch();
}
const RULE_W = [[1, 'Fina'], [2, 'Média'], [3, 'Grossa'], [4, 'Muito grossa']];
const ruleW = () => { try { return +localStorage.getItem('notas.rulew') || 1; } catch (e) { return 1; } };
// escolher a grossura: ao inserir (botão da barra) ou ao clicar numa linha que já está na nota
function rulePop(anchor, hr) {
  const now = hr ? (+((/\bhw([234])\b/.exec(hr.className) || [])[1]) || 1) : ruleW();
  ruleFor = hr || null;
  openPop(anchor, `<div class="temas rulew"><div class="hd">${hr ? 'Grossura desta linha' : 'Inserir linha separadora'}</div>${RULE_W.map(([w, n]) => `<button type="button" data-rulew="${w}" class="${w === now ? 'on' : ''}"><i>${w === now ? '✓' : ''}</i><span class="rl"><b style="height:${w === 1 ? 1 : w === 2 ? 2 : w === 3 ? 3.5 : 6}px"></b></span>${n}</button>`).join('')}${hr ? '<hr><button type="button" data-rulew="del"><i></i><span class="mut">Apagar esta linha</span></button>' : ''}</div>`);
}
let ruleFor = null;
function setRule(v) {
  if (v === 'del') { if (ruleFor) { const nx = ruleFor.nextElementSibling; ruleFor.remove(); if (nx) caretIn(nx, false); touch(); } return; }
  const w = +v;
  try { localStorage.setItem('notas.rulew', String(w)); } catch (e) { /* ok */ }
  if (ruleFor) { ruleFor.className = w > 1 ? 'hw' + w : ''; if (!ruleFor.className) ruleFor.removeAttribute('class'); touch(); }
  else { restoreRange(); insertRule(w); }
}
doc.addEventListener('click', e => { const hr = e.target.closest && e.target.closest('hr'); if (hr && doc.contains(hr)) { e.preventDefault(); rulePop(hr, hr); } });
const PSTYLES = [['p', 'Texto normal', '⌘⌥0'], ['h1', 'Título', '⌘⌥1'], ['h2', 'Título 2', '⌘⌥2'], ['h3', 'Título 3', '⌘⌥3'], ['blockquote', 'Citação', '']];
function curPStyle() {
  const s = getSelection(); const n = s.rangeCount ? s.anchorNode : null;
  if (closestIn(n, 'blockquote')) return 'blockquote';
  const h = closestIn(n, 'h1, h2, h3'); return h ? h.tagName.toLowerCase() : 'p';
}
function stylePop(b) {
  if (popFor === b) return closePop();
  const now = curPStyle();
  const look = { p: 'font-size:14px', h1: 'font-size:21px;font-weight:750', h2: 'font-size:17px;font-weight:700', h3: 'font-size:14.5px;font-weight:700', blockquote: 'font-size:13.5px;font-style:italic;border-left:3px solid var(--quote-line);padding-left:8px' };
  openPop(b, `<div class="temas pstyles">${PSTYLES.map(([t, n, k]) => `<button type="button" data-pstyle="${t}" class="${t === now ? 'on' : ''}"><i>${t === now ? '✓' : ''}</i><span style="font-family:var(--note);${look[t]}">${n}</span>${k ? `<small>${k}</small>` : ''}</button>`).join('')}<hr><button type="button" data-pstyle="clear"><i></i><span class="mut">Limpar estilo do parágrafo</span></button></div>`);
}
function setPStyle(t) {
  restoreRange();
  if (t === 'clear') {
    const blks = selBlocks();
    exec('formatBlock', 'p');
    selBlocks().concat(blks).forEach(x => { if (doc.contains(x)) { x.style.lineHeight = ''; x.style.marginTop = ''; x.style.marginBottom = ''; x.style.fontSize = ''; if (!x.getAttribute('style')) x.removeAttribute('style'); } });
  } else if (t === 'blockquote') { if (!closestIn(getSelection().anchorNode, 'blockquote')) exec('formatBlock', 'blockquote'); }
  else if (closestIn(getSelection().anchorNode, 'blockquote')) { exec('formatBlock', 'p'); if (t !== 'p') exec('formatBlock', t); }
  else exec('formatBlock', t);
  fixNesting(); touch(); syncTools(); keepRange();
}
/* espaçamento: aplica-se aos parágrafos selecionados (⌘A para a nota toda), como no Docs */
function selBlocks() {
  const s = getSelection(); if (!s.rangeCount || !inDoc(s.getRangeAt(0))) return [];
  const r = s.getRangeAt(0);
  const all = [...doc.querySelectorAll('p, h1, h2, h3, li, blockquote')].filter(x => !(x.tagName === 'BLOCKQUOTE' && x.querySelector('p, li')) && !(x.tagName === 'P' && x.parentElement.closest('li')));
  const hit = all.filter(x => r.intersectsNode(x));
  if (hit.length) return hit;
  const b = blockOf(r.startContainer); return b ? [b] : [];
}
function hasSpace(x, which) { const v = parseFloat(getComputedStyle(x)[which === 'before' ? 'marginTop' : 'marginBottom']); return v > 0.5; }
function curLH(blks) {
  const x = blks[0]; if (!x) return '1.6';
  const v = x.style.lineHeight; if (LH_OK.has(v)) return v;
  return /^H/.test(x.tagName) ? '' : '1.6';
}
function spacePop(b, keep) {
  if (popFor === b && !keep) return closePop();
  restoreRange();
  const blks = selBlocks(), lh = curLH(blks);
  const bef = blks.length && blks.every(x => hasSpace(x, 'before')), aft = blks.length && blks.every(x => hasSpace(x, 'after'));
  openPop(b, `<div class="temas spacing"><div class="hd">Espaço entre linhas</div>${LH.map(([n, v, d]) => `<button type="button" data-lh="${v}" class="${v === lh ? 'on' : ''}"><i>${v === lh ? '✓' : ''}</i>${n}${d ? `<small>${d}</small>` : ''}</button>`).join('')}<hr><div class="hd">Entre parágrafos</div><button type="button" data-sp="before" class="${bef ? 'on' : ''}"><i>${bef ? '✓' : ''}</i>Espaço antes do parágrafo</button><button type="button" data-sp="after" class="${aft ? 'on' : ''}"><i>${aft ? '✓' : ''}</i>Espaço depois do parágrafo</button><div class="hint">Muda os parágrafos selecionados. ⌘A muda a nota toda.</div></div>`);
}
function setSpacing(o) {
  restoreRange();
  const blks = selBlocks(); if (!blks.length) return;
  blks.forEach(x => {
    if (o.lh) x.style.lineHeight = o.lh === '1.6' && !/^H/.test(x.tagName) ? '' : o.lh;
    if ('before' in o) { x.style.marginTop = ''; const def = hasSpace(x, 'before'); if (o.before !== def) x.style.marginTop = o.before ? MT : '0'; }
    if ('after' in o) { x.style.marginBottom = ''; const def = hasSpace(x, 'after'); if (o.after !== def) x.style.marginBottom = o.after ? MT : '0'; }
    if (!x.getAttribute('style')) x.removeAttribute('style');
  });
  touch(); keepRange();
}
function colorPop(b) {
  if (popFor === b) return closePop();
  openPop(b, `<div class="sws">${COLORS.map(([c, n]) => `<button type="button" class="swc ${c ? '' : 'auto'}" data-color="${c}" title="${n}" style="${c ? 'background:' + c : ''}"></button>`).join('')}</div>`);
}
function hlPop(b) {
  if (popFor === b) return closePop();
  openPop(b, `<div class="sws">${Object.keys(HL).map(k => `<button type="button" class="swc" data-hl="${k}" title="${HL_NAMES[k]}" style="background:${HL[k]}"></button>`).join('')}<button type="button" class="lnk" data-hl="">Tirar</button></div>`);
}
function linkPop(b) {
  if (popFor === b) return closePop();
  const a = savedRange && closestIn(savedRange.startContainer, 'a');
  openPop(b, `<form id="linkF"><input type="url" id="linkU" placeholder="https://…" value="${esc(a ? a.getAttribute('href') : '')}" style="width:300px"><button class="btn small primary" type="submit">${a ? 'Mudar' : 'Pôr ligação'}</button>${a ? '<button class="btn small" type="button" id="unlink">Tirar</button>' : ''}</form>`);
  setTimeout(() => $('#linkU').focus(), 0);
}
pop.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.rulew) { setRule(b.dataset.rulew); closePop(); return; }
  if (b.dataset.size) { applySize(+b.dataset.size); closePop(); }
  else if (b.dataset.vista) { setVista(b.dataset.vista); closePop(); }
  else if (b.dataset.pstyle) { setPStyle(b.dataset.pstyle); closePop(); }
  else if (b.dataset.lh) { setSpacing({ lh: b.dataset.lh }); spacePop(popFor, true); }
  else if (b.dataset.sp) { const blks = selBlocks(); const on = blks.length && blks.every(x => hasSpace(x, b.dataset.sp)); setSpacing({ [b.dataset.sp]: !on }); spacePop(popFor, true); }
  else if ('color' in b.dataset) { applyColor(b.dataset.color); closePop(); }
  else if ('hl' in b.dataset) { applyHl(b.dataset.hl); closePop(); }
  else if (b.id === 'unlink') { restoreRange(); const a = closestIn(getSelection().anchorNode, 'a'); if (a) { const r = document.createRange(); r.selectNodeContents(a); getSelection().removeAllRanges(); getSelection().addRange(r); } exec('unlink'); touch(); closePop(); }
  else if (b.dataset.zi) { insertZoom(+b.dataset.zi); closePop(); }
  else if (b.dataset.tema) { setTema(b.dataset.tema); closePop(); }
});
/* aspeto das Notas: claro ou escuro, mesmo com a skin Olimpo do Zeus */
let tema = 'zeus';
const TEMAS = [['zeus', 'Como o Zeus', 'tema/skin'], ['claro', 'Claro', ''], ['escuro', 'Escuro', '']];
function temaPop(b) {
  if (popFor === b) return closePop();
  openPop(b, `<div class="temas">${TEMAS.map(([id, n, d]) => `<button type="button" data-tema="${id}" class="${tema === id ? 'on' : ''}"><i>${tema === id ? '✓' : ''}</i>${n}${d ? `<small>${d}</small>` : ''}</button>`).join('')}</div>`);
}
async function setTema(v) { tema = await Z.setTema(v) || v; }
$('#temaBtn').addEventListener('click', e => temaPop(e.currentTarget));
pop.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id === 'linkF') {
    let u = $('#linkU').value.trim();
    if (u && !/^(https?:|mailto:)/i.test(u)) u = 'https://' + u;
    restoreRange();
    const s = getSelection();
    if (u) {
      if (s.isCollapsed) exec('insertHTML', `<a href="${esc(u)}">${esc(u)}</a>`);
      else exec('createLink', u);
    }
    touch(); closePop();
  }
});
pop.addEventListener('keydown', e => { if (e.key === 'Escape') { closePop(); restoreRange(); } });

/* destaques do Zoom */
let ZH = [];
async function zoomPop(b) {
  if (popFor === b) return closePop();
  ZH = await Z.zoomHighlights() || [];
  openPop(b, `<input type="search" id="zq" placeholder="Procurar nos destaques do Zoom…"><div class="hls" id="zl"></div>`, 'zoomhl');
  renderZoomList('');
  $('#zq').focus();
  $('#zq').addEventListener('input', e => renderZoomList(e.target.value));
}
function renderZoomList(qq) {
  const w = fold(qq).split(/\s+/).filter(Boolean);
  const list = ZH.map((h, i) => [h, i]).filter(([h]) => w.every(x => fold(h.text + ' ' + h.title + ' ' + h.comment).includes(x))).slice(0, 60);
  $('#zl').innerHTML = list.length ? list.map(([h, i]) => `<button class="hl" type="button" data-zi="${i + 1}"><q style="background:${HL[h.color] || HL.yellow}">${esc(h.text)}</q><small>${esc(h.site || '')} · ${esc(h.title)}</small></button>`).join('')
    : `<div class="hint">${ZH.length ? 'Nenhum destaque com estas palavras.' : 'Ainda não há destaques no Zoom. Seleciona texto numa página e escolhe uma cor para criar um.'}</div>`;
}
function insertZoom(i) {
  const h = ZH[i - 1]; if (!h) return;
  restoreRange();
  const html = `<blockquote><p><span style="background-color:${HL[h.color] || HL.yellow}">${esc(h.text)}</span></p>${h.comment ? `<p>${esc(h.comment)}</p>` : ''}<p><span class="src">Destaque do Zoom · <a href="${esc(h.url)}">${esc(h.title || h.site)}</a>${h.site ? ' · ' + esc(h.site) : ''}</span></p></blockquote><p><br></p>`;
  insertBlocks(html);
}
// insere blocos inteiros a seguir ao parágrafo onde está o cursor (o insertHTML do Chrome colava-os dentro dele)
function insertBlocks(html) {
  restoreRange();
  const s = getSelection();
  let blk = s.rangeCount ? blockOf(s.anchorNode) : null;
  if (blk && blk.tagName === 'LI') blk = blk.closest('ul, ol');
  while (blk && blk.parentNode !== doc) blk = blk.parentNode;
  const box = document.createElement('div'); box.innerHTML = sanitize(html);
  const nodes = [...box.childNodes];
  if (blk && blk.tagName === 'P' && !blk.textContent.trim()) blk.replaceWith(...nodes);
  else if (blk) blk.after(...nodes);
  else doc.append(...nodes);
  const last = nodes[nodes.length - 1];
  if (last) caretIn(last, true);
  touch();
}

/* colar: só formatações conhecidas */
doc.addEventListener('paste', e => {
  const cd = e.clipboardData; if (!cd) return;
  e.preventDefault();
  const html = cd.getData('text/html'), txt = cd.getData('text/plain');
  if (html) exec('insertHTML', sanitize(html));
  else if (URL_RX.test(txt)) { URL_RX.lastIndex = 0; exec('insertHTML', linkifyText(txt)); }   // endereços colados passam a link
  else exec('insertText', txt);
  touch();
});
/* links: endereços passam a link; ao clicar num link aparece «Abrir» (⌘ + clique abre logo) */
const URL_RX = /\b(?:https?:\/\/|www\.)[^\s<>"']+[^\s<>"'.,;:!?)\]]/gi;
const fixUrl = u => /^https?:/i.test(u) ? u : 'https://' + u;
function linkifyText(t) {
  return String(t).split(/\r?\n/).map(line => {
    let out = '', i = 0; URL_RX.lastIndex = 0; let m;
    while ((m = URL_RX.exec(line))) { out += esc(line.slice(i, m.index)) + `<a href="${esc(fixUrl(m[0]))}">${esc(m[0])}</a>`; i = m.index + m[0].length; }
    return out + esc(line.slice(i));
  }).join('<br>');
}
// ao escrever um endereço seguido de espaço ou Enter, passa a link
function autoLinkBeforeCaret() {
  const s = getSelection(); if (!s.isCollapsed) return;
  const n = s.anchorNode; if (!n || n.nodeType !== 3 || closestIn(n, 'a')) return;
  const before = n.data.slice(0, s.anchorOffset), m = before.match(/(?:https?:\/\/|www\.)[^\s<>"']+$/i); if (!m) return;
  let u = m[0].replace(/[.,;:!?)\]]+$/, ''); if (u.length < 8) return;
  const start = s.anchorOffset - m[0].length, r = document.createRange();
  r.setStart(n, start); r.setEnd(n, start + u.length);
  const a = document.createElement('a'); a.href = fixUrl(u); r.surroundContents(a);
  const after = document.createRange(); after.setStartAfter(a); after.collapse(true); s.removeAllRanges(); s.addRange(after);
  touch();
}
doc.addEventListener('keydown', e => { if ((e.key === ' ' || e.key === 'Enter') && !e.metaKey && !e.ctrlKey) autoLinkBeforeCaret(); }, true);
// o link (ou endereço em texto) onde se clicou
function linkAt(e) {
  const a = e.target.closest && e.target.closest('a[href]'); if (a) return { url: a.getAttribute('href'), el: a };
  const cp = document.caretRangeFromPoint && document.caretRangeFromPoint(e.clientX, e.clientY);
  const n = cp && cp.startContainer; if (!n || n.nodeType !== 3) return null;
  URL_RX.lastIndex = 0; let m;
  while ((m = URL_RX.exec(n.data))) if (cp.startOffset >= m.index && cp.startOffset <= m.index + m[0].length) return { url: fixUrl(m[0]), el: null };
  return null;
}
const linkChip = document.createElement('div');
linkChip.className = 'linkchip'; linkChip.hidden = true; document.body.appendChild(linkChip);
function hideLinkChip() { linkChip.hidden = true; }
linkChip.addEventListener('mousedown', e => e.preventDefault());
linkChip.addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b) { Z.openLink(b.dataset.go); hideLinkChip(); } });
doc.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey) return hideLinkChip();
  const l = linkAt(e); if (!l || !/^https?:/i.test(l.url)) return hideLinkChip();
  let host = l.url; try { host = new URL(l.url).hostname.replace(/^www\./, ''); } catch (er) { /* fica o endereço */ }
  linkChip.innerHTML = `<button type="button" data-go="${esc(l.url)}">↗ Abrir <b>${esc(host)}</b></button><span>⌘ + clique abre logo</span>`;
  linkChip.hidden = false;
  const r = (l.el || e.target).getBoundingClientRect(), x = l.el ? r.left : e.clientX - 20, y = (l.el ? r.bottom : e.clientY + 10) + 6;
  linkChip.style.left = Math.max(8, Math.min(x, innerWidth - linkChip.offsetWidth - 8)) + 'px'; linkChip.style.top = Math.min(y, innerHeight - 40) + 'px';
});
doc.addEventListener('keydown', hideLinkChip);
window.addEventListener('scroll', hideLinkChip, true);
doc.addEventListener('drop', e => { if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) e.preventDefault(); });

/* atalhos ao escrever: "# ", "## ", "### ", "- ", "1. ", "[] ", "> " no início de uma linha */
doc.addEventListener('keydown', e => {
  if (e.key === ' ' && !e.metaKey && !e.ctrlKey) {
    const s = getSelection(); if (!s.isCollapsed) return;
    const blk = blockOf(s.anchorNode); if (!blk || blk.tagName !== 'P') return;
    const r = document.createRange(); r.setStart(blk, 0); r.setEnd(s.anchorNode, s.anchorOffset);
    const before = r.toString();
    const map = { '#': 'h1', '##': 'h2', '###': 'h3', '-': 'ul', '*': 'ul', '1.': 'ol', '[]': 'todo', '>': 'quote' };
    const c = map[before]; if (!c) return;
    e.preventDefault();
    r.deleteContents();
    if (!blk.textContent) blk.innerHTML = '<br>';
    const rr = document.createRange(); rr.setStart(blk, 0); rr.collapse(true); s.removeAllRanges(); s.addRange(rr);
    if (c === 'h1' || c === 'h2' || c === 'h3') exec('formatBlock', c);
    else if (c === 'quote') exec('formatBlock', 'blockquote');
    else blockToList(blk, c);
    touch(); syncTools();
  }
  // Enter numa tarefa feita: a nova tarefa começa por fazer
  if (e.key === 'Enter') setTimeout(() => { const li = closestIn(getSelection().anchorNode, 'ul.todo > li'); if (li && li.hasAttribute('data-done') && !li.textContent.trim()) li.removeAttribute('data-done'); }, 0);
  if (e.metaKey && e.key.toLowerCase() === 'k') { e.preventDefault(); keepRange(); linkPop($('#tLink')); }
  if ((e.metaKey || e.ctrlKey) && e.altKey && !e.getModifierState('AltGraph') && /^Digit[0-3]$/.test(e.code)) { e.preventDefault(); keepRange(); setPStyle(['p', 'h1', 'h2', 'h3'][+e.code.slice(5)]); }
});
/* cliques no texto: caixas das tarefas, marcas de tempo, ligações com ⌘ */
doc.addEventListener('mousedown', e => {
  const li = e.target.closest('ul.todo > li');
  if (li && e.target === li && e.clientX - li.getBoundingClientRect().left < 22) {
    e.preventDefault();
    li.toggleAttribute('data-done'); touch();
    return;
  }
  const ts = e.target.closest('.ts');
  if (ts) { e.preventDefault(); const a = $('#audio'); if (a.src) { a.currentTime = +ts.dataset.t || 0; a.play().catch(() => {}); } return; }
  if (e.metaKey || e.ctrlKey) { const l = linkAt(e); if (l && /^https?:/i.test(l.url)) { e.preventDefault(); Z.openLink(l.url); } }
});
doc.addEventListener('mouseover', e => { const a = e.target.closest('a'); if (a && !a.title) a.title = a.getAttribute('href') + '\nClique para ver «Abrir» · ⌘ + clique abre logo'; });

function setFocusMode(on) {
  document.body.classList.toggle('focus', on);
  $('#mFocus').classList.toggle('on', on);
  try { localStorage.setItem('notas.focus', on ? '1' : ''); } catch (e) { /* ok */ }
  applyPaged();
}
/* vista de página ou vista limpa: escolhe-se no botão; fica guardada à parte para o modo normal (limpa por defeito) e para o modo foco (página por defeito) */
const pagedKey = () => document.body.classList.contains('focus') ? 'notas.paged.focus' : 'notas.paged.normal';
/* três vistas, como no Google Docs: limpa, página contínua (só margens dos lados) e páginas (com quebras em cima e em baixo) */
const VISTAS = [['clean', 'Vista limpa', 'só o texto, sem folha'], ['page', 'Página contínua', 'folha com margens dos lados'], ['pages', 'Páginas', 'folhas A4 com quebras de página']];
function vista() { let v = null; try { v = localStorage.getItem(pagedKey()); } catch (e) { /* ok */ } if (v === '1') v = 'page'; if (v === '0') v = 'clean'; return VISTAS.some(x => x[0] === v) ? v : document.body.classList.contains('focus') ? 'page' : 'clean'; }
function isPaged() { return vista() !== 'clean'; }
function applyPaged() {
  const v = vista();
  document.body.classList.toggle('paged', v !== 'clean'); document.body.classList.toggle('pbreaks', v === 'pages');
  $('#tPaged').classList.toggle('on', v !== 'clean');
  paginate();
}
function vistaPop(b) {
  if (popFor === b) return closePop();
  const v = vista();
  openPop(b, `<div class="temas">${VISTAS.map(([id, n, d]) => `<button type="button" data-vista="${id}" class="${v === id ? 'on' : ''}"><i>${v === id ? '✓' : ''}</i>${n}<small>${d}</small></button>`).join('')}<div class="hint">Fica guardado à parte para o modo normal e para o modo foco.</div></div>`);
}
function setVista(v) { try { localStorage.setItem(pagedKey(), v); } catch (e) { /* ok */ } applyPaged(); }
/* quebras de página: um parágrafo que não cabe no fim de uma folha passa para o início da seguinte (só no ecrã; não muda o texto guardado) */
const PG_H = 1154, PG_GAP = 18, PG_M = 64;
let pagT = null;
function paginate() {
  const wrap = $('#page > .docwrap'); if (!wrap) return;
  doc.querySelectorAll('[data-pb]').forEach(x => { x.removeAttribute('data-pb'); x.style.removeProperty('--pb'); if (!x.getAttribute('style')) x.removeAttribute('style'); });
  wrap.style.minHeight = '';
  if (!document.body.classList.contains('pbreaks')) return;
  const step = PG_H + PG_GAP;
  const blocks = [...doc.querySelectorAll('p, h1, h2, h3, li, blockquote')].filter(x => !(x.tagName === 'BLOCKQUOTE' && x.querySelector('p, li')) && !(x.tagName === 'P' && x.parentElement.closest('li, blockquote')));
  const wt = () => wrap.getBoundingClientRect().top;
  const push = (el, target) => { const top = el.getBoundingClientRect().top - wt(); const mt = parseFloat(getComputedStyle(el).marginTop) || 0; el.setAttribute('data-pb', ''); el.style.setProperty('--pb', Math.round(mt + target - top) + 'px'); };
  blocks.forEach((el, i) => {
    const r = el.getBoundingClientRect(), top = r.top - wt(), bot = top + r.height;
    if (r.height > PG_H - 2 * PG_M) return;                         // maior do que uma folha: fica como está
    const k = Math.floor(top / step), start = k * step;
    let target = null;
    if (k > 0 && top < start + PG_M) target = start + PG_M;             // caiu na margem de cima de uma folha
    else if (bot > start + PG_H - PG_M) target = start + step + PG_M;    // não cabe no fim desta folha
    if (target == null) return;
    // um título não fica sozinho no fim da folha: passa com o parágrafo seguinte
    const prev = blocks[i - 1];
    if (prev && /^H[123]$/.test(prev.tagName) && !prev.hasAttribute('data-pb') && Math.floor((prev.getBoundingClientRect().top - wt()) / step) === k) push(prev, target);
    else push(el, target);
  });
  const h = wrap.scrollHeight, pages = Math.max(1, Math.ceil((h + PG_GAP) / step));
  wrap.style.minHeight = (pages * step - PG_GAP) + 'px';
}
function paginateSoon() { clearTimeout(pagT); pagT = setTimeout(paginate, 300); }
window.addEventListener('resize', paginateSoon);
/* índice: os títulos da nota (H1, H2, H3) para saltar para cada um */
function setOutline(on) {
  document.body.classList.toggle('outl', on); $('#outline').hidden = !on; $('#tOutline').classList.toggle('on', on);
  try { localStorage.setItem('notas.outline', on ? '1' : ''); } catch (e) { /* ok */ }
  if (on) renderOutline();
}
let outlT = null;
function renderOutline() {
  const box = $('#outline'); if (box.hidden) return;
  const hs = [...doc.querySelectorAll('h1, h2, h3')].filter(h => h.textContent.trim());
  box.innerHTML = `<div class="oh">Índice<button type="button" id="outX" title="Fechar o índice">×</button></div>` + (hs.length
    ? hs.map((h, i) => `<a data-oi="${i}" class="l${h.tagName[1]}">${esc(h.textContent.trim())}</a>`).join('')
    : '<div class="none">Ainda não há títulos nesta nota. Usa o menu do estilo (Título, Título 2, Título 3) para os criar.</div>');
  markOutline();
}
function markOutline() {
  const box = $('#outline'); if (box.hidden) return;
  const hs = [...doc.querySelectorAll('h1, h2, h3')].filter(h => h.textContent.trim());
  const top = $('#page').getBoundingClientRect().top + 90;
  let k = -1; hs.forEach((h, i) => { if (h.getBoundingClientRect().top <= top) k = i; });
  if (k < 0 && hs.length) k = 0;
  box.querySelectorAll('a').forEach(a => a.classList.toggle('on', +a.dataset.oi === k));
}
$('#outline').addEventListener('mousedown', e => e.preventDefault());
$('#outline').addEventListener('click', e => {
  if (e.target.closest('#outX')) return setOutline(false);
  const a = e.target.closest('[data-oi]'); if (!a) return;
  const h = [...doc.querySelectorAll('h1, h2, h3')].filter(x => x.textContent.trim())[+a.dataset.oi]; if (!h) return;
  const pg = $('#page');
  pg.scrollTo({ top: pg.scrollTop + h.getBoundingClientRect().top - pg.getBoundingClientRect().top - 24, behavior: 'smooth' });
  const r = document.createRange(); r.selectNodeContents(h); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); doc.focus({ preventScroll: true }); keepRange();
});
$('#page').addEventListener('scroll', () => { clearTimeout(outlT); outlT = setTimeout(markOutline, 60); });
doc.addEventListener('input', () => { clearTimeout(outlT); outlT = setTimeout(renderOutline, 250); });

/* ================================================================== */
/* Menu da nota (vem do processo principal)                             */
/* ================================================================== */
Z.onCmd(async ({ cmd, id, arg }) => {
  if (cmd === 'open') { if (view === 'trash') leaveTrash(); await load(); view = 'all'; renderSide(); return openNote(id); }
  if (cmd === 'fav') return setFav(id, !!arg);
  if (cmd === 'move') return moveNote(id, arg || '');
  if (cmd === 'removed') { if (cur && cur.id === id) { cur = null; dirty = false; showNote(null); } await loadTrash(); await load(); const f = filtered()[0]; if (f && !cur) openNote(f.id); return; }
  if (cmd === 'exportWord') { await flushIf(id); return Z.exportWord(id, await blocksFor(id)); }
  if (cmd === 'exportPdf') { await flushIf(id); return Z.exportPdf(id); }
  if (cmd === 'summarize') return summarizeNote(id);
});
async function flushIf(id) { if (cur && cur.id === id) await flush(); }
async function blocksFor(id) {
  if (cur && cur.id === id) return toBlocks(doc);
  const n = await Z.read(id); const box = document.createElement('div'); box.innerHTML = sanitize(n ? n.html : ''); return toBlocks(box);
}
async function summarizeNote(id) {
  if (!(await Z.hasKey())) return openSettings('Para fazer resumos, guarda primeiro a chave da API da Anthropic.');
  if (cur && cur.id === id) await flush();
  const n = await Z.read(id); if (!n) return;
  const box = document.createElement('div'); box.innerHTML = sanitize(n.html);
  box.querySelectorAll('.ts').forEach(t => { t.textContent = '[' + t.textContent + '] '; });
  box.querySelectorAll('p').forEach(p => { if (/^O resumo não foi feito/.test(p.textContent.trim())) p.remove(); });
  document.body.appendChild(box); box.style.cssText = 'position:fixed;left:-9999px;top:0;width:600px';
  const text = box.innerText.trim(); box.remove();
  if (text.length < 40) return flash('A nota tem pouco texto para resumir.');
  showJobBar({ txt: 'A fazer o resumo com o Claude…', ind: true });
  const r = await Z.summarize(id, text);
  if (!r || !r.ok) { showJobBar({ txt: 'O resumo falhou: ' + ((r && r.error) || 'erro desconhecido') + '.', err: true, close: true }); return; }
  await putSummary(id, r.html, r.title || '');
  renderJob(); renderMeta();
  flash('Resumo feito.');
}
// o resumo vai para antes da transcrição (como quando corre tudo bem) e sai o aviso "O resumo não foi feito"
async function putSummary(id, html, newTitle) {
  const place = box => {
    const add = document.createElement('div'); add.innerHTML = sanitize(html);
    box.querySelectorAll('p').forEach(p => { if (/^O resumo não foi feito/.test(p.textContent.trim())) p.remove(); });
    const tr = [...box.querySelectorAll('h2')].find(h => h.textContent.trim().toLowerCase() === 'transcrição');
    if (tr) tr.before(...add.childNodes); else box.append(...add.childNodes);
  };
  const reTitle = t => (newTitle && /^Reunião — /.test(t) ? `${newTitle} — ${t.replace(/^Reunião — /, '').replace(/,.*$/, '')}` : t);
  if (cur && cur.id === id) { place(doc); titleEl.value = reTitle(titleEl.value); fitTitle(); dirty = true; await save(); return; }
  const n = await Z.read(id); if (!n) return;
  const box = document.createElement('div'); box.innerHTML = sanitize(n.html); place(box);
  await Z.save(id, { html: box.innerHTML, title: reTitle(n.title) }, toBlocks(box));
  load();
}
function flash(msg) { showJobBar({ txt: msg, close: true }); setTimeout(renderJob, 4000); }

/* ================================================================== */
/* Gravar reuniões                                                      */
/* ================================================================== */
let rec = null;   // { id, stream, ctx, node, mr, started, pausedMs, pauseAt, timer }
function meetingTitle() { return 'Reunião'; }   // a data e a hora ficam por baixo do título
$('#recMeeting').addEventListener('click', async () => {
  if (rec) return;
  const id = await newNote(meetingTitle(), '');
  doc.focus();
  startRec(id);
});
async function startRec(id) {
  if (rec) return;
  const access = await Z.micAccess();
  if (access !== 'granted') return showJobBar({ txt: 'O Zeus não tem acesso ao microfone. Abre Definições do Sistema › Privacidade e segurança › Microfone e ativa o Zeus.', err: true, close: true });
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) { return showJobBar({ txt: 'Não foi possível usar o microfone: ' + (e.message || e.name) + '.', err: true, close: true }); }
  const mime = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
  const st = await Z.recStart(id, mime);
  if (!st || !st.ok) { stream.getTracks().forEach(t => t.stop()); return showJobBar({ txt: (st && st.error) || 'Não foi possível começar a gravar.', err: true, close: true }); }
  const ctx = new AudioContext();
  await ctx.audioWorklet.addModule('rec-worklet.js');
  const src = ctx.createMediaStreamSource(stream);
  const node = new AudioWorkletNode(ctx, 'zeus-rec', { numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1 });
  const mute = ctx.createGain(); mute.gain.value = 0;
  src.connect(node); node.connect(mute); mute.connect(ctx.destination);
  let flushed = null;
  node.port.onmessage = e => {
    const d = e.data;
    if (d.pcm) Z.recPcm(d.pcm);
    if (d.level != null) $('#recLevel').style.width = Math.min(100, Math.round(Math.sqrt(d.level) * 160)) + '%';
    if (d.done && flushed) flushed();
  };
  const mr = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 64000 } : { audioBitsPerSecond: 64000 });
  mr.ondataavailable = async e => { if (e.data && e.data.size) Z.recAud(await e.data.arrayBuffer()); };
  mr.start(3000);
  rec = { id, stream, ctx, node, mr, started: Date.now(), pausedMs: 0, pauseAt: 0, waitFlush: () => new Promise(r => { flushed = r; node.port.postMessage('flush'); setTimeout(r, 1500); }) };
  rec.timer = setInterval(tick, 500); tick();
  $('#recbar').hidden = false; $('#recbar').classList.remove('paused'); $('#recPause').textContent = 'Pausar';
  recMini(localStorage.getItem('notas.recmini') === '1');
  $('#tMic').classList.add('rec');
  const n = L.notes.find(x => x.id === id);
  $('#recNote').textContent = 'A gravar para: ' + (n ? n.title : 'nota');
}
/* área de gravação minimizada: só fica um pequeno ponto com o tempo; um clique volta a abrir */
function recMini(on) {
  const b = $('#recbar'); b.classList.toggle('mini', on);
  b.title = on ? 'A gravar — clica para abrir os controlos' : '';
  $('#recReminder').hidden = on || !rec;
  try { localStorage.setItem('notas.recmini', on ? '1' : '0'); } catch (e) { /* ok */ }
}
$('#recMin').addEventListener('click', e => { e.stopPropagation(); recMini(true); });
$('#recbar').addEventListener('click', e => { if ($('#recbar').classList.contains('mini')) { e.stopPropagation(); recMini(false); } }, true);
function recElapsed() { if (!rec) return 0; const now = rec.pauseAt || Date.now(); return Math.max(0, now - rec.started - rec.pausedMs); }
function clock(ms) { const t = Math.floor(ms / 1000), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(s).padStart(2, '0'); }
function tick() { $('#recTime').textContent = clock(recElapsed()); }
$('#recPause').addEventListener('click', () => {
  if (!rec) return;
  if (rec.pauseAt) { rec.pausedMs += Date.now() - rec.pauseAt; rec.pauseAt = 0; rec.node.port.postMessage('resume'); rec.mr.resume(); $('#recPause').textContent = 'Pausar'; $('#recbar').classList.remove('paused'); }
  else { rec.pauseAt = Date.now(); rec.node.port.postMessage('pause'); rec.mr.pause(); $('#recPause').textContent = 'Continuar'; $('#recbar').classList.add('paused'); $('#recLevel').style.width = '0'; }
});
async function endRec() {
  const r = rec; rec = null;
  clearInterval(r.timer);
  const mrDone = new Promise(res => { r.mr.onstop = () => setTimeout(res, 300); });
  try { if (r.mr.state !== 'inactive') r.mr.stop(); } catch (e) { /* ok */ }
  await Promise.race([mrDone, new Promise(res => setTimeout(res, 2500))]);
  await r.waitFlush();
  r.stream.getTracks().forEach(t => t.stop());
  r.ctx.close().catch(() => {});
  $('#recbar').hidden = true; $('#recReminder').hidden = true; $('#tMic').classList.remove('rec');
  return r;
}
$('#recStop').addEventListener('click', async () => {
  if (!rec) return;
  $('#recStop').disabled = true;
  const r = await endRec();
  $('#recStop').disabled = false;
  const res = await Z.recStop();
  if (cur && cur.id === r.id && res && res.audioUrl) { $('#audio').src = res.audioUrl; $('#player').hidden = false; cur.audioUrl = res.audioUrl; }
  load();
});
let cancelArmed = false;
$('#recCancel').addEventListener('click', async () => {
  if (!rec) return;
  if (!cancelArmed) { cancelArmed = true; $('#recCancel').textContent = 'Apagar a gravação?'; $('#recCancel').style.width = 'auto'; $('#recCancel').style.padding = '0 8px'; $('#recCancel').style.color = 'var(--danger)'; setTimeout(resetCancel, 4000); return; }
  resetCancel();
  await endRec();
  await Z.recCancel();
});
function resetCancel() { cancelArmed = false; const b = $('#recCancel'); b.textContent = '✕'; b.style.cssText = ''; }
$('#recReminderX').addEventListener('click', () => { $('#recReminder').hidden = true; });

/* ---------- trabalhos (transcrição, resumo) ---------- */
let model = { state: 'none' };
function showJobBar({ txt, pct, ind, err, close, action }) {
  const b = $('#jobbar');
  b.hidden = false; b.classList.toggle('err', !!err);
  b.innerHTML = `${pct != null || ind ? `<span class="bar ${ind ? 'ind' : ''}"><i style="width:${pct || 0}%"></i></span>` : ''}<span class="txt">${txt}</span>${action || ''}${close ? '<button class="icon" type="button" data-job="close">✕</button>' : ''}`;
}
let stopArm = null, stopT = null;
function renderJob() {
  const b = $('#jobbar');
  const j = cur && jobs.find(x => x.id === cur.id);
  if (!j) { if (!b.classList.contains('err') || !cur) b.hidden = true; return; }
  const stop = `<button class="btn small" type="button" data-job="stop">${stopArm === j.id ? 'Parar mesmo? A transcrição perde-se' : 'Parar'}</button>`;
  if (j.stage === 'transcrever') showJobBar({ txt: `A transcrever a gravação no Mac (${clock(j.secs * 1000)})… ${j.pct}% — podes continuar a trabalhar.`, pct: j.pct, ind: !j.pct, action: stop });
  else if (j.stage === 'resumir') showJobBar({ txt: 'A fazer o resumo com o Claude…', ind: true, action: stop });
  else if (j.stage === 'pronto') showJobBar({ txt: 'Transcrição pronta.', pct: 100 });
  else if (j.stage === 'espera-modelo') {
    if (model.state === 'downloading') showJobBar({ txt: `A descarregar o modelo de transcrição… ${model.pct}% (${(model.got / 1e9).toFixed(2)} de ${(model.total / 1e9).toFixed(1)} GB)`, pct: model.pct });
    else showJobBar({ txt: 'A gravação está guardada. Para a transcrever no Mac, é preciso descarregar uma vez o modelo do Whisper (1,6 GB).' + (model.error ? ` <span style="color:var(--danger)">${esc(model.error)}</span>` : ''), action: '<button class="btn small primary" type="button" data-job="download">Descarregar agora</button>' + stop });
  }
  else if (j.stage === 'erro') showJobBar({ txt: esc(j.error), err: true, action: `<button class="btn small" type="button" data-job="retry">Tentar outra vez</button><button class="btn small" type="button" data-job="dismiss">Ignorar</button>` });
}
$('#jobbar').addEventListener('click', async e => {
  const b = e.target.closest('[data-job]'); if (!b) return;
  const a = b.dataset.job;
  if (a === 'close') { $('#jobbar').hidden = true; $('#jobbar').classList.remove('err'); }
  if (a === 'download') { model = await Z.modelDownload(); renderJob(); }
  if (a === 'retry' && cur) Z.retryJob(cur.id);
  if (a === 'dismiss' && cur) { await Z.dismissJob(cur.id); $('#jobbar').hidden = true; }
  if (a === 'stop' && cur) {
    if (stopArm !== cur.id) { stopArm = cur.id; clearTimeout(stopT); stopT = setTimeout(() => { stopArm = null; renderJob(); }, 4000); renderJob(); return; }
    stopArm = null; clearTimeout(stopT); await Z.cancelJob(cur.id); flash('Transcrição parada. A gravação continua na nota.');
  }
});
Z.onJobs(j => { jobs = j || []; renderJob(); renderList(); });
Z.onModel(m => { model = m || model; renderJob(); if (!$('#modal').hidden) renderSettingsModel(); });
Z.onResults(() => applyResults());
// junta à nota o resumo e a transcrição que ficaram prontos
async function applyResults() {
  const res = await Z.takeResults();
  for (const r of res || []) await appendTo(r.id, r.html, r.title);
  if (res && res.length) renderJob();
}
async function appendTo(id, html, newTitle) {
  const clean = sanitize(html);
  if (cur && cur.id === id) {
    const box = document.createElement('div'); box.innerHTML = clean;
    // tira parágrafos vazios do fim antes de juntar
    while (doc.lastElementChild && doc.lastElementChild.tagName === 'P' && !doc.lastElementChild.textContent.trim() && doc.children.length > 1) doc.lastElementChild.remove();
    if (doc.children.length === 1 && !doc.textContent.trim()) doc.innerHTML = '';
    doc.append(...box.childNodes);
    if (newTitle && /^Reunião — /.test(titleEl.value)) titleEl.value = `${newTitle} — ${titleEl.value.replace(/^Reunião — /, '').replace(/,.*$/, '')}`;
    fitTitle();
    dirty = true; await save();
    return;
  }
  const n = await Z.read(id); if (!n) return;
  const box = document.createElement('div'); box.innerHTML = sanitize(n.html) + clean;
  const title = newTitle && /^Reunião — /.test(n.title) ? `${newTitle} — ${n.title.replace(/^Reunião — /, '').replace(/,.*$/, '')}` : n.title;
  await Z.save(id, { html: box.innerHTML, title }, toBlocks(box));
  load();
}

/* ================================================================== */
/* Definições                                                           */
/* ================================================================== */
// quadrado com a data de criação (calendário de secretária), à esquerda de cada nota — opção nas definições
let dateTile = false;
try { dateTile = localStorage.getItem('notas.dateTile') === '1'; } catch (e) { /* ok */ }
const DT_WD = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'], DT_MO = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
function tileHTML(t) {
  const d = new Date(t || Date.now());
  const full = d.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return `<span class="dtile" data-dtile title="Criada a ${esc(full)} — clica para mudar a data"><span class="wd">${DT_WD[d.getDay()]}</span><b>${d.getDate()}</b><span class="my">${DT_MO[d.getMonth()]} ${String(d.getFullYear() % 100).padStart(2, '0')}</span></span>`;
}
async function openSettings(msg) {
  const w = await Z.where(), hasKey = await Z.hasKey();
  model = await Z.modelState();
  $('#sheet').innerHTML = `<div class="hd"><h2>Definições das Notas</h2><button class="icon" type="button" data-s="close">✕</button></div>
    ${msg ? `<p class="err">${esc(msg)}</p>` : ''}
    <section><span class="lbl">Pasta das notas</span>
      <div class="path">${esc(w.root)}</div>
      <p class="small">${w.drive ? `Está dentro do ${esc(w.drive)}: a app do ${esc(w.drive)} envia as notas para a cloud sozinha.` : 'Esta pasta não está numa cloud. Para ter cópia no Google Drive, escolhe uma pasta dentro do Google Drive.'}</p>
      <div class="row"><button class="btn small" type="button" data-s="choose">Escolher outra pasta…</button>${w.custom ? '<button class="btn small" type="button" data-s="reset">Usar a pasta automática</button>' : ''}<button class="btn small" type="button" data-s="reveal">Abrir no Finder</button></div>
      <label class="chk"><input type="checkbox" id="sWord" ${w.wordCopy ? 'checked' : ''}> Guardar também uma cópia em Word (.docx) ao lado de cada nota</label>
    </section>
    <section><span class="lbl">Lista das notas</span>
      <label class="chk"><input type="checkbox" id="sDateTile" ${dateTile ? 'checked' : ''}> Mostrar a data de criação num quadrado à esquerda de cada nota</label>
    </section>
    <section><span class="lbl">Transcrição das reuniões (Whisper, no Mac)</span><div id="sModel"></div></section>
    <section><span class="lbl">Resumos (Claude)</span>
      ${hasKey ? `<div class="row"><span class="okt">✓ Chave da API guardada no Porta-chaves do Mac</span><button class="btn small danger" type="button" data-s="delkey">Apagar a chave</button></div>`
        : `<p>As reuniões gravadas são resumidas pelo Claude (decisões, tarefas e próximos passos). É preciso uma chave da API da Anthropic, paga à parte da assinatura do Claude.</p>
           <form class="row" id="keyF"><input type="password" id="sKey" placeholder="sk-ant-…" autocomplete="off"><button class="btn small primary" type="submit">Guardar</button></form>
           <p class="small">Cria a chave em <a href="#" data-s="console">console.anthropic.com</a> › API Keys.</p><p class="err" id="keyErr"></p>`}
    </section>`;
  renderSettingsModel();
  $('#modal').hidden = false;
}
function renderSettingsModel() {
  const el = $('#sModel'); if (!el) return;
  const m = model;
  if (!m.bin) { el.innerHTML = '<p class="small">O programa de transcrição não está incluído nesta versão.</p>'; return; }
  if (m.state === 'ready') el.innerHTML = `<div class="row"><span class="okt">✓ Modelo pronto (large-v3-turbo, 1,6 GB). A transcrição é feita no Mac; o áudio não sai do computador.</span><button class="btn small" type="button" data-s="delmodel">Apagar o modelo</button></div>`;
  else if (m.state === 'downloading') el.innerHTML = `<div class="row"><span class="bar"><i style="width:${m.pct}%"></i></span><span class="small">${m.pct}% · ${(m.got / 1e9).toFixed(2)} de ${(m.total / 1e9).toFixed(1)} GB</span><button class="btn small" type="button" data-s="cancelmodel">Cancelar</button></div>`;
  else el.innerHTML = `<p>Para transcrever, o Zeus usa o Whisper no próprio Mac. Precisa de descarregar uma vez o modelo (1,6 GB).</p>${m.error ? `<p class="err">${esc(m.error)}</p>` : ''}<div class="row"><button class="btn small primary" type="button" data-s="getmodel">Descarregar o modelo</button></div>`;
}
$('#modal').addEventListener('click', async e => {
  if (e.target === $('#modal')) return closeSettings();
  const b = e.target.closest('[data-s]'); if (!b) return;
  const a = b.dataset.s;
  if (a === 'close') return closeSettings();
  if (a === 'choose') { const w = await Z.chooseRoot(); if (w) { await load(false); openSettings(); } }
  if (a === 'reset') { await Z.resetRoot(); await load(false); openSettings(); }
  if (a === 'reveal') Z.reveal(null);
  if (a === 'delkey') { await Z.setKey(''); openSettings(); }
  if (a === 'console') { e.preventDefault(); Z.openLink('https://console.anthropic.com/settings/keys'); }
  if (a === 'getmodel') { model = await Z.modelDownload(); renderSettingsModel(); }
  if (a === 'cancelmodel') { await Z.modelCancel(); }
  if (a === 'delmodel') { await Z.modelRemove(); model = await Z.modelState(); renderSettingsModel(); }
});
$('#modal').addEventListener('change', async e => {
  if (e.target.id === 'sWord') { await Z.setWordCopy(e.target.checked); load(); }
  if (e.target.id === 'sDateTile') { dateTile = e.target.checked; try { localStorage.setItem('notas.dateTile', dateTile ? '1' : ''); } catch (x) { /* ok */ } renderList(); }
});
$('#modal').addEventListener('submit', async e => {
  e.preventDefault();
  if (e.target.id !== 'keyF') return;
  const k = $('#sKey').value.trim(); if (!k) return;
  $('#keyErr').textContent = 'A verificar a chave…';
  const r = await Z.setKey(k);
  if (r && r.ok) openSettings(); else $('#keyErr').textContent = (r && r.error) || 'Não foi possível guardar a chave.';
});
function closeSettings() { $('#modal').hidden = true; }

/* ================================================================== */
/* Procurar, atalhos, tema, arranque                                    */
/* ================================================================== */
let searchT = null;
$('#q').addEventListener('input', e => {
  q = e.target.value.trim(); qIds = null;
  if (q && drivePath != null) closeDrive();   // na vista de pastas, os resultados aparecem na lista
  if (q) leaveDriveNote();
  renderList();
  clearTimeout(searchT);
  if (q) searchT = setTimeout(async () => { const ids = await Z.search(q); qIds = ids ? new Set(ids) : null; renderList(); }, 250);
});
$('#q').addEventListener('keydown', e => { if (e.key === 'Escape') { e.target.value = ''; q = ''; qIds = null; renderList(); e.target.blur(); } if (e.key === 'Enter') { const f = filtered()[0]; if (f) openNote(f.id); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!pop.hidden) closePop(); else if (!$('#modal').hidden) closeSettings(); else if (document.body.classList.contains('focus')) setFocusMode(false); }
  if (e.metaKey && e.key.toLowerCase() === 'n') { e.preventDefault(); newNote(); }
  if (e.metaKey && e.key.toLowerCase() === 's') { e.preventDefault(); dirty = true; save(); }
  if (e.metaKey && e.key.toLowerCase() === 'k' && !doc.contains(document.activeElement) && document.activeElement !== doc) { e.preventDefault(); $('#q').focus(); $('#q').select(); }
});
const setTheme = t => { document.documentElement.dataset.theme = t === 'light' ? 'light' : 'dark'; };
Z.onTheme(setTheme);
Z.onChanged(() => { clearTimeout(window.__lt); window.__lt = setTimeout(() => load(), 200); });

(async () => {
  setTheme(await Z.theme());
  tema = await Z.getTema() || 'zeus';
  try { if (localStorage.getItem('notas.focus')) setFocusMode(true); } catch (e) { /* ok */ }
  applyPaged();
  try { if (localStorage.getItem('notas.outline')) setOutline(true); } catch (e) { /* ok */ }
  jobs = await Z.jobs() || [];
  model = await Z.modelState() || model;
  await loadTrash();
  await load(false);
  if (!cur) showNote(null);
  applyResults();
})();

// menu das pastas: tamanho do texto (3 tamanhos) e largura (arrasta-se o separador); ficam lembrados
function sideSz() { let v = 0; try { v = +localStorage.getItem('notas.sidesz') || 0; } catch (e) { /* ok */ } return Math.max(0, Math.min(2, v)); }
function applySideSz() { const s = sideSz(), el = $('#side'); el.classList.toggle('sz1', s === 1); el.classList.toggle('sz2', s === 2); }
document.addEventListener('click', e => {
  const b = e.target.closest('[data-sidesz]'); if (!b) return;
  e.preventDefault(); e.stopPropagation();
  const s = Math.max(0, Math.min(2, sideSz() + +b.dataset.sidesz));
  try { localStorage.setItem('notas.sidesz', String(s)); } catch (err) { /* ok */ }
  applySideSz(); renderSide();
  // com letra maior, o menu alarga um pouco se ainda estiver na largura de origem
  if (window.setSideW && s > 0 && sideW() < 210 + s * 30) setSideW(210 + s * 30, true);
}, true);
applySideSz();
let sideW = () => 210, setSideW = null;
(() => {
  const stage = document.querySelector('.stage'), h = $('#sresize'); if (!stage || !h) return;
  const MIN = 170, DEF = 210, max = () => Math.max(MIN, Math.min(420, window.innerWidth - 300 - 380));
  let cur = DEF;
  const set = (w, save) => { w = Math.round(Math.max(MIN, Math.min(max(), w))); stage.style.setProperty('--sidew', w + 'px'); cur = w; if (save) { try { localStorage.setItem('notas.sidew', String(w)); } catch (e) { /* ok */ } } if (typeof fitTitle === 'function') requestAnimationFrame(fitTitle); return w; };
  try { cur = +localStorage.getItem('notas.sidew') || DEF; } catch (e) { /* ok */ }
  set(cur); sideW = () => cur; setSideW = set; window.setSideW = set;
  let drag = null;
  h.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); h.setPointerCapture(e.pointerId); drag = { x: e.clientX, w: cur }; h.classList.add('on'); document.body.classList.add('lresizing'); });
  h.addEventListener('pointermove', e => { if (drag) set(drag.w + e.clientX - drag.x); });
  const end = () => { if (!drag) return; drag = null; h.classList.remove('on'); document.body.classList.remove('lresizing'); set(cur, true); };
  h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end); h.addEventListener('lostpointercapture', end);
  h.addEventListener('dblclick', () => { set(DEF); try { localStorage.removeItem('notas.sidew'); } catch (e) { /* ok */ } });
  window.addEventListener('resize', () => set(cur));
})();

// largura da lista das notas: arrasta-se o separador; fica lembrada
(() => {
  const stage = document.querySelector('.stage'), h = $('#lresize'); if (!stage || !h) return;
  const MIN = 220, DEF = 300, max = () => Math.max(MIN, Math.min(680, window.innerWidth - sideW() - 380));
  const set = w => { w = Math.round(Math.max(MIN, Math.min(max(), w))); stage.style.setProperty('--listw', w + 'px'); if (typeof fitTitle === 'function') requestAnimationFrame(fitTitle); return w; };
  let cur = DEF; try { cur = +localStorage.getItem('notas.listw') || DEF; } catch (e) { /* ok */ }
  cur = set(cur);
  let drag = null;
  h.addEventListener('pointerdown', e => { if (e.button !== 0) return; e.preventDefault(); h.setPointerCapture(e.pointerId); drag = { x: e.clientX, w: cur }; h.classList.add('on'); document.body.classList.add('lresizing'); });
  h.addEventListener('pointermove', e => { if (drag) cur = set(drag.w + e.clientX - drag.x); });
  const end = () => { if (!drag) return; drag = null; h.classList.remove('on'); document.body.classList.remove('lresizing'); try { localStorage.setItem('notas.listw', String(cur)); } catch (e) { /* ok */ } };
  h.addEventListener('pointerup', end); h.addEventListener('pointercancel', end); h.addEventListener('lostpointercapture', end);
  h.addEventListener('dblclick', () => { cur = set(DEF); try { localStorage.removeItem('notas.listw'); } catch (e) { /* ok */ } });
  window.addEventListener('resize', () => { cur = set(cur); });
})();

// mudar a data de criação: clicar no quadrado da data abre um pequeno painel com o calendário (a hora mantém-se)
(() => {
  let pop = null;
  const close = () => { if (pop) { pop.remove(); pop = null; } };
  const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  document.addEventListener('click', async e => {
    const t = e.target.closest('[data-dtile]');
    if (!t) { if (pop && !e.target.closest('.dtpop')) close(); return; }
    e.preventDefault(); e.stopPropagation();
    const btn = t.closest('[data-id]'), id = btn && btn.dataset.id; if (!id) return;
    const n = (L.notes || []).find(x => x.id === id); if (!n) return;
    close();
    const old = new Date(Date.parse(n.created) || n.updated || Date.now());
    pop = document.createElement('div'); pop.className = 'dtpop';
    pop.innerHTML = `<div class="dtp-h">Data de criação</div>
      <input type="date" class="dtp-in" value="${ymd(old)}" max="2100-12-31">
      <div class="dtp-b"><button type="button" class="btn small" data-dtp="today">Hoje</button><span style="flex:1"></span><button type="button" class="btn small" data-dtp="cancel">Cancelar</button><button type="button" class="btn small primary" data-dtp="ok">Guardar</button></div>`;
    document.body.appendChild(pop);
    const r = t.getBoundingClientRect();
    pop.style.left = Math.min(window.innerWidth - pop.offsetWidth - 10, r.left) + 'px';
    pop.style.top = Math.min(window.innerHeight - pop.offsetHeight - 10, r.bottom + 6) + 'px';
    const inp = pop.querySelector('.dtp-in'); inp.focus();
    const save = async () => {
      const v = inp.value; if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { inp.focus(); return; }
      const [y, m, d] = v.split('-').map(Number), nd = new Date(old); nd.setFullYear(y, m - 1, d);
      close();
      if (ymd(nd) === ymd(old)) return;
      if (cur && cur.id === id) await flush();
      await Z.save(id, { created: nd.toISOString() });
      if (cur && cur.id === id) cur.created = nd.toISOString();
      flash('Data mudada para ' + nd.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' }));
      load();
    };
    pop.addEventListener('click', ev => {
      const b = ev.target.closest('[data-dtp]'); if (!b) return;
      if (b.dataset.dtp === 'today') inp.value = ymd(new Date());
      if (b.dataset.dtp === 'cancel') close();
      if (b.dataset.dtp === 'ok') save();
    });
    inp.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); save(); } if (ev.key === 'Escape') close(); });
  }, true);
  document.getElementById('list').addEventListener('scroll', close);
})();
/* ---------- templates: nota nova a partir de um modelo (ex.: Reunião de editores) ---------- */
let TPL = [];
async function loadTpl() { try { TPL = (await Z.templates()) || []; } catch (e) { TPL = []; } return TPL; }
const TPL_WD = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'], TPL_MO = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
function tplTitle(t, d = new Date()) {
  const p = n => String(n).padStart(2, '0');
  const data = `${TPL_WD[d.getDay()]}, ${d.getDate()} ${TPL_MO[d.getMonth()]}`;
  // a data e a hora já aparecem por baixo do título: os marcadores {data}, {hora} e {dd/mm/aa} dos modelos antigos saem do título
  const pat = (t.title || '').trim() || t.name;
  const out = pat.replace(/\{data\}|\{hora\}|\{dd\/mm\/aa\}/g, '').replace(/\s*[—–\-|·,]\s*([—–\-|·,]\s*)*$/, '').replace(/^\s*[—–\-|·,]\s*/, '').replace(/\s{2,}/g, ' ').trim();
  return out || t.name || 'Nova nota';
}
async function newFromTpl(id) {
  const t = TPL.find(x => x.id === id); if (!t) return;
  await flush();
  // a nota nova fica na pasta onde se está (na vista de pastas ou na lista); fora de uma pasta, fica sem pasta
  const inDrive = drivePath != null;
  const folder = inDrive ? drivePath : view.startsWith('f:') ? view.slice(2) : '';
  const nid = await Z.create(folder, tplTitle(t), t.html || '');
  if (view === 'trash') leaveTrash();
  if (view === 'fav' || view === 'recent' || view === 'trash') view = 'all';
  await load();
  if (inDrive) { drivePath = folder; await openDriveNote(nid); } else await openNote(nid);
  // cursor na primeira linha vazia do template, pronto a escrever
  setTimeout(() => { const li = doc.querySelector('li'); const el = li || doc.firstChild; if (!el) return; doc.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(true); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, 60);
}
async function openNewMenu(anchor) {
  await loadTpl();
  openPop(anchor, `<div class="temas tplmenu">
    <button type="button" data-tpl="blank"><i>＋</i>Nota em branco<small>⌘N</small></button>
    ${TPL.length ? '<div class="tplsep"></div>' + TPL.map(t => `<button type="button" data-tpl="${esc(t.id)}"><i>▤</i><span class="tpln">${esc(t.name)}${t.folder ? `<em>Pasta ${esc(t.folder)}</em>` : ''}</span></button>`).join('') : ''}
    <div class="tplsep"></div>
    ${cur ? '<button type="button" data-tpl="save"><i>⇪</i>Guardar esta nota como template</button>' : ''}
    <button type="button" data-tpl="manage"><i>⚙</i>Gerir templates…</button></div>`, 'tplpop');
  const r = anchor.getBoundingClientRect(); pop.style.left = Math.max(8, r.right - pop.offsetWidth) + 'px';
}
pop.addEventListener('click', e => {
  const b = e.target.closest('[data-tpl]'); if (!b) return; const k = b.dataset.tpl; closePop();
  if (k === 'blank') newNote(); else if (k === 'save') openTplSave(); else if (k === 'manage') openTplManage(); else newFromTpl(k);
});
function tplFolderSel(v, id) { return `<select id="${id}"><option value="">Sem pasta</option>${L.folders.map(f => `<option value="${esc(f.name)}"${f.name === v ? ' selected' : ''}>${esc(fNice(f.name))}</option>`).join('')}${v && !L.folders.some(f => f.name === v) ? `<option selected>${esc(v)}</option>` : ''}</select>`; }
async function openTplSave() {
  if (!cur) return; await flush(); await loadTpl();
  const base = (titleEl.value || '').replace(/^\d\d\/\d\d\/\d\d \d\d:\d\d\s*/, '').replace(/\s+—\s+\S+, \d+ \S+$/, '').trim() || 'Template novo';
  $('#sheet').innerHTML = `<div class="hd"><h2>Guardar como template</h2><button class="icon" type="button" data-s="close">✕</button></div>
    <section class="tplf"><label><span class="lbl">Nome do template</span><input id="tpName" value="${esc(base)}" maxlength="80"></label>
    <label><span class="lbl">Título das notas novas</span><input id="tpTitle" value="${esc(base)}" maxlength="160"><small>A data e a hora aparecem sempre por baixo do título.</small></label>
    <label><span class="lbl">Pasta</span>${tplFolderSel(cur.folder || '', 'tpFolder')}</label>
    <p>Fica com o conteúdo desta nota tal como está agora (secções, listas, tarefas). ${TPL.length ? 'Se já houver um template com o mesmo nome, é substituído.' : ''}</p>
    <div class="row"><button class="btn primary" type="button" data-tp="savego">Guardar template</button></div></section>`;
  $('#modal').hidden = false; setTimeout(() => { const i = $('#tpName'); i.focus(); i.select(); }, 30);
}
async function openTplManage(msg) {
  await loadTpl();
  $('#sheet').innerHTML = `<div class="hd"><h2>Templates</h2><button class="icon" type="button" data-s="close">✕</button></div>
    ${msg ? `<p class="okmsg">${esc(msg)}</p>` : ''}
    <p>Cada template cria uma nota nova já com as secções. Para mudar o conteúdo de um template: cria uma nota a partir dele, altera-a e usa “Substituir pelo conteúdo da nota aberta”.</p>
    ${TPL.length ? TPL.map(t => `<section class="tpli" data-tpid="${esc(t.id)}">
      <div class="tplrow"><label><span class="lbl">Nome</span><input data-tpk="name" value="${esc(t.name)}" maxlength="80"></label><label><span class="lbl">Pasta</span>${tplFolderSel(t.folder, 'tpf-' + esc(t.id)).replace('<select ', '<select data-tpk="folder" ')}</label></div>
      <label><span class="lbl">Título das notas novas</span><input data-tpk="title" value="${esc(tplTitle(t))}" maxlength="160"></label>
      <div class="tplprev">${t.html ? sanitize(t.html) : '<p><i>Template vazio</i></p>'}</div>
      <div class="row"><button class="btn small" type="button" data-tp="use">Criar nota</button>${cur ? '<button class="btn small" type="button" data-tp="replace">Substituir pelo conteúdo da nota aberta</button>' : ''}<span style="flex:1"></span><button class="btn small danger" type="button" data-tp="del">Apagar</button></div></section>`).join('') : '<p><b>Ainda não há templates.</b> Abre uma nota e, no menu de “+ Nova nota”, escolhe “Guardar esta nota como template”.</p>'}`;
  $('#modal').hidden = false;
}
async function tplPut(list, msg) { const r = await Z.setTemplates(list); if (r && r.ok === false) { toastN(r.error); return false; } TPL = r.list; if (msg) toastN(msg); return true; }
function nToast(m) { let t = $('#ntoast'); if (!t) { t = document.createElement('div'); t.id = 'ntoast'; t.className = 'ntoast'; document.body.appendChild(t); } t.textContent = m; t.classList.add('on'); clearTimeout(nToast.t); nToast.t = setTimeout(() => t.classList.remove('on'), 3200); }
function toastN(m) { const s = $('#saved'); if (s) { s.textContent = m; setTimeout(renderStatus, 2500); } }
$('#sheet').addEventListener('click', async e => {
  const b = e.target.closest('[data-tp]'); if (!b) return;
  const k = b.dataset.tp;
  if (k === 'savego') {
    const name = $('#tpName').value.trim(); if (!name) { $('#tpName').focus(); return; }
    await flush();
    const t = { id: '', name, title: $('#tpTitle').value.trim(), folder: $('#tpFolder').value, html: sanitize(doc.innerHTML) };
    const ex = TPL.find(x => x.name.toLowerCase() === name.toLowerCase());
    const list = ex ? TPL.map(x => (x === ex ? Object.assign({}, t, { id: ex.id }) : x)) : TPL.concat(t);
    if (await tplPut(list)) openTplManage(ex ? `Template “${name}” substituído.` : `Template “${name}” criado.`);
    return;
  }
  const sec = b.closest('[data-tpid]'); if (!sec) return; const id = sec.dataset.tpid;
  if (k === 'use') { closeSettings(); newFromTpl(id); return; }
  if (k === 'replace') { await flush(); const html = sanitize(doc.innerHTML); if (await tplPut(TPL.map(x => (x.id === id ? Object.assign({}, x, { html }) : x)))) openTplManage('Conteúdo do template atualizado.'); return; }
  if (k === 'del') { if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Apagar mesmo?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Apagar'; } }, 4000); return; } if (await tplPut(TPL.filter(x => x.id !== id))) openTplManage('Template apagado.'); }
});
$('#sheet').addEventListener('change', async e => {
  const f = e.target.closest('[data-tpk]'); if (!f) return; const id = f.closest('[data-tpid]').dataset.tpid;
  await tplPut(TPL.map(x => (x.id === id ? Object.assign({}, x, { [f.dataset.tpk]: f.value.trim() || (f.dataset.tpk === 'name' ? x.name : '') }) : x)));
});
$('#sheet').addEventListener('keydown', e => { if (e.key === 'Enter' && (e.target.id === 'tpName' || e.target.id === 'tpTitle')) { e.preventDefault(); $('#sheet [data-tp="savego"]').click(); } });

/* ================================================================== */
/* Várias notas ao mesmo tempo: ⌘/Ctrl+clique (ou o círculo) escolhe; Shift+clique escolhe um intervalo; depois Apagar ou Mover */
/* ================================================================== */
const msel = new Set(); let mselLast = null, mselSure = false;
const selItems = () => [...document.querySelectorAll('#list [data-id], #drive [data-dnote]')].filter(el => el.offsetParent);
const selId = el => el.dataset.id || el.dataset.dnote;
function paintSel() {
  document.body.classList.toggle('msel-on', msel.size > 0);
  for (const el of selItems()) {
    if (!el.querySelector(':scope > .selck')) { const c = document.createElement('span'); c.className = 'selck'; c.dataset.selck = ''; c.title = 'Escolher esta nota (para apagar ou mover várias)'; el.appendChild(c); }
    el.classList.toggle('msel', msel.has(selId(el)));
  }
  let bar = $('#mselBar');
  if (!msel.size) { if (bar) bar.hidden = true; mselSure = false; return; }
  if (!bar) { bar = document.createElement('div'); bar.id = 'mselBar'; bar.className = 'mselbar'; document.body.appendChild(bar); }
  bar.hidden = false;
  bar.innerHTML = `<b>${msel.size} nota${msel.size === 1 ? '' : 's'}</b><select id="mselMove" title="Mover para outra pasta"><option value="">Mover para…</option><option value="\u0000">Sem pasta</option>${L.folders.map(f => `<option value="${esc(f.name)}">${esc(fNice(f.name))}</option>`).join('')}</select><button type="button" class="btn small ${mselSure ? 'danger' : ''}" data-mseldel>${mselSure ? `Apagar ${msel.size}?` : 'Apagar'}</button><button type="button" class="btn small" data-mselall>Escolher todas</button><button type="button" class="ico" data-mselx title="Cancelar (Esc)">✕</button>`;
}
function selToggle(el, range) {
  const id = selId(el);
  if (range && mselLast) { const list = selItems().map(selId); const a = list.indexOf(mselLast), b = list.indexOf(id); if (a > -1 && b > -1) { for (let i = Math.min(a, b); i <= Math.max(a, b); i++) msel.add(list[i]); } }
  else if (msel.has(id)) msel.delete(id); else msel.add(id);
  mselLast = id; mselSure = false; paintSel();
}
function selClear() { msel.clear(); mselLast = null; mselSure = false; paintSel(); }
document.addEventListener('click', e => {
  const el = e.target.closest('#list [data-id], #drive [data-dnote]'); if (!el) return;
  const ck = e.target.closest('[data-selck]'), mod = e.metaKey || e.ctrlKey || e.shiftKey;
  if (!ck && !mod && !msel.size) return;   // clique normal: abre a nota
  e.preventDefault(); e.stopPropagation(); selToggle(el, e.shiftKey);   // com notas escolhidas, cada clique escolhe ou tira
}, true);
document.addEventListener('dblclick', e => { if (msel.size && e.target.closest('#drive [data-dnote]')) { e.preventDefault(); e.stopPropagation(); } }, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && msel.size) { e.preventDefault(); selClear(); } });
document.addEventListener('click', async e => {
  if (!e.target.closest('#mselBar')) return;
  if (e.target.closest('[data-mselx]')) return selClear();
  if (e.target.closest('[data-mselall]')) { selItems().forEach(el => msel.add(selId(el))); mselSure = false; return paintSel(); }
  if (e.target.closest('[data-mseldel]')) {
    if (!mselSure) { mselSure = true; paintSel(); setTimeout(() => { if (mselSure) { mselSure = false; paintSel(); } }, 4000); return; }
    const ids = [...msel]; selClear();
    if (cur && ids.includes(cur.id)) { await flush(); cur = null; dirty = false; }
    for (const id of ids) { try { await Z.remove(id); } catch (err) { /* ok */ } }
    await loadTrash(); await load(); if (drivePath != null) renderDrive();
    nToast(`${ids.length} nota${ids.length === 1 ? '' : 's'} no Lixo (ficam lá 30 dias).`);
  }
});
document.addEventListener('change', async e => {
  if (e.target.id !== 'mselMove' || !e.target.value) return;
  const to = e.target.value === '\u0000' ? '' : e.target.value; const ids = [...msel]; selClear();
  if (cur && ids.includes(cur.id)) await flush();
  for (const id of ids) { try { await Z.save(id, { folder: to }); } catch (err) { /* ok */ } }
  await load(); if (drivePath != null) renderDrive();
  nToast(`${ids.length} nota${ids.length === 1 ? '' : 's'} movida${ids.length === 1 ? '' : 's'} para «${to ? fNice(to) : 'Sem pasta'}».`);
});
{ const mo = new MutationObserver(() => { if (selItems().some(el => !el.querySelector(':scope > .selck'))) paintSel(); }); mo.observe($('#list'), { childList: true, subtree: true }); mo.observe($('#drive'), { childList: true, subtree: true }); }

/* ---------- reordenar itens de listas (tarefas, pontos, números): pega «⠿» à esquerda ou ⌥⇧↑/↓ ---------- */
(() => {
  const grip = document.createElement('div');
  grip.className = 'ligrip'; grip.hidden = true; grip.title = 'Arrasta para mudar a ordem (ou ⌥⇧↑ / ⌥⇧↓)';
  grip.innerHTML = '<svg width="10" height="14" viewBox="0 0 10 14" fill="currentColor" aria-hidden="true"><circle cx="2.5" cy="2.5" r="1.3"/><circle cx="7.5" cy="2.5" r="1.3"/><circle cx="2.5" cy="7" r="1.3"/><circle cx="7.5" cy="7" r="1.3"/><circle cx="2.5" cy="11.5" r="1.3"/><circle cx="7.5" cy="11.5" r="1.3"/></svg>';
  document.body.appendChild(grip);
  let hov = null, drag = null;
  const itemOf = n => { const li = n && n.nodeType === 1 ? n.closest('li') : n && n.parentElement && n.parentElement.closest('li'); return li && doc.contains(li) && /^(UL|OL)$/.test(li.parentElement.tagName) ? li : null; };
  const place = li => {
    const r = li.getBoundingClientRect(), cs = getComputedStyle(li);
    const lh = parseFloat(cs.lineHeight) || 24;
    const todo = li.parentElement.classList.contains('todo');
    grip.style.left = (r.left - (todo ? 20 : 34)) + 'px';
    grip.style.top = (r.top + Math.max(0, (lh - 20) / 2)) + 'px';
    grip.hidden = false;
  };
  // esconde-se com um pequeno atraso, para dar tempo de levar o rato do texto até à pega
  let hideT = null;
  const hideSoon = () => { clearTimeout(hideT); hideT = setTimeout(() => { if (!drag && !grip.matches(':hover')) { hov = null; grip.hidden = true; } }, 350); };
  doc.addEventListener('mousemove', e => {
    if (drag) return;
    const li = itemOf(e.target);
    if (li) { clearTimeout(hideT); hov = li; place(li); } else hideSoon();
  });
  doc.addEventListener('mouseleave', () => { if (!drag) hideSoon(); });
  grip.addEventListener('mouseenter', () => clearTimeout(hideT));
  grip.addEventListener('mouseleave', () => { if (!drag) hideSoon(); });
  document.addEventListener('scroll', () => { if (hov && hov.isConnected) place(hov); else if (!drag) grip.hidden = true; }, true);
  // as outras linhas deslizam para o lugar novo
  const flip = (list, fn) => {
    const items = [...list.children], before = new Map(items.map(x => [x, x.getBoundingClientRect().top]));
    fn();
    items.forEach(x => { if (x === (drag && drag.li)) return; x.getAnimations().forEach(a => a.cancel()); const dy = before.get(x) - x.getBoundingClientRect().top; if (Math.abs(dy) > .5) x.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 170, easing: 'cubic-bezier(.2,.9,.25,1)' }); });
  };
  grip.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !hov) return;
    e.preventDefault();
    drag = { li: hov, list: hov.parentElement, moved: false };
    grip.setPointerCapture(e.pointerId);
    drag.li.classList.add('li-drag'); document.body.classList.add('li-dragging');
  });
  grip.addEventListener('pointermove', e => {
    if (!drag) return;
    const sibs = [...drag.list.children].filter(x => x !== drag.li && x.tagName === 'LI');
    let ref = null;
    // posição final de cada linha (sem a animação a meio), para a ordem não saltitar
    const lay = el => { let t = 0; for (let x = el; x; x = x.offsetParent) t += x.offsetTop; return t; };
    const lt = drag.list.getBoundingClientRect().top, l0 = lay(drag.list);
    for (const s of sibs) { const top = lt + lay(s) - l0; if (e.clientY < top + s.offsetHeight / 2) { ref = s; break; } }
    const now = drag.li.nextElementSibling === ref || (!ref && !drag.li.nextElementSibling);
    if (!now) { flip(drag.list, () => drag.list.insertBefore(drag.li, ref)); drag.moved = true; }
    place(drag.li);
  });
  const end = () => {
    if (!drag) return;
    drag.li.classList.remove('li-drag'); if (!drag.li.getAttribute('class')) drag.li.removeAttribute('class');
    document.body.classList.remove('li-dragging');
    const moved = drag.moved; drag = null;
    if (moved) touch();
  };
  grip.addEventListener('pointerup', end); grip.addEventListener('pointercancel', end);
  // teclado: ⌥⇧↑ / ⌥⇧↓ sobe ou desce o item onde está o cursor
  doc.addEventListener('keydown', e => {
    if (!e.altKey || !e.shiftKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    const li = itemOf(getSelection().anchorNode); if (!li) return;
    e.preventDefault();
    const s = getSelection(), r0 = s.rangeCount ? s.getRangeAt(0) : null;
    const r = r0 ? { a: r0.startContainer, ao: r0.startOffset, b: r0.endContainer, bo: r0.endOffset } : null;
    const other = e.key === 'ArrowUp' ? li.previousElementSibling : li.nextElementSibling;
    if (!other || other.tagName !== 'LI') return;
    flip(li.parentElement, () => { if (e.key === 'ArrowUp') li.parentElement.insertBefore(li, other); else li.parentElement.insertBefore(other, li); });
    if (r) { try { const x = document.createRange(); x.setStart(r.a, r.ao); x.setEnd(r.b, r.bo); s.removeAllRanges(); s.addRange(x); } catch (err) { /* ok */ } }
    touch();
  });
})();

// escrever «---» (ou «***») num parágrafo e carregar Enter cria uma linha separadora
doc.addEventListener('keydown', e => {
  if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
  const p = closestIn(getSelection().anchorNode, 'p');
  if (!p || p.parentElement !== doc || !/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(p.textContent)) return;
  e.preventDefault();
  p.textContent = ''; p.appendChild(document.createElement('br')); caretIn(p, false);
  insertRule();
}, true);
