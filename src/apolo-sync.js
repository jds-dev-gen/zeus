/*
 * Zeus ⇄ Apolo — as tarefas do Zeus (app Tarefas / MacGyver) sincronizadas com o Diário do Apolo, nos dois sentidos.
 *
 * O Apolo guarda tudo no Supabase, na tabela apolo_docs (user_id, coll, id, data): o Diário é coll 'journal',
 * um documento por dia (id 'AAAA-MM-DD', data { date, tasks:[{ id, text, done, created, tags:[], from }], notes }),
 * e as etiquetas estão em coll 'ws', id 'meta' (data.tags = [{ id, name, color }]).
 *
 * Regras (decididas pelo João, 2 dez 2026):
 *  - nos dois sentidos: criar, concluir, mudar o título, a data ou o tema num lado passa para o outro;
 *  - uma tarefa do Zeus sem data vai para o dia de hoje no Apolo (e o Apolo passa-a de dia em dia até ser concluída);
 *  - os temas do Zeus são etiquetas do Apolo com o mesmo nome (criadas se não existirem).
 *
 * Cada tarefa ligada guarda em t.ap { id, s: estado do Zeus na última sincronização, a: estado do Apolo }.
 * Assim sabe-se de que lado mudou cada campo. As alterações ao Apolo aplicam-se sempre por cima da versão
 * mais recente do dia (lida mesmo antes de escrever), para não apagar o que se fez entretanto no telemóvel.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const SUPA = { url: 'https://lcwqykcsdwlegaknhzvl.supabase.co', key: 'sb_publishable_2UMD-Gb5-apuEJPmDmWpyw_Ms45Op-h' };   // valores públicos do Apolo (site/config.js)

const PRI = ['alta', 'media', 'baixa'];
const REP = ['dia', 'semana', 'mes', 'ano'];   // repetição: Zeus t.repeat ⇄ Apolo t.rep (mesmos valores)
class ApoloSync {
  /* opts: { dir, safeStorage, bridge: { tasks(), areas(), addArea(name), save(), changed(), removeLocal(id) }, onStatus(st) } */
  constructor(o) {
    this.o = o; this.file = path.join(o.dir, 'apolo-sync.bin');
    this.cfg = this.load();
    this.st = { on: !!this.cfg.refresh, email: this.cfg.email || '', last: this.cfg.last || 0, error: '', busy: false, count: 0 };
    this.tok = null; this.timer = null; this.soon = null; this.running = null;
  }
  /* ---------- credenciais (cifradas com o porta-chaves do Mac) ---------- */
  load() {
    try {
      const b = fs.readFileSync(this.file);
      const txt = b.subarray(0, 4).toString() === 'TXT:' ? b.subarray(4).toString() : this.o.safeStorage.decryptString(b);
      return JSON.parse(txt) || {};
    } catch (e) { return {}; }
  }
  store() {
    const txt = JSON.stringify(this.cfg), ss = this.o.safeStorage;
    const data = ss.isEncryptionAvailable() ? ss.encryptString(txt) : Buffer.concat([Buffer.from('TXT:'), Buffer.from(txt)]);
    try { fs.writeFileSync(this.file, data, { mode: 0o600 }); } catch (e) { /* ok */ }
  }
  status() { return Object.assign({}, this.st); }
  emit(patch) { Object.assign(this.st, patch || {}); try { this.o.onStatus && this.o.onStatus(this.status()); } catch (e) { /* ok */ } }

  /* ---------- Supabase ---------- */
  async auth(body, grant) {
    const r = await fetch(SUPA.url + '/auth/v1/token?grant_type=' + grant, { method: 'POST', headers: { apikey: SUPA.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const m = String(j.error_description || j.msg || j.message || j.error || r.status);
      throw new Error(/invalid login|invalid_grant|credentials/i.test(m) ? 'Email ou palavra-passe do Apolo errados.' : /refresh token/i.test(m) ? 'A sessão do Apolo expirou — volta a ligar.' : 'Apolo: ' + m);
    }
    this.cfg.refresh = j.refresh_token; this.cfg.user = j.user && j.user.id; this.store();
    this.tok = { access: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 - 60000 };
    return this.tok.access;
  }
  async token() {
    if (this.tok && Date.now() < this.tok.exp) return this.tok.access;
    if (!this.cfg.refresh) throw new Error('O Apolo não está ligado.');
    return this.auth({ refresh_token: this.cfg.refresh }, 'refresh_token');
  }
  async rest(method, q, body) {
    const tk = await this.token();
    const r = await fetch(SUPA.url + '/rest/v1/apolo_docs' + q, {
      method, headers: Object.assign({ apikey: SUPA.key, Authorization: 'Bearer ' + tk, 'Content-Type': 'application/json' }, method === 'POST' ? { Prefer: 'resolution=merge-duplicates,return=minimal' } : {}),
      body: body ? JSON.stringify(body) : undefined
    });
    if (r.status === 401) { this.tok = null; throw new Error('Apolo: sessão recusada.'); }
    if (!r.ok) throw new Error('Apolo: ' + r.status + ' ' + (await r.text().catch(() => '')).slice(0, 160));
    return method === 'GET' ? r.json() : null;
  }
  getDoc(coll, id) { return this.rest('GET', '?select=data&coll=eq.' + coll + '&id=eq.' + encodeURIComponent(id)).then(r => (r[0] ? r[0].data : null)); }
  putDoc(coll, id, data) { return this.rest('POST', '?on_conflict=user_id,coll,id', { coll, id, data, updated_at: new Date().toISOString() }); }

  /* ---------- ligar / desligar ---------- */
  async connect(email, password) {
    email = String(email || '').trim();
    if (!email || !password) return { ok: false, error: 'Escreve o email e a palavra-passe do Apolo.' };
    try {
      await this.auth({ email, password }, 'password');
      this.cfg.email = email; this.cfg.since = Date.now(); this.store();
      this.emit({ on: true, email, error: '' });
      this.start(); this.kick(500);
      return { ok: true };
    } catch (e) { return { ok: false, error: netMsg(e) }; }
  }
  disconnect() {
    // fica a memória de que a 1.ª sincronização desta conta já foi feita (voltar a ligar não volta a limpar o Apolo)
    this.cfg = { firstDone: this.cfg.firstDone || [] }; this.tok = null; this.store(); clearInterval(this.timer); this.timer = null;
    // as ligações ficam nas tarefas (se voltar a ligar à mesma conta, não se duplica nada)
    this.emit({ on: false, email: '', error: '', last: 0 });
    return { ok: true };
  }
  start() {
    if (!this.cfg.refresh || this.timer) return;
    this.timer = setInterval(() => this.run(), 2 * 60 * 1000);
    this.kick(3000);
  }
  kick(ms) { if (!this.cfg.refresh) return; clearTimeout(this.soon); this.soon = setTimeout(() => this.run(), ms == null ? 4000 : ms); }
  async run() {
    if (!this.cfg.refresh) return;
    if (this.running) { this.again = true; return this.running; }
    this.emit({ busy: true });
    this.running = this.sync().then(n => { this.cfg.last = Date.now(); this.store(); this.emit({ busy: false, error: '', last: this.cfg.last, count: n }); },
      e => { this.emit({ busy: false, error: netMsg(e) }); })
      .finally(() => { this.running = null; if (this.again) { this.again = false; this.kick(1000); } });
    return this.running;
  }

  /* ---------- a sincronização ---------- */
  async sync() {
    const n = await this.syncTasks();
    const m = await this.syncNotes().catch(e => { this.notesErr = e; return 0; });
    if (this.notesErr) { const e = this.notesErr; this.notesErr = null; throw e; }
    return n + m;
  }
  /* Notas: o mesmo documento das Notas do tablet (notas-core.js) em coll 'zeus', id 'notas' — no Apolo,
     a secção «Notas» lê e escreve aí. Junta-se nota a nota (ganha a mais recente; apagadas vão para o Lixo do Zeus). */
  async syncNotes() {
    const N = this.o.notes; if (!N) return 0;
    const local = await N.get(); if (!local) return 0;
    const lh = JSON.stringify(local);
    const head = await this.rest('GET', '?select=updated_at&coll=eq.zeus&id=eq.notas');
    const rAt = head[0] ? head[0].updated_at : '';
    if (lh === this.notesLocal && rAt === this.notesRemoteAt) return 0;   // nada mudou dos dois lados
    const remote = rAt ? await this.getDoc('zeus', 'notas') : null;
    const merged = N.merge(local, remote || {});
    const mh = JSON.stringify(merged);
    let n = 0;
    if (!remote || mh !== JSON.stringify(N.merge(remote, {}))) { await this.putDoc('zeus', 'notas', merged); n++; }
    if (mh !== JSON.stringify(N.merge(local, {}))) { await N.apply(merged); n++; }
    const now = await this.rest('GET', '?select=updated_at&coll=eq.zeus&id=eq.notas');
    this.notesRemoteAt = now[0] ? now[0].updated_at : '';
    this.notesLocal = JSON.stringify(await N.get() || merged);
    return n;
  }
  async syncTasks() {
    const B = this.o.bridge;
    const rows = await this.rest('GET', '?select=id,data&coll=eq.journal');
    const meta = (await this.getDoc('ws', 'meta')) || {};
    const tags = Array.isArray(meta.tags) ? meta.tags.slice() : [];
    const today = ymd(), roll = rollTarget(today);
    const fold = s => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();

    // índice do Apolo: tarefa → dia (se estiver repetida, conta a concluída ou a do dia mais recente, como no Apolo)
    const A = new Map();
    for (const r of rows) {
      const d = r.data || {}; if (!/^\d{4}-\d{2}-\d{2}$/.test(r.id)) continue;
      for (const t of Array.isArray(d.tasks) ? d.tasks : []) {
        if (!t || !t.id) continue;
        const was = A.get(t.id);
        if (!was || (t.done && !was.t.done) || (!was.t.done && r.id > was.day)) A.set(t.id, { day: r.id, t });
      }
    }
    const ops = new Map();   // dia → [ { op:'add', task } | { op:'del', id } | { op:'patch', id, p } ]
    const op = (day, o) => { if (!ops.has(day)) ops.set(day, []); ops.get(day).push(o); };
    const newTags = [];
    const tagName = id => (tags.find(t => t.id === id) || {}).name || '';
    const tagFor = name => {
      if (!name) return null;
      let t = tags.find(x => fold(x.name) === fold(name));
      if (!t) { t = { id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name, color: ['areia', 'salvia', 'mar', 'lavanda', 'rosa', 'coral', 'ardosia'][tags.length % 7] }; tags.push(t); newTags.push(t); }
      return t.id;
    };
    const areaName = id => ((B.areas().find(a => a.id === id) || {}).name || '');
    const areaFromTags = tg => { for (const id of tg || []) { const n = tagName(id); const a = n && B.areas().find(x => fold(x.name) === fold(n)); if (a) return a.id; } return ''; };
    const dayFor = due => (due && due >= today ? due : today);
    const zState = t => ({ title: t.title, done: !!t.done, due: t.due || '', area: t.area || '', prio: t.prio || '', rep: REP.includes(t.repeat) ? t.repeat : '', first: +t.first || 0 });
    const aState = (a) => ({ text: String(a.t.text || ''), done: !!a.t.done, day: a.day, tags: (a.t.tags || []).join(','), pri: PRI.includes(a.t.pri) ? a.t.pri : '', rep: REP.includes(a.t.rep) ? a.t.rep : '', first: +a.t.first || 0 });
    const PRI_OK = v => (PRI.includes(v) ? v : '');
    const REP_OK = v => (REP.includes(v) ? v : '');
    let n = 0, zChanged = false;
    const tasks = B.tasks();
    const linked = new Set();
    // primeira sincronização: o Zeus manda. As tarefas por concluir que já estavam no Apolo saem do Diário
    // (guardadas numa cópia no Supabase, coll 'zeus', para se poderem recuperar); as que têm o mesmo texto
    // que uma do Zeus ficam ligadas a ela (sem duplicar) e passam a ter a data e o tema do Zeus.
    const first = !(this.cfg.firstDone || []).includes(this.cfg.email || '');
    let backup = null;
    if (first) {
      backup = [];
      const byText = new Map();
      for (const t of tasks) if (!t.done && !t.ap) byText.set(fold(t.title), t);
      for (const [id, a] of A) {
        if (a.t.done || id.startsWith('kz')) continue;
        const z = byText.get(fold(a.t.text));
        if (z) { byText.delete(fold(a.t.text)); z.ap = { id, s: { title: null, done: null, due: null, area: null }, a: aState(a) }; continue; }
        backup.push({ day: a.day, task: a.t }); op(a.day, { op: 'del', id }); A.delete(id); n++;
      }
    }

    for (const t of tasks) {
      if (!t.ap || !t.ap.id) continue;
      linked.add(t.ap.id);
      const a = A.get(t.ap.id);
      if (!a) {   // apagada no Apolo → sai do Zeus
        B.removeLocal(t.id); zChanged = true; n++; continue;
      }
      const zs = zState(t), as = aState(a), s0 = t.ap.s || {}, a0 = t.ap.a || {};
      const p = {};
      // título
      if (as.text !== a0.text && as.text.trim()) { if (t.title !== as.text) { t.title = as.text.slice(0, 300); zChanged = true; B.google(t, 'update'); } }
      else if (zs.title !== s0.title) p.text = zs.title;
      // concluída
      if (as.done !== a0.done) { if (!!t.done !== as.done) { t.done = as.done; t.doneAt = as.done ? Date.now() : 0; zChanged = true; B.google(t, as.done ? 'done' : 'undo'); } }
      else if (zs.done !== s0.done) p.done = zs.done;
      // tema ↔ etiquetas
      if (as.tags !== a0.tags) { const na = areaFromTags(a.t.tags); if (na !== (t.area || '') && (na || !(a.t.tags || []).length)) { t.area = na; zChanged = true; } }
      else if (zs.area !== s0.area) { const keep = (a.t.tags || []).filter(id => !B.areas().some(x => fold(x.name) === fold(tagName(id)))); const tg = zs.area ? tagFor(areaName(zs.area)) : null; p.tags = tg ? [tg, ...keep] : keep; }
      // prioridade (alta/media/baixa): nas ligações antigas, sem prioridade guardada, vale a do Zeus se tiver, senão a do Apolo
      if (a0.pri === undefined || s0.prio === undefined) { if (zs.prio) { if (as.pri !== zs.prio) p.pri = zs.prio; } else if (as.pri) { t.prio = as.pri; zChanged = true; } }
      else if (as.pri !== a0.pri) { if ((t.prio || '') !== as.pri) { t.prio = as.pri; zChanged = true; } }
      else if (zs.prio !== s0.prio) p.pri = zs.prio;
      // repetição (ligações antigas, sem repetição guardada: vale a de quem a tiver)
      if (a0.rep === undefined || s0.rep === undefined) { if (zs.rep) { if (as.rep !== zs.rep) p.rep = zs.rep; } else if (as.rep) { t.repeat = as.rep; zChanged = true; } }
      else if (as.rep !== a0.rep) { if ((REP_OK(t.repeat)) !== as.rep) { t.repeat = as.rep; zChanged = true; } }
      else if (zs.rep !== s0.rep) p.rep = zs.rep;
      // lugar na fila "Fazer primeiro" (0 = fora): nas ligações antigas vale o que houver (Zeus primeiro)
      if (a0.first === undefined || s0.first === undefined) { if (zs.first) { if (as.first !== zs.first) p.first = zs.first; } else if (as.first) { t.first = as.first; zChanged = true; } }
      else if (as.first !== a0.first) { if ((+t.first || 0) !== as.first) { if (as.first) t.first = as.first; else delete t.first; zChanged = true; } }
      else if (zs.first !== s0.first) p.first = zs.first;
      // dia ↔ data
      let day = a.day;
      const rolled = a0.day && a0.day < today && as.day >= today && as.day <= roll;   // o Apolo passou-a para hoje (não foi o João)
      if (as.day !== a0.day && !rolled) {
        // mudada de dia no Apolo: no futuro fica com essa data; para hoje, só se já tinha data (sem data continua sem data)
        const nd = as.day === today ? (t.due ? today : '') : as.day;
        if ((t.due || '') !== nd) { t.due = nd; zChanged = true; B.google(t, 'update'); }
      } else if (zs.due !== s0.due) {
        const want = dayFor(zs.due);
        if (want !== a.day) { op(a.day, { op: 'del', id: a.t.id }); op(want, { op: 'add', task: Object.assign({}, a.t, p.text ? { text: p.text } : {}, p.done !== undefined ? { done: p.done } : {}, p.tags ? { tags: p.tags } : {}) }); day = want; delete p.text; delete p.done; delete p.tags; n++; }
      }
      if (Object.keys(p).length) { op(day, { op: 'patch', id: a.t.id, p }); n++; }
      const na = Object.assign({}, a.t, p);
      t.ap = { id: a.t.id, s: zState(t), a: { text: na.text, done: !!na.done, day, tags: (na.tags || []).join(','), pri: PRI_OK(na.pri), rep: REP_OK(na.rep), first: +na.first || 0 } };
    }
    // tarefas do Zeus ainda sem ligação → Apolo
    for (const t of tasks) {
      if (t.ap || t.done) continue;
      const id = 'kz' + t.id, day = dayFor(t.due);
      if (A.has(id)) { const a = A.get(id); t.ap = { id, s: zState(t), a: aState(a) }; linked.add(id); continue; }   // já lá estava
      const tg = t.area ? tagFor(areaName(t.area)) : null;
      const task = { id, text: t.title, done: false, created: t.created || Date.now(), zid: t.id };
      if (tg) task.tags = [tg];
      if (PRI_OK(t.prio)) task.pri = t.prio;
      if (+t.first > 0) task.first = +t.first;
      if (REP_OK(t.repeat)) task.rep = t.repeat;
      op(day, { op: 'add', task }); linked.add(id); n++;
      t.ap = { id, s: zState(t), a: { text: task.text, done: false, day, tags: (task.tags || []).join(','), pri: PRI_OK(task.pri), rep: REP_OK(task.rep), first: +task.first || 0 } };
      zChanged = true;
    }
    // tarefas do Apolo por concluir que o Zeus ainda não tem → Zeus
    const gone = new Set(B.tombs());
    for (const [id, a] of A) {
      if (first) break;
      if (linked.has(id) || a.t.done || gone.has(id) || !String(a.t.text || '').trim()) continue;
      const due = a.day > today ? a.day : today;
      const z = B.addLocal({ title: String(a.t.text).slice(0, 300), due, area: areaFromTags(a.t.tags), source: 'Apolo' });
      if (PRI_OK(a.t.pri)) z.prio = a.t.pri;
      if (+a.t.first > 0) z.first = +a.t.first;
      if (REP_OK(a.t.rep)) z.repeat = a.t.rep;
      z.ap = { id, s: zState(z), a: aState(a) };
      linked.add(id); zChanged = true; n++;
    }
    // apagadas no Zeus → apagar no Apolo
    for (const id of gone) { const a = A.get(id); if (a) { op(a.day, { op: 'del', id }); n++; } }

    // escrever: cópia de segurança (1.ª vez), etiquetas, e depois cada dia por cima da versão mais recente
    if (backup && backup.length) await this.putDoc('zeus', 'apolo-antes-' + new Date().toISOString().slice(0, 19), { at: Date.now(), tasks: backup });
    if (newTags.length) {
      const m = (await this.getDoc('ws', 'meta')) || {};
      m.tags = Array.isArray(m.tags) ? m.tags : [];
      for (const t of newTags) if (!m.tags.some(x => fold(x.name) === fold(t.name))) m.tags.push(t);
      await this.putDoc('ws', 'meta', m);
    }
    for (const [day, list] of ops) {
      const d = (await this.getDoc('journal', day)) || { date: day, tasks: [], notes: '' };
      d.date = day; d.tasks = Array.isArray(d.tasks) ? d.tasks : []; if (typeof d.notes !== 'string') d.notes = '';
      for (const o of list) {
        if (o.op === 'del') d.tasks = d.tasks.filter(x => x.id !== o.id);
        else if (o.op === 'add') { if (!d.tasks.some(x => x.id === o.task.id)) d.tasks.unshift(o.task); }
        else if (o.op === 'patch') { const x = d.tasks.find(y => y.id === o.id); if (x) Object.assign(x, o.p); }
      }
      await this.putDoc('journal', day, d);
    }
    B.clearTombs([...gone]);
    if (first) { this.cfg.firstDone = [...(this.cfg.firstDone || []), this.cfg.email || '']; this.store(); }
    if (zChanged || n) { B.save(); }
    if (zChanged) B.changed();
    return n;
  }
}

const netMsg = e => (/fetch failed|ENOTFOUND|ECONNRE|ETIMEDOUT|network/i.test(String(e && e.message)) ? 'Sem ligação ao Apolo (Supabase). Tenta de novo daqui a pouco.' : (e && e.message) || String(e));
const pad = n => String(n).padStart(2, '0');
function ymd(d = new Date()) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
// como o Apolo: as tarefas por concluir passam para o próximo dia útil
function rollTarget(t) { const d = new Date(t + 'T12:00:00'); while (d.getDay() === 0 || d.getDay() === 6) d.setDate(d.getDate() + 1); return ymd(d); }

module.exports = { ApoloSync, SUPA };
