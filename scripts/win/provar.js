'use strict';
/*
 * Prova do Zeus para Windows (corre num Windows verdadeiro, no GitHub): instala em silêncio, abre, espreita as páginas
 * principais, experimenta os programas auxiliares e instala por cima com o Zeus aberto (como uma atualização).
 * Uso: node scripts/win/provar.js <pasta do instalador>   — as imagens ficam em prova/
 */
const { spawn, spawnSync, execFileSync } = require('child_process');
const fs = require('fs'), path = require('path');
const dir = path.resolve(process.argv[2]), setup = path.join(dir, fs.readdirSync(dir).find(f => /-win-x64\.exe$/.test(f)));
const APP = path.join(process.env.LOCALAPPDATA, 'Programs', 'Zeus'), EXE = path.join(APP, 'Zeus.exe');
const wait = ms => new Promise(r => setTimeout(r, ms));
const ok = (c, m) => { if (!c) throw new Error('FALHOU: ' + m); console.log('✓', m); };
const PORT = 9333;
fs.mkdirSync('prova', { recursive: true });

async function page(part) {
  for (let i = 0; i < 40; i++) {
    try { const t = (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find(x => x.url.includes(part)); if (t) return t; } catch (e) { /* ainda não */ }
    await wait(1000);
  }
  throw new Error('FALHOU: a página ' + part + ' não abriu');
}
async function cdp(part, method, params) {
  const t = await page(part), ws = new WebSocket(t.webSocketDebuggerUrl);
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
  const res = await new Promise(r => { ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id === 1) r(m); }; ws.send(JSON.stringify({ id: 1, method, params })); });
  ws.close(); return res.result;
}
const ev = async (part, expression) => { const r = await cdp(part, 'Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error('FALHOU: ' + JSON.stringify(r.exceptionDetails.exception)); return r.result.value; };
const shot = async (part, name) => fs.writeFileSync(`prova/${name}.png`, Buffer.from((await cdp(part, 'Page.captureScreenshot', { format: 'png' })).data, 'base64'));

(async () => {
  let r = spawnSync(setup, ['/S'], { timeout: 240000 }); ok(r.status === 0 && fs.existsSync(EXE), 'instala em silêncio');
  const res = path.join(APP, 'resources');
  ok(/ffmpeg version/.test(execFileSync(path.join(res, 'ffmpeg', 'ffmpeg.exe'), ['-hide_banner', '-version'], { encoding: 'utf8' })), 'ffmpeg');
  ok(/^\d{4}\./.test(execFileSync(path.join(res, 'yt-dlp', 'yt-dlp.exe'), ['--version'], { encoding: 'utf8' })), 'yt-dlp');
  r = spawnSync(path.join(res, 'whisper', 'whisper-cli.exe'), ['-h'], { encoding: 'utf8' }); ok(/usage/i.test(r.stdout + r.stderr), 'Whisper');

  const z = spawn(EXE, [`--remote-debugging-port=${PORT}`], { detached: true, stdio: 'ignore' }); let morto = false; z.on('exit', () => { morto = true; });
  await page('ui/index.html'); await wait(12000);
  ok(!morto, 'o Zeus abre e fica aberto');
  await shot('ui/index.html', '1-inicio');
  ok(await ev('ui/index.html', "window.zeus.platform") === 'win32', 'interface');
  ok(await ev('ui/index.html', "!/[⌘⌥⇧]/.test(document.body.innerHTML)"), 'sem símbolos do Mac');
  for (const [id, part, expr, name] of [
    ['hermes', 'hermesapp', "hermesApp.places().then(p => hermesApp.list(p.home)).then(l => !!l.items && l.dir.includes('/') && !l.dir.includes('\\\\'))", 'Disco'],
    ['notas', 'notasapp', "notasApp.create('', 'Prova: ação/1', '<p>olá</p>').then(() => notasApp.list()).then(l => l.notes.length === 1)", 'Notas'],
    ['tarefas', 'tarefasapp', "TF.add({ title: 'Prova' }).then(() => TF.state()).then(s => s.tasks.length === 1 && s.soLer)", 'Tarefas'],
    ['orfeu', 'orfeuapp', "orfeuApp.library().then(l => l.ffmpeg)", 'Player'],
    ['radar', 'radar/index', "!!document.body", 'Radar']]) {
    await ev('ui/index.html', `window.zeus.invoke('app:open', '${id}').then(() => 1)`);
    await page(part); await wait(2500);
    ok(await ev(part, expr), name); await wait(1200); await shot(part, '2-' + id);
  }
  const lnk = path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs', 'Zeus.lnk');
  ok(fs.existsSync(lnk), 'menu Iniciar');
  ok(fs.existsSync(path.join(process.env.APPDATA, 'Zeus', 'zeus-state.json')), 'guarda o estado');

  // atualização: o instalador arranca com o Zeus aberto, espera que feche, troca e volta a abrir
  const up = spawn(setup, ['/S', '/ABRIR'], { stdio: 'ignore' }); let code = null; up.on('exit', c => { code = c; });
  await wait(6000); ok(code === null && !morto, 'a atualização espera pelo Zeus aberto');
  // fechar a janela como quem carrega no X (WM_CLOSE): o Zeus tem de sair mesmo, sem ficar a correr escondido
  const f = spawnSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', path.join(__dirname, 'fechar.ps1'), '-Id', String(z.pid)], { encoding: 'utf8' }); console.log(f.stdout, f.stderr);
  for (let i = 0; i < 20 && !morto; i++) await wait(500);
  if (!morto) { try { console.log('Páginas ainda abertas:', (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).map(x => x.type + ' ' + x.url)); } catch (e) { console.log('sem resposta do Zeus:', e.message); } console.log(execFileSync('tasklist', ['/V', '/FI', 'IMAGENAME eq Zeus.exe'], { encoding: 'utf8' })); }
  ok(morto, 'fechar a janela fecha o Zeus');
  for (let i = 0; i < 180 && code === null; i++) await wait(1000);
  ok(code === 0, `a atualização instala-se depois de fechar (código ${code})`); await wait(8000);
  ok(/Zeus\.exe/.test(execFileSync('tasklist', ['/FI', 'IMAGENAME eq Zeus.exe'], { encoding: 'utf8' })), 'e volta a abrir');
  ok(!fs.existsSync(APP + '.antigo') && !fs.existsSync(APP + '.novo'), 'sem restos');
  spawnSync('taskkill', ['/IM', 'Zeus.exe', '/T', '/F']);
  console.log('Tudo certo.'); process.exit(0);
})().catch(e => { console.error(e.message || e); spawnSync('taskkill', ['/IM', 'Zeus.exe', '/T', '/F']); process.exit(1); });
