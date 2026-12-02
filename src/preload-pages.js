'use strict';
/*
 * Corre no início de cada página web aberta no Zeus (separadores e apps).
 *  1. Desliga a API de "badge" da app (navigator.setAppBadge), que sites como o Gmail ou o
 *     WhatsApp usam para pôr o número vermelho no ícone do Zeus na Dock.
 *  2. Na página de início de sessão da Google (accounts.google.com), esconde a API
 *     navigator.userAgentData, que o Firefox não tem: aí o Zeus apresenta-se como Firefox
 *     (ver main.js), porque a Google recusa browsers feitos com Electron.
 */
const { contextBridge } = require('electron');

const google = location.hostname === 'accounts.google.com';
// o mesmo Firefox que o main.js anuncia nos cabeçalhos (firefoxUA)
function ffInfo() {
  const v = 140 + Math.max(0, Math.floor((Date.now() - Date.UTC(2025, 5, 24)) / (28 * 86400000)) - 1);
  const pl = process.platform;
  if (pl === 'darwin') return { ua: `Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:${v}.0) Gecko/20100101 Firefox/${v}.0`, appVersion: '5.0 (Macintosh)', platform: 'MacIntel', oscpu: 'Intel Mac OS X 10.15' };
  if (pl === 'win32') return { ua: `Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:${v}.0) Gecko/20100101 Firefox/${v}.0`, appVersion: '5.0 (Windows)', platform: 'Win32', oscpu: 'Windows NT 10.0; Win64; x64' };
  return { ua: `Mozilla/5.0 (X11; Linux x86_64; rv:${v}.0) Gecko/20100101 Firefox/${v}.0`, appVersion: '5.0 (X11)', platform: 'Linux x86_64', oscpu: 'Linux x86_64' };
}
try {
  contextBridge.executeInMainWorld({
    func: (isGoogle, ff) => {
      try {
        const noop = () => Promise.resolve();
        Object.defineProperty(Navigator.prototype, 'setAppBadge', { value: noop, configurable: true, writable: true });
        Object.defineProperty(Navigator.prototype, 'clearAppBadge', { value: noop, configurable: true, writable: true });
      } catch (e) { /* ignorar */ }
      if (isGoogle) {
        // a página de início de sessão tem de ver um Firefox coerente (os cabeçalhos já dizem Firefox):
        // sem as APIs só do Chromium, e com os mesmos valores que o Firefox mostra em navigator.*
        try { delete Navigator.prototype.userAgentData; } catch (e) { /* ignorar */ }
        try { delete window.chrome; Object.defineProperty(window, 'chrome', { get: () => undefined, configurable: true }); } catch (e) { /* ignorar */ }
        const ua = ff.ua;
        const def = (k, v) => { try { Object.defineProperty(Navigator.prototype, k, { get: () => v, configurable: true }); } catch (e) { /* ignorar */ } };
        def('userAgent', ua);
        def('appVersion', ff.appVersion);
        def('platform', ff.platform);
        def('vendor', '');
        def('productSub', '20100101');
        def('oscpu', ff.oscpu);
        def('buildID', '20181001000000');
        try { delete Navigator.prototype.deviceMemory; } catch (e) { /* ignorar */ }
      }
    },
    args: [google, ffInfo()]
  });
} catch (e) { /* ignorar */ }
