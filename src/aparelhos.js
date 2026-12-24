'use strict';
/*
 * Vários computadores com o mesmo Zeus (desde a 0.38.0): o Mac e o(s) Windows, ligados à mesma Drive.
 *
 *  - mac-tabs.json — só o Mac escreve. Além do que o tablet já lia (separadores, contextos, cidade…), leva em "pc" o que
 *    um computador precisa para ficar igual: apps da barra, grupos, espaços com os links, contas da agenda, equipas,
 *    fontes do Radar e as definições de aspeto. O Windows lê e aplica quando muda (a não ser que se escolha "Próprios").
 *  - win-tabs.json — só os Windows escrevem: { v, pcs: { id: { name, at, tabs } } }, uma entrada por computador.
 *
 * Os separadores abertos não se espelham: aparecem como lista ("No Mac", "No <nome do computador>") nos Separadores.
 * Sessões, palavras-passe, histórico e chave da API nunca saem de cada computador.
 */
const crypto = require('crypto');

const KEEP = 30 * 24 * 3600 * 1000;   // um computador que não aparece há 30 dias sai da lista
const SETTINGS = ['tabMode', 'rightWide', 'rightBlocks', 'rightZoom', 'theme', 'skin', 'skinCor', 'notasTema', 'barColor', 'barCustom', 'search', 'city',
  'newtabMode', 'switcher', 'layout', 'teams', 'goalAlerts', 'bigGames', 'ctxThemes'];
const APP = ['id', 'name', 'url', 'mode', 'icon', 'isolated', 'preload', 'linksInTabs', 'group', 'internal', 'hidden'];
const pick = (o, keys) => Object.fromEntries(keys.filter(k => o && o[k] !== undefined).map(k => [k, o[k]]));
const s = (v, n) => String(v == null ? '' : v).slice(0, n);
const arr = v => (Array.isArray(v) ? v : []);
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const web = u => /^https?:\/\//i.test(String(u || ''));

/* ---------- Mac: o que os outros computadores precisam ---------- */
function exportPC(S, radarCols) {
  return {
    v: 1,
    apps: arr(S.apps).map(a => pick(a, APP)),
    removedApps: arr(S.removedApps),
    groups: arr(S.groups),
    ctxApps: arr(((S.ctxs || {}).obs || {}).apps),
    spaces: arr(S.spaces).map(sp => ({ id: sp.id, name: sp.name, kind: sp.kind, holder: !!sp.holder, links: arr(sp.links).slice(0, 60).map(l => ({ title: s(l.title, 80), url: l.url })).filter(l => web(l.url)) })),
    ctxDefs: arr(S.ctxDefs), ctxMeta: obj(S.ctxMeta), ctxOrder: arr(S.ctxOrder),
    ctxs: Object.fromEntries(Object.entries(obj(S.ctxs)).map(([k, c]) => [k, { pages: arr(c.pages).map(p => ({ title: s(p.title, 80), url: p.url })).filter(p => web(p.url)), feed: c.feed || null, skin: c.skin || null }])),
    // só as contas com a chave própria (as antigas, "Só eu", dependem dos cookies do Mac)
    feeds: arr(obj(S.settings).homeFeeds).filter(f => f && f.key).map(f => pick(f, ['id', 'appId', 'url', 'key', 'label', 'account', 'v'])),
    settings: pick(S.settings, SETTINGS),
    radar: arr(radarCols).map(c => ({ id: c.id, name: c.name, sources: arr(c.sources) }))
  };
}

/*
 * Windows: aplica o que veio do Mac ao estado S. O que foi juntado só no Windows fica; o que veio do Mac e lá desapareceu, sai.
 * Devolve { gone: [ids de apps a fechar], fav: [ids de apps sem ícone], radar } ou null se não há nada para aplicar.
 */
