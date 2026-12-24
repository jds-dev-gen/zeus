/*
 * Empacota o Zeus para Windows (x64) e faz o instalador. Corre em Linux (GitHub ou aqui) ou em Windows.
 * Antes: scripts/win/vendor.sh (ffmpeg, yt-dlp e Whisper). Precisa do NSIS (makensis) para o instalador.
 * Resultado: out/Zeus-win32-x64/ e out/Zeus-<versão>-win-x64.exe
 */
const path = require('path');
const fs = require('fs');
const { packager } = require('@electron/packager');
const { flipFuses, FuseVersion, FuseV1Options } = require('@electron/fuses');
const { execFileSync } = require('child_process');
const { trocarPasta } = require('./scripts/win/textos');
const PKG = require('./package.json');

(async () => {
  require('./build.js');
  const need = [['ffmpeg-win32-x64', 'ffmpeg', 'ffmpeg.exe'], ['whisper-win32-x64', 'whisper', 'whisper-cli.exe'], ['yt-dlp-win32', 'yt-dlp', 'yt-dlp.exe']];
  const extraResource = need.map(([a, b, f]) => { const d = path.join(__dirname, 'vendor', a, b); if (!fs.existsSync(path.join(d, f))) throw new Error(`Falta ${f}: corre primeiro scripts/win/vendor.sh`); return d; });
  const [appPath] = await packager({
    dir: __dirname, name: 'Zeus', executableName: 'Zeus', platform: 'win32', arch: 'x64',
    out: path.join(__dirname, 'out'), overwrite: true, asar: true, prune: true, extraResource,
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    appCopyright: 'Zeus — browser pessoal do João',
    win32metadata: { CompanyName: 'João', FileDescription: 'Zeus', ProductName: 'Zeus', InternalName: 'Zeus', OriginalFilename: 'Zeus.exe' },
    afterCopy: [async ({ buildPath }) => trocarPasta(path.join(buildPath, 'src'))],
    ignore: [/^\/out($|\/)/, /^\/vendor($|\/)/, /^\/assets\/(make-icon\.py|icon\.icns)$/, /^\/package-(mac|win)\.js$/, /^\/\.git($|\/)/, /^\/\.github($|\/)/, /^\/scripts($|\/)/, /^\/README\.md$/, /^\/android($|\/)/, /^\/docs($|\/)/, /\.whl$/]
  });
  const exe = path.join(appPath, 'Zeus.exe');
  await flipFuses(exe, {
    version: FuseVersion.V1,
    [FuseV1Options.RunAsNode]: false,
    [FuseV1Options.EnableCookieEncryption]: true,
    [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
    [FuseV1Options.EnableNodeCliInspectArguments]: false,
    [FuseV1Options.OnlyLoadAppFromAsar]: true,
    [FuseV1Options.GrantFileProtocolExtraPrivileges]: true
  });
  console.log('Pronto:', appPath);
  if (process.argv.includes('--sem-instalador')) return;
  const out = path.join(__dirname, 'out', `Zeus-${PKG.version}-win-x64.exe`);
  execFileSync(process.env.MAKENSIS || 'makensis', ['-V2', '-INPUTCHARSET', 'UTF8', `-DVERSAO=${PKG.version}`, `-DORIGEM=${appPath}`, `-DSAIDA=${out}`, `-DICONE=${path.join(__dirname, 'assets', 'icon.ico')}`, path.join(__dirname, 'scripts', 'win', 'instalador.nsi')], { stdio: 'inherit' });
  console.log('Instalador:', out, Math.round(fs.statSync(out).size / 1048576) + ' MB');
})().catch(e => { console.error(e); process.exit(1); });
