'use strict';
/*
 * O código do Zeus é um só; os textos foram escritos para o Mac. Ao empacotar para Windows trocam-se aqui os atalhos
 * (⇧⌘K → Ctrl+Shift+K) e os nomes do sistema (Finder → Explorador). Só mexe nos ficheiros da app, nunca nos dados.
 */
const fs = require('fs');
const path = require('path');

const MOD = { '⌘': 'Ctrl', '⌃': 'Ctrl', '⌥': 'Alt', '⇧': 'Shift' };
const FRASES = [
  ['⌥ Espaço', 'Ctrl+Espaço'], ['⌘⌫', 'Delete'], ['⌘↵', 'Ctrl+Enter'], ['(⌫)', '(Delete)'], ['Option (⌥)', 'Alt'], ['mantém Option', 'mantém Alt'],
  // frases que só fazem sentido no Mac
  ['Pesquisa do Spotlight · nomes e conteúdo dos documentos', 'Pesquisa · nomes dos ficheiros e texto dos mais pequenos'],
  ['Mail do Mac', 'Email do Windows'],
  [/As notificações do WhatsApp, do Email e dos golos aparecem no Mac/g, 'As notificações do WhatsApp, do Email e dos golos aparecem no Windows'],
  ['Abrir as definições do Mac', 'Abrir as definições do Windows'],
  ['o Mac deixa o Zeus mostrar', 'o Windows deixa o Zeus mostrar'], ['do WhatsApp chegam ao Mac', 'do WhatsApp chegam ao Windows'],
  ['O Mac recusou a notificação', 'O Windows recusou a notificação'], ['o Mac está a bloquear o Zeus', 'o Windows está a bloquear o Zeus'],
  ['<b>Definições do Sistema › Notificações › Zeus</b>, liga <b>Permitir notificações</b> e escolhe o estilo <b>Faixas</b> ou <b>Alertas</b>', '<b>Definições › Sistema › Notificações</b>, liga o <b>Zeus</b>'],
  ['<b>Definições do Sistema › Notificações › Zeus</b>, liga <b>Permitir notificações</b>', '<b>Definições › Sistema › Notificações</b>, liga o <b>Zeus</b>'],
  ['Não tens um <b>Foco</b> (Não incomodar) ligado', 'Não tens o <b>Não incomodar</b> ligado'], ['se não tens um <b>Foco</b> (Não incomodar) ligado', 'se não tens o <b>Não incomodar</b> ligado'],
  ['Definições do Sistema › Geral › Armazenamento', 'Definições › Sistema › Armazenamento'],
  [' (AirDrop, Mensagens, Notas…)', ''],
  ['guardada no Porta-chaves do Mac', 'guardada neste computador, cifrada'], ['guardada no Porta-chaves, a mesma', 'guardada neste computador, cifrada, a mesma'], ['guardada no Porta-chaves', 'guardada neste computador'],
  [' (acontece às vezes depois de uma atualização, se o pedido do Mac for recusado ou fechado)', ''],
  ['num ou no Finder com', 'ou no Explorador com'], ['Menu de partilha do Mac', 'Menu de partilha'],
  ['Todo o Mac', 'A pasta pessoal'], ['Procurar no Mac', 'Procurar'], ['Onde está no Mac', 'Onde está no computador'],
  ['versão do Mac', 'versão deste computador'], ['Versão do Mac', 'Versão deste computador'],
  ['No Mac`', 'Neste computador`'], ["|| 'Mac'", "|| 'computador'"],
  ['Lixo do Mac', 'Reciclagem'], ['Mostrar no Finder', 'Mostrar no Explorador'], ['Abrir no Finder', 'Abrir no Explorador'],
  [/\bno Finder\b/g, 'no Explorador'], [/\bdo Finder\b/g, 'do Explorador'], [/Disco\/Finder/g, 'Disco/Explorador'],
  [/\bno próprio Mac\b/g, 'no próprio computador'], [/\bao Mac\b/g, 'ao computador'], [/\bno Mac\b/g, 'no computador'], [/\bdo Mac\b/g, 'do computador'],
  [/\bO Mac\b/g, 'O computador'], [/\bo Mac\b/g, 'o computador']
];
// linhas que falam mesmo do Mac (o outro computador) ou que não são texto
const DEIXA = /Zeus do Mac|name: 'No Mac'|Macintosh|x-apple|o Mac leva-o|o Mac acerta/;

const atalhos = l => l
  .replace(/(['`])([⌘⌥⇧⌃]+)\1 \+/g, (m, q, k) => `${q}${mods(k)}+${q} +`)
  .replace(/[⌘⌥⇧⌃]+/g, (k, i, all) => { const n = all[i + k.length] || ''; return mods(k) + (/['"`<\s)]/.test(n) || !n ? '' : '+'); });
const ORD = ['Ctrl', 'Alt', 'Shift'];
const mods = k => [...new Set([...k].map(c => MOD[c]))].sort((a, b) => ORD.indexOf(a) - ORD.indexOf(b)).join('+');

function trocar(txt, renderer) {
  return txt.split('\n').map(l => {
    if (!DEIXA.test(l)) for (const [a, b] of FRASES) l = typeof a === 'string' ? l.split(a).join(b) : l.replace(a, b);
    l = atalhos(l);
    if (renderer) l = l.replace(/\be\.metaKey(?! \|\| e\.ctrlKey)/g, '(e.metaKey || e.ctrlKey)');   // ⌘ no Mac = Ctrl no Windows
    return l;
  }).join('\n');
}
function trocarPasta(src) {
  const todo = [src];
  while (todo.length) {
    const d = todo.pop();
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { todo.push(p); continue; }
      // barras de deslocamento finas, como no Mac
      if (/\.css$/.test(e.name)) { fs.appendFileSync(p, '\n* { scrollbar-width: thin; scrollbar-color: rgba(128, 128, 128, .45) transparent; }\n'); continue; }
      if (!/\.(js|html)$/.test(e.name) || /^(plataforma|sync|aparelhos|updater)\.js$/.test(e.name)) continue;
      const a = fs.readFileSync(p, 'utf8'), b = trocar(a, path.dirname(p) !== src);
      if (a !== b) fs.writeFileSync(p, b);
    }
  }
}
module.exports = { trocar, trocarPasta };
if (require.main === module) trocarPasta(path.resolve(process.argv[2]));
