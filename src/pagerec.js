'use strict';
/*
 * Gravar o som de uma página (separador) do Zeus.
 * A interface pede a fonte do separador (getMediaSourceId) e grava com o MediaRecorder; os pedaços vêm para aqui
 * e vão sendo escritos num ficheiro temporário. Ao parar: .m4a na pasta «Gravações do Zeus» (em Música).
 * Se o MediaRecorder só souber webm, converte-se com o ffmpeg que já vem com o Zeus.
 */
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

function setupPageRec({ app, shell, handle, tabViews, tabById, getUI }) {
  const EXE = process.platform === 'win32' ? '.exe' : '';
  const ffBin = () => process.env.ZEUS_FFMPEG || (app.isPackaged ? path.join(process.resourcesPath, 'ffmpeg', 'ffmpeg' + EXE) : path.join(__dirname, '..', 'vendor', `ffmpeg-${process.platform}-${process.arch}`, 'ffmpeg', 'ffmpeg' + EXE));
  const outDir = () => path.join(app.getPath('music'), 'Gravações do Zeus');
  let cur = null;   // { tabId, tmp, fd, mime, title, started }
  const x = { armed: false };

  const clean = s => String(s || 'Gravação').replace(/[\/\\:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Gravação';
  const stamp = d => { const p = n => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}.${p(d.getMinutes())}`; };
  const unique = f => { if (!fs.existsSync(f)) return f; const e = path.extname(f), b = f.slice(0, -e.length); for (let i = 2; ; i++) { const g = `${b} (${i})${e}`; if (!fs.existsSync(g)) return g; } };
  const ff = args => new Promise((res, rej) => {
    if (!fs.existsSync(ffBin())) return rej(new Error('sem ffmpeg'));
    const p = spawn(ffBin(), args, { stdio: ['ignore', 'ignore', 'pipe'] }); let err = '';
    p.stderr.on('data', d => { err += d; if (err.length > 20000) err = err.slice(-8000); });
    p.on('error', rej); p.on('close', c => (c === 0 ? res() : rej(new Error(err.trim().split('\n').pop() || 'o ffmpeg falhou'))));
  });

  // a fonte do som do separador (só para a interface do Zeus)
  handle('pagerec:source', tabId => {
    const t = tabById(+tabId), v = tabViews.get(+tabId), ui = getUI();
    if (!t || !v || !ui) return { ok: false, error: 'Este separador não tem página para gravar.' };
    if (!/^https?:|^file:/.test(v.webContents.getURL() || '')) return { ok: false, error: 'Abre uma página para gravar o som dela.' };
    try { x.armed = +tabId; clearTimeout(x.armT); x.armT = setTimeout(() => { x.armed = false; }, 8000); return { ok: true, title: t.title || v.webContents.getTitle() }; }
    catch (e) { return { ok: false, error: 'Não consegui ligar ao som desta página: ' + e.message }; }
  });
  handle('pagerec:start', (tabId, mime, title) => {
    if (cur) return { ok: false, error: 'Já estás a gravar.' };
    const tmp = path.join(app.getPath('temp'), `zeus-som-${Date.now()}.${/mp4/.test(mime || '') ? 'm4a' : 'webm'}`);
    cur = { tabId: +tabId, tmp, fd: fs.openSync(tmp, 'w'), mime: String(mime || ''), title: clean(title), started: new Date() };
    return { ok: true };
  });
  handle('pagerec:chunk', buf => { if (cur && buf) { try { fs.writeSync(cur.fd, Buffer.from(buf)); } catch (e) { /* disco? */ } } return true; });
  handle('pagerec:stop', async keep => {
    if (!cur) return { ok: false };
    const c = cur; cur = null;
    try { fs.closeSync(c.fd); } catch (e) { /* ok */ }
    if (!keep) { fs.rm(c.tmp, { force: true }, () => {}); return { ok: true, discarded: true }; }
    const size = (() => { try { return fs.statSync(c.tmp).size; } catch (e) { return 0; } })();
    if (size < 200) { fs.rm(c.tmp, { force: true }, () => {}); return { ok: false, error: 'A gravação ficou vazia — a página não estava a dar som.' }; }
    fs.mkdirSync(outDir(), { recursive: true });
    const base = `${c.title} — ${stamp(c.started)}`;
    const out = unique(path.join(outDir(), base + '.m4a'));
    try {
      {
        // o MediaRecorder costuma gravar em Opus; passa-se a AAC num .m4a normal, que abre em qualquer sítio (Música, QuickTime, DaVinci…)
        try { await ff(['-hide_banner', '-loglevel', 'error', '-y', '-i', c.tmp, '-vn', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', out]); }
        catch (e) { const w = unique(path.join(outDir(), base + path.extname(c.tmp))); fs.copyFileSync(c.tmp, w); fs.rm(c.tmp, { force: true }, () => {}); return { ok: true, path: w, name: path.basename(w) }; }
      }
    } finally { fs.rm(c.tmp, { force: true }, () => {}); }
    return { ok: true, path: out, name: path.basename(out) };
  });
  handle('pagerec:reveal', p => { if (p && String(p).startsWith(outDir())) shell.showItemInFolder(p); else shell.openPath(outDir()); return true; });
  // a interface pede «partilha de ecrã» e o Zeus responde com o som desse separador (nunca o ecrã, o microfone
  // ou outra janela); só logo depois de se carregar no botão. enableLocalEcho: continua a ouvir-se nas colunas.
  x.attach = ses => ses.setDisplayMediaRequestHandler((req, cb) => {
    const ui = getUI(), id = x.armed, v = id && tabViews.get(id);
    x.armed = false;
    if (!ui || !v || v.webContents.isDestroyed() || !req.frame || req.frame !== ui.mainFrame) return cb({});
    try { cb({ video: v.webContents.mainFrame, audio: v.webContents.mainFrame, enableLocalEcho: true }); } catch (e) { cb({}); }
  });
  x.allow = (wc, perm) => wc === getUI() && !!x.armed && (perm === 'display-capture' || perm === 'media');
  app.on('before-quit', () => { if (cur) { try { fs.closeSync(cur.fd); } catch (e) { /* ok */ } } });
  return x;
}
module.exports = { setupPageRec };
