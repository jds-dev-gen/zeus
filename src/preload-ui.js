'use strict';
/*
 * Ponte entre a interface do Zeus e o processo principal.
 * Só expõe canais conhecidos; as páginas web nunca recebem este preload.
 */
const { contextBridge, ipcRenderer } = require('electron');
const { injectBrowserAction } = require('electron-chrome-extensions/browser-action');

// elemento <browser-action-list> com os botões das extensões
try { injectBrowserAction(); } catch (e) { /* sem extensões */ }

const INVOKE = new Set([
  'ready', 'layout', 'mosaic:prepare',
  'tab:new', 'tab:open', 'tab:close', 'tab:later', 'tab:move', 'tab:restore', 'tab:reopen', 'tab:menu',
  'navigate', 'nav', 'find', 'history:suggest', 'auth:reply', 'home:today', 'home:taskDone', 'home:setupOpen', 'home:accounts', 'home:feedAdd', 'home:feedRemove', 'home:code', 'history:browsers', 'history:import', 'history:count', 'share:info', 'share:do', 'page:snapshot', 'pip:toggle', 'pip:sound', 'space:pick', 'space:home', 'zoom:saveCurrent', 'zoom:current', 'zoom:update', 'zoom:remove', 'zoom:cols', 'zoom:addCol', 'video:probe', 'video:download', 'downloads:list', 'downloads:do', 'downloads:thumb', 'scores:get', 'scores:search', 'scores:teams', 'scores:open', 'scores:status', 'scores:details', 'scores:refresh',
  'space:add', 'space:rename', 'space:remove', 'space:reorder',
  'app:open', 'app:close', 'app:mode', 'app:add', 'app:favicon', 'apps:siteIcons', 'app:update', 'app:remove', 'app:menu', 'app:reload', 'app:reorder', 'rail:reorder', 'group:save', 'group:remove', 'group:menu', 'app:setGroup', 'page:insertText',
  'claude:toggle', 'claude:sendPage', 'claude:ask', 'claude:new',
  'settings:set', 'permissions:list', 'permissions:forget',
  'ext:list', 'ext:store', 'ext:remove', 'ext:load', 'data:clear', 'ui:focusPage', 'ui:focusSelf', 'switcher:done', 'switcher:open', 'ctx:set', 'ctx:menu', 'ctx:pin', 'ctx:seed', 'ctx:home', 'ctx:recent', 'ctx:pages', 'ctx:feed', 'ctx:themes', 'ctx:skin', 'ctx:order', 'space:links', 'link:open', 'tabs:closeCtx', 'tabs:thumbs', 'tab:rename', 'ctx:create', 'storage:usage', 'storage:clear', 'notif:test', 'notif:wa', 'notif:settings', 'ctx:edit', 'ctx:delete', 'ctx:reorder', 'url:copy', 'space:kind', 'focus:set', 'more:menu', 'cmdk:search', 'cmdk:openNote', 'cmdk:openTask',
  'update:status', 'update:check', 'update:install',
  'pagerec:source', 'pagerec:start', 'pagerec:chunk', 'pagerec:stop', 'pagerec:reveal',
  'apolo:status', 'apolo:connect', 'apolo:disconnect', 'apolo:now', 'sync:status', 'sync:code', 'sync:useCode', 'sync:follow', 'sync:setClient', 'sync:connect', 'sync:disconnect', 'sync:now'
]);
const EVENTS = new Set(['state', 'alt', 'toast', 'ui-command', 'find-result', 'switcher', 'extensions', 'update', 'pip', 'scores', 'downloads', 'sync', 'apolo']);

contextBridge.exposeInMainWorld('zeus', {
  platform: process.platform,
  invoke(channel, ...args) {
    if (!INVOKE.has(channel)) return Promise.reject(new Error('Canal desconhecido: ' + channel));
    return ipcRenderer.invoke(channel, ...args);
  },
  on(channel, fn) {
    if (!EVENTS.has(channel)) return () => {};
    const h = (e, data) => fn(data);
    ipcRenderer.on(channel, h);
    return () => ipcRenderer.removeListener(channel, h);
  }
});
