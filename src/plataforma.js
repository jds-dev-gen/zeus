'use strict';
/*
 * Diferenças entre Mac e Windows, num sítio só. É o primeiro módulo que o main.js carrega.
 * Os textos da interface (⌘, Finder, Porta-chaves…) trocam-se ao empacotar para Windows: ver scripts/win/textos.js.
 */
const cp = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const isWin = process.platform === 'win32';
const EXE = isWin ? '.exe' : '';

// no Windows, os programas auxiliares (ffmpeg, Whisper, yt-dlp, PowerShell) não abrem janelas pretas
if (isWin) {
  const spawn = cp.spawn, execFile = cp.execFile;
  cp.spawn = (cmd, args, opts) => (Array.isArray(args) ? spawn(cmd, args, Object.assign({ windowsHide: true }, opts)) : spawn(cmd, Object.assign({ windowsHide: true }, args)));
  cp.execFile = (cmd, args, opts, cb) => {
    if (typeof opts === 'function') { cb = opts; opts = {}; }
    if (!Array.isArray(args)) throw new Error('execFile: faltam os argumentos');
    return execFile(cmd, args, Object.assign({ windowsHide: true }, opts), cb);
  };
}

const SYS32 = path.join(process.env.SystemRoot || 'C:\\Windows', 'System32');
const TAR = path.join(SYS32, 'tar.exe');
const POWERSHELL = path.join(SYS32, 'WindowsPowerShell', 'v1.0', 'powershell.exe');
// corre um bocado de PowerShell; os dados vão sempre em variáveis de ambiente, nunca dentro do código
function powershell(code, env, opts) {
  return cp.spawn(POWERSHELL, ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', code], Object.assign({ env: Object.assign({}, process.env, env), stdio: 'ignore' }, opts));
}
// termina um programa e os que ele abriu (o yt-dlp.exe corre dentro de um segundo processo)
function killTree(p) {
  if (isWin && p && p.pid) { cp.execFile(path.join(SYS32, 'taskkill.exe'), ['/PID', String(p.pid), '/T', '/F'], () => {}); return; }
  try { p.kill('SIGTERM'); } catch (e) { /* ok */ }
}

/* ---------- pastas do Windows ---------- */
const MY_DRIVE = /^(my drive|o meu disco|a minha unidade|meu drive|mi unidad|mon drive)$/i;
const drives = () => {
  const out = [];
  for (let c = 65; c <= 90; c++) { const r = String.fromCharCode(c) + ':\\'; try { fs.accessSync(r); out.push(r); } catch (e) { /* não existe */ } }
  return out;
};
// Google Drive para computador: uma unidade própria (G:\O meu disco) ou uma pasta na pasta pessoal
function winGoogleDrive() {
  for (const r of [...drives().filter(d => d !== 'C:\\'), os.homedir(), path.join(os.homedir(), 'Google Drive')]) {
    try { const n = fs.readdirSync(r).find(x => MY_DRIVE.test(x)); if (n) return path.join(r, n); } catch (e) { /* ok */ }
  }
  return null;
}
const inGoogleDrive = p => String(p || '').split(/[\\/]/).some(s => MY_DRIVE.test(s));

// tamanho de uma pasta (no Mac usa-se o du)
async function dirSize(dir) {
  let total = 0; const todo = [dir];
  while (todo.length) {
    const d = todo.pop(); let ents = [];
    try { ents = await fs.promises.readdir(d, { withFileTypes: true }); } catch (e) { continue; }
    for (const e of ents) {
      const p = path.join(d, e.name);
      if (e.isSymbolicLink()) continue;
      if (e.isDirectory()) todo.push(p);
      else { try { total += (await fs.promises.stat(p)).size; } catch (x) { /* ok */ } }
    }
  }
  return total;
}

module.exports = { isWin, EXE, TAR, powershell, killTree, drives, winGoogleDrive, inGoogleDrive, dirSize };
