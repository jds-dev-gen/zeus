'use strict';
/*
 * Zeus para Android 0.9.0 — as Notas como no Zeus do Mac 0.36.24–0.36.41:
 *   · subpastas («Pasta/Subpasta», um nível) e a vista «Pastas» (mosaico, como no Google Drive)
 *   · cores das pastas (fcols no notas.json: vão e vêm do Mac e do Apolo); as subpastas herdam a cor da pasta-mãe
 *   · Recentes (mexidas nos últimos 7 dias); lista arrumada por mês, com os meses antigos fechados
 *   · a data e a hora por baixo do título (as notas novas chamam-se só «Nova nota»)
 *   · endereços passam a link (ao colar e ao escrever); tocar num link mostra «Abrir»
 *   · contagem de palavras e caracteres (com e sem espaços) do texto todo ou da seleção
 * Carregado antes de app.js: só funções e constantes (usam S, notesDoc, render… de app.js quando são chamadas).
 */
const F_COLS = ['#E5534B', '#F0883E', '#D4A72C', '#57AB5A', '#39C5CF', '#539BF5', '#986EE2', '#E275AD', '#8B949E'];
const MES_LONG = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const fName = f => String(f || '').split('/').pop();
const fNice = f => String(f || '').split('/').join(' › ');
const fParent = f => (String(f || '').includes('/') ? f.slice(0, f.indexOf('/')) : '');
const fColor = f => { const c = (notesDoc.fcols || {}); return c[f] || (f && f.includes('/') ? c[fParent(f)] : '') || ''; };
const fTop = () => (notesDoc.folders || []).filter(f => !f.includes('/'));
const fSubs = p => (notesDoc.folders || []).filter(f => f.startsWith(p + '/'));
// as pastas pela ordem do Mac: cada pasta seguida das suas subpastas
function fOrdered() {
  const all = [...new Set([...(notesDoc.folders || []), ...notesDoc.notes.map(n => n.folder).filter(Boolean)])];
  const tops = [...new Set(all.map(f => f.split('/')[0]))].sort((a, b) => a.localeCompare(b, 'pt'));
  return tops.flatMap(t => [t, ...all.filter(f => f.startsWith(t + '/')).sort((a, b) => a.localeCompare(b, 'pt'))]);
}
function fAdd(name) {
  if (!name || (notesDoc.folders || []).includes(name)) return;
  const p = fParent(name);
  if (p && !notesDoc.folders.includes(p)) notesDoc.folders.push(p);
  notesDoc.folders.push(name); notesDoc.foldersAt = Date.now(); saveNotes();
}
const cleanFolderName = s => String(s || '').trim().replace(/[\/\\:*?"<>|]/g, ' ').replace(/\s+/g, ' ').slice(0, 80);
function fSetColor(f, c) {
  const o = Object.assign({}, notesDoc.fcols || {});
  if (c) o[f] = c; else delete o[f];
  notesDoc.fcols = o; notesDoc.fcolsAt = Date.now(); saveNotes();
}
const notesRecent = () => notesDoc.notes.filter(n => Date.now() - (n.updated || 0) < 7 * 864e5);
// a data e a hora da criação, por baixo do título (como no Mac)
function noteStamp(iso) {
  const d = new Date(iso); if (isNaN(d)) return '';
  const dia = d.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return dia.charAt(0).toUpperCase() + dia.slice(1) + ' · ' + d.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
}
// os marcadores {data}, {hora} e {dd/mm/aa} dos modelos antigos saem do título (a data já aparece por baixo)
function tplTitleClean(t) {
  const pat = String(t.title || '').trim() || t.name || '';
  const out = pat.replace(/\{data\}|\{hora\}|\{dd\/mm\/aa\}/g, '').replace(/\s*[—–\-|·,]\s*([—–\-|·,]\s*)*$/, '').replace(/^\s*[—–\-|·,]\s*/, '').replace(/\s{2,}/g, ' ').trim();
  return out || t.name || 'Nova nota';
}

/* ---------- lista de notas ---------- */
const fTag = f => `<small class="ftag" ${fColor(f) ? `style="--fc:${fColor(f)}"` : ''}><i></i>${esc(fNice(f))}</small>`;
function noteItem(x, view, openId) {
  const tag = !x.folder ? '' : !view.startsWith('f:') ? fTag(x.folder) : x.folder !== view.slice(2) ? fTag(x.folder) : '';
  return `<button class="nt-i dt ${openId === x.id ? 'on' : ''}" data-act="nopen" data-id="${esc(x.id)}" data-note="${esc(x.id)}">${dateTile(x.created)}<span class="nb"><b><span>${esc(x.title)}</span>${x.fav ? '★' : ''}</b>${tag}<p>${esc(textOf(x.html).slice(0, 140))}</p></span></button>`;
}
// arrumadas por mês (data de criação); os meses com mais de um mês começam fechados
function notesByMonth(list, view, openId, searching) {
  const mk = n => { const d = new Date(Date.parse(n.created) || n.updated); return d.getFullYear() * 12 + d.getMonth(); };
  const groups = [];
  for (const n of list) { const k = mk(n); let g = groups[groups.length - 1]; if (!g || g.k !== k) groups.push(g = { k, ns: [] }); g.ns.push(n); }
  if (searching || groups.length < 2) return list.map(x => noteItem(x, view, openId)).join('');
  const now = new Date(), curM = now.getFullYear() * 12 + now.getMonth(), mo = S.nMonths || {};
  return groups.map(g => {
    const key = view + '|' + g.k;
    const open = key in mo ? mo[key] : (curM - g.k <= 1 || g.ns.some(n => n.id === openId));
    return `<button class="nt-mh ${open ? 'open' : ''}" data-act="nmonth" data-k="${esc(key)}" data-o="${open ? 1 : 0}"><i>${open ? '▾' : '▸'}</i>${MES_LONG[g.k % 12]} ${Math.floor(g.k / 12)}<span>${g.ns.length}</span></button>` + (open ? g.ns.map(x => noteItem(x, view, openId)).join('') : '');
  }).join('');
}
// mosaico de pastas (vista «Pastas», e as subpastas no topo de uma pasta)
function folderTiles(fs) {
  if (!fs.length) return '';
  const cnt = f => notesDoc.notes.filter(n => n.folder === f || n.folder.startsWith(f + '/')).length;
  return `<div class="ftiles">${fs.map(f => `<button class="ftile" data-act="nfolder" data-f="f:${esc(f)}" ${fColor(f) ? `style="--fc:${fColor(f)}"` : ''}><span class="fic"><svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h4.2l2 2.2h6.8A2.5 2.5 0 0 1 21 8.7v8.8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/></svg></span><b>${esc(fName(f))}</b><small>${cnt(f)}${fSubs(f).length ? ` · ${fSubs(f).length} subpasta${fSubs(f).length > 1 ? 's' : ''}` : ''}</small></button>`).join('')}</div>`;
}
function notesListHTML(view, q, openId) {
  const all = notesDoc.notes;
  const match = n => !q || (n.title + ' ' + textOf(n.html)).toLowerCase().includes(q);
  if (view === 'drive' && !q) {
    const loose = all.filter(n => !n.folder);
    return folderTiles(fTop()) + (loose.length ? `<div class="nt-sec">Sem pasta</div>` + notesByMonth(loose, 'drive', openId, false) : '');
  }
  let list;
  // a pesquisa procura em todas as notas e mostra a pasta de cada uma (como no Mac desde a 0.36.47)
  if (q) { const hits = all.filter(match); return hits.length ? hits.map(x => noteItem(x, 'all', openId)).join('') : `<p class="empty" style="padding:12px">Nada encontrado para “${esc(q)}”.</p>`; }
  if (view === 'fav') list = all.filter(n => n.fav);
  else if (view === 'recent') list = notesRecent().sort((a, b) => b.updated - a.updated);
  else if (view.startsWith('f:')) list = all.filter(n => n.folder === view.slice(2));   // uma pasta mostra só as suas notas (como no Mac)
  else list = all;
  list = list.filter(match);
  let head = '';
  if (view.startsWith('f:')) {
    const f = view.slice(2), p = fParent(f);
    head = `<div class="nt-fhead" ${fColor(f) ? `style="--fc:${fColor(f)}"` : ''}><button class="nt-back" data-act="nfolder" data-f="${p ? 'f:' + esc(p) : 'drive'}">‹ ${p ? esc(p) : 'Pastas'}</button><b><i></i>${esc(fName(f))}</b><button class="more" data-act="nfolopts" data-f="${esc(f)}" aria-label="Opções da pasta">⋯</button></div>` + (q ? '' : folderTiles(fSubs(f)));
  }
  const empty = `<p class="empty" style="padding:12px">${q ? `Nada encontrado para “${esc(q)}”.` : Sync.st.connected ? 'Sem notas aqui.' : 'Sem notas. Liga a Drive nas Definições para trazer as notas do Mac.'}</p>`;
  return head + (list.length ? (view === 'recent' ? list.map(x => noteItem(x, view, openId)).join('') : notesByMonth(list, view, openId, !!q)) : (view.startsWith('f:') && fSubs(view.slice(2)).length && !q ? '' : empty));
}
function notesChips(view) {
  const all = notesDoc.notes;
  const chip = (id, name, k, col, sub) => `<button class="chip ${view === id ? 'on' : ''} ${sub ? 'sub' : ''}" data-act="nfolder" data-f="${esc(id)}">${col !== undefined ? `<i class="cdot" style="background:${col || 'var(--muted)'}"></i>` : ''}${esc(name)}${k != null ? ' · ' + k : ''}</button>`;
  return chip('drive', 'Pastas') + chip('all', 'Todas', all.length) + chip('fav', 'Favoritas', all.filter(x => x.fav).length) + chip('recent', 'Recentes', notesRecent().length)
    + fOrdered().map(f => chip('f:' + f, f.includes('/') ? '› ' + fName(f) : f, all.filter(y => y.folder === f).length, fColor(f), f.includes('/'))).join('')
    + '<button class="chip add" data-act="naddfolder">+ Pasta</button>';
}
// folha de uma pasta: cor, subpasta nova, nota nova aqui
function folderSheet() {
  const f = S.nFolderOpen; if (!f) return '';
  const own = (notesDoc.fcols || {})[f] || '';
  return `<div class="sheet" role="dialog" aria-label="Pasta"><h2><i class="cdot" style="background:${fColor(f) || 'var(--muted)'}"></i>${esc(fNice(f))}</h2>
    <div class="lbl">Cor${f.includes('/') && !own && fColor(f) ? ' (a da pasta-mãe)' : ''}</div>
    <div class="aswatch">${F_COLS.map(c => `<button class="${own === c ? 'on' : ''}" data-act="nfcol" data-c="${c}" style="background:${c}" aria-label="Cor"></button>`).join('')}<button class="none ${own ? '' : 'on'}" data-act="nfcol" data-c="" aria-label="Sem cor">✕</button></div>
    <div class="row-btns">${f.includes('/') ? '' : '<button class="btn ghost" data-act="nsubnew">+ Subpasta</button>'}<button class="btn ghost" data-act="nnewhere">+ Nota aqui</button><span class="grow"></span><button class="btn" data-act="sclose">Feito</button></div>
    <p class="hint">Mudar o nome ou apagar pastas faz-se nas Notas do Zeus do Mac.</p></div>`;
}

/* ---------- editor: data por baixo do título, contagem, links ---------- */
const nf = n => n.toLocaleString('pt-PT');
function countOf(t) {
  t = String(t || '').replace(/ /g, ' ').replace(/\n+$/, '');
  return { w: (t.match(/\S+/g) || []).length, c: [...t.replace(/\n/g, '')].length, cs: [...t.replace(/\s/g, '')].length };
}
function renderCount() {
  const el = $('#nCount'), b = $('#nBody'); if (!el || !b) return;
  const s = getSelection(), sel = s && s.rangeCount && !s.isCollapsed && b.contains(s.getRangeAt(0).commonAncestorContainer) ? s.toString() : '';
  if (sel.trim()) { const k = countOf(sel); el.classList.add('sel'); el.innerHTML = `<b>Seleção:</b> ${nf(k.w)} palavra${k.w === 1 ? '' : 's'} · ${nf(k.c)} caracteres <span>(${nf(k.cs)} sem espaços)</span>`; }
  else { const k = countOf(b.innerText); el.classList.remove('sel'); el.innerHTML = `${nf(k.w)} palavra${k.w === 1 ? '' : 's'} · ${nf(k.c)} caracteres <span>(${nf(k.cs)} sem espaços)</span>${k.w > 200 ? ' · ' + Math.max(1, Math.round(k.w / 220)) + ' min de leitura' : ''}`; }
}
let countT = null;
document.addEventListener('selectionchange', () => { if (!$('#nCount')) return; clearTimeout(countT); countT = setTimeout(renderCount, 120); });
document.addEventListener('input', e => { if (e.target.id === 'nBody') { clearTimeout(countT); countT = setTimeout(renderCount, 300); } });

const URL_RX = /\b(?:https?:\/\/|www\.)[^\s<>"']+[^\s<>"'.,;:!?)\]]/gi;
const fixUrl = u => (/^https?:/i.test(u) ? u : 'https://' + u);
function linkifyText(t) {
  return String(t).split(/\r?\n/).map(line => {
    let out = '', i = 0, m; URL_RX.lastIndex = 0;
    while ((m = URL_RX.exec(line))) { out += esc(line.slice(i, m.index)) + `<a href="${esc(fixUrl(m[0]))}">${esc(m[0])}</a>`; i = m.index + m[0].length; }
    return out + esc(line.slice(i));
  }).join('<br>');
}
// colar: endereços passam a link; HTML colado fica só com as marcas das Notas
document.addEventListener('paste', e => {
  if (!e.target.closest || !e.target.closest('#nBody')) return;
  const cd = e.clipboardData; if (!cd) return;
  const html = cd.getData('text/html'), txt = cd.getData('text/plain');
  e.preventDefault();
  if (html) document.execCommand('insertHTML', false, cleanHtml(html));
  else { URL_RX.lastIndex = 0; if (URL_RX.test(txt)) document.execCommand('insertHTML', false, linkifyText(txt)); else document.execCommand('insertText', false, txt); }
  editedSoon();
});
// ao escrever um endereço seguido de espaço ou Enter, passa a link (o teclado do Android nem sempre dá a tecla: vê-se pelo texto)
function autoLinkBeforeCaret(extra) {
  const s = getSelection(); if (!s || !s.isCollapsed) return;
  const n = s.anchorNode; if (!n || n.nodeType !== 3 || (n.parentElement && n.parentElement.closest('a'))) return;
  const off = s.anchorOffset - (extra || 0); if (off < 0) return;
  const before = n.data.slice(0, off), m = before.match(/(?:https?:\/\/|www\.)[^\s<>"']+$/i); if (!m) return;
  const u = m[0].replace(/[.,;:!?)\]]+$/, ''); if (u.length < 8) return;
  const start = off - m[0].length, r = document.createRange();
  r.setStart(n, start); r.setEnd(n, start + u.length);
  const a = document.createElement('a'); a.href = fixUrl(u); r.surroundContents(a);
  const after = document.createRange(); after.setStartAfter(a); if (extra) after.setStart(a.nextSibling || a, Math.min(extra, (a.nextSibling && a.nextSibling.length) || 0)); after.collapse(true); s.removeAllRanges(); s.addRange(after);
  editedSoon();
}
document.addEventListener('input', e => {
  if (e.target.id !== 'nBody') return;
  if (e.inputType === 'insertText' && /\s$/.test(e.data || '')) autoLinkBeforeCaret(1);
});
// tocar num link (ou endereço) mostra «Abrir»
const linkChip = document.createElement('div');
linkChip.className = 'linkchip'; linkChip.hidden = true; document.body.appendChild(linkChip);
document.addEventListener('click', e => {
  const b = e.target.closest('.linkchip [data-open]');
  if (b) { linkChip.hidden = true; flushEditor(); newTab(b.dataset.open, true); return; }
  const body = e.target.closest && e.target.closest('#nBody');
  if (!body) { if (!e.target.closest('.linkchip')) linkChip.hidden = true; return; }
  let url = null;
  const a = e.target.closest('a[href]');
  if (a) url = a.getAttribute('href');
  else if (document.caretRangeFromPoint) {
    const cp = document.caretRangeFromPoint(e.clientX, e.clientY), n = cp && cp.startContainer;
    if (n && n.nodeType === 3) { URL_RX.lastIndex = 0; let m; while ((m = URL_RX.exec(n.data))) if (cp.startOffset >= m.index && cp.startOffset <= m.index + m[0].length) { url = fixUrl(m[0]); break; } }
  }
  if (!url || !/^https?:/i.test(url)) { linkChip.hidden = true; return; }
  linkChip.innerHTML = `<span>${esc(url.replace(/^https?:\/\/(www\.)?/, '').slice(0, 48))}</span><button data-open="${esc(url)}">Abrir</button>`;
  linkChip.hidden = false;
  const r = linkChip.getBoundingClientRect();
  linkChip.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, e.clientX - r.width / 2)) + 'px';
  linkChip.style.top = Math.max(8, e.clientY - r.height - 14) + 'px';
});
document.addEventListener('scroll', () => { linkChip.hidden = true; }, true);

/* ---------- toques (antes dos de app.js) ---------- */
const N9_ACTS = new Set(['nmonth', 'nfolopts', 'nfcol', 'nsubnew', 'nnewhere']);
function notas9Click(e) {
  const b = e.target.closest('[data-act]'); if (!b || !N9_ACTS.has(b.dataset.act)) return false;
  switch (b.dataset.act) {
    case 'nmonth': S.nMonths = Object.assign({}, S.nMonths, { [b.dataset.k]: b.dataset.o !== '1' }); render(true); break;
    case 'nfolopts': flushEditor(); S.nFolderOpen = b.dataset.f; S.overlay = 'nfol'; render(); break;
    case 'nfcol': fSetColor(S.nFolderOpen, b.dataset.c); render(); break;
    case 'nsubnew': { const p = S.nFolderOpen, v = cleanFolderName(prompt(`Nome da subpasta nova em "${p}"`)); if (v) { fAdd(p + '/' + v); S.overlay = null; S.notesFolder = 'f:' + p + '/' + v; render(); } break; }
    case 'nnewhere': S.overlay = null; S.notesFolder = 'f:' + S.nFolderOpen; newNote(); break;
  }
  return true;
}