function applyPC(S, pc, known) {
  if (!pc || pc.v !== 1 || !Array.isArray(pc.apps) || !pc.apps.length) return null;
  const gone = [], fav = [];
  const have = new Map(arr(S.apps).map(a => [a.id, a]));
  const next = [];
  for (const raw of pc.apps) {
    const a = pick(raw, APP);
    if (!a.id || typeof a.id !== 'string') continue;
    if (a.internal ? !known.includes(a.internal) : a.url && !web(a.url)) continue;   // uma app do Zeus que esta versão ainda não tem
    const old = have.get(a.id);
    if (old && old.url !== a.url) gone.push(a.id);
    const n = Object.assign({}, old && old.url === a.url ? { favicon: old.favicon } : {}, a, { doMac: true });
    if (n.favicon === undefined) delete n.favicon;
    if (n.icon === 'site' && !n.favicon) fav.push(n.id);
    next.push(n); have.delete(a.id);
  }
  for (const a of have.values()) { if (a.doMac || a.internal || arr(pc.removedApps).includes(a.id)) gone.push(a.id); else next.push(a); }
  S.apps = next;
  S.removedApps = arr(pc.removedApps);
  const gids = new Set(arr(pc.groups).map(g => g.id));
  S.groups = [...arr(pc.groups).map(g => Object.assign({}, g, { doMac: true })), ...arr(S.groups).filter(g => !gids.has(g.id) && !g.doMac)];
  const groups = new Set(S.groups.map(g => g.id));
  S.apps.forEach(a => { if (a.group && !groups.has(a.group)) delete a.group; });

  // espaços: os do Mac, pela mesma ordem; os que só existem aqui (ou ainda têm separadores) ficam no fim
  const icons = new Map(); arr(S.spaces).forEach(sp => arr(sp.links).forEach(l => { if (l.favicon) icons.set(l.url, l.favicon); }));
  const oldSp = new Map(arr(S.spaces).map(x => [x.id, x])), sps = [];
  for (const sp of arr(pc.spaces)) {
    if (!sp || !sp.id) continue;
    const n = Object.assign({}, oldSp.get(sp.id), { id: s(sp.id, 60), name: s(sp.name, 60) || 'Espaço', kind: sp.kind, links: arr(sp.links).filter(l => web(l.url)).map(l => Object.assign({ title: l.title, url: l.url }, icons.has(l.url) ? { favicon: icons.get(l.url) } : {})), doMac: true });
    if (sp.holder) n.holder = true; else delete n.holder;
    sps.push(n); oldSp.delete(sp.id);
  }
  const used = new Set(arr(S.tabs).map(t => t.space));
  for (const sp of oldSp.values()) if (used.has(sp.id) || !(sp.doMac || ['obs', 'pod', 'pes'].includes(sp.id))) sps.push(sp);
  if (sps.length) S.spaces = sps;

  // contas da agenda
  const fids = new Set(arr(pc.feeds).map(f => f.id));
  const okFeed = f => f && f.id && f.key && /^https:\/\/script\.google\.com\//.test(f.url || '');
  const feeds = [...arr(pc.feeds).filter(okFeed).map(f => Object.assign(pick(f, ['id', 'appId', 'url', 'key', 'label', 'account', 'v']), { doMac: true })), ...arr(S.settings.homeFeeds).filter(f => !fids.has(f.id) && !f.doMac)];
  S.settings = Object.assign({}, S.settings, pick(obj(pc.settings), SETTINGS), { homeFeeds: feeds });

  // contextos
  S.ctxDefs = arr(pc.ctxDefs); S.ctxMeta = obj(pc.ctxMeta); S.ctxOrder = arr(pc.ctxOrder);
  const pfav = new Map(); Object.values(obj(S.ctxs)).forEach(c => arr(c.pages).forEach(p => { if (p.favicon) pfav.set(p.url, p.favicon); }));
  const apps = arr(pc.ctxApps).filter(id => S.apps.some(a => a.id === id));
  S.ctxs = Object.fromEntries(Object.entries(obj(pc.ctxs)).map(([k, c]) => [k, {
    apps: apps.slice(), pages: arr(c.pages).filter(p => web(p.url)).map(p => Object.assign({ title: p.title, url: p.url }, pfav.has(p.url) ? { favicon: pfav.get(p.url) } : {})), feed: c.feed || null, ...(c.skin ? { skin: c.skin } : {})
  }]));
  S.appsShared = true;
  return { gone, fav, radar: arr(pc.radar) };
}
const signature = pc => crypto.createHash('sha1').update(JSON.stringify(pc)).digest('hex');

/* ---------- separadores dos computadores com Windows ---------- */
function normPCs(d) {
  const out = {};
  for (const [id, p] of Object.entries(obj(obj(d).pcs))) if (p && typeof p === 'object') out[id] = { name: s(p.name, 40) || 'Windows', at: +p.at || 0, tabs: arr(p.tabs).filter(t => t && web(t.url)).slice(0, 80) };
  return out;
}
function mergePCs(a, b, now = Date.now()) {
  const x = normPCs(a), y = normPCs(b), out = {};
  for (const id of [...new Set([...Object.keys(x), ...Object.keys(y)])].sort()) {
    const p = !y[id] || (x[id] && x[id].at >= y[id].at) ? x[id] : y[id];
    if (now - p.at < KEEP) out[id] = p;
  }
  return { v: 1, pcs: out };
}

/* ---------- código para ligar outro computador (ID e segredo do cliente Google; nunca a sessão) ---------- */
const PREFIX = 'ZEUS-';
const pairCode = (id, secret) => PREFIX + Buffer.from(JSON.stringify([id, secret])).toString('base64url');
function readCode(code) {
  code = String(code || '').replace(/\s+/g, '');
  if (!code.startsWith(PREFIX)) return null;
  try { const [id, secret] = JSON.parse(Buffer.from(code.slice(PREFIX.length), 'base64url').toString()); return typeof id === 'string' && typeof secret === 'string' ? { id, secret } : null; } catch (e) { return null; }
}

module.exports = { exportPC, applyPC, signature, mergePCs, normPCs, pairCode, readCode };
