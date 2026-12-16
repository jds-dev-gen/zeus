'use strict';
// Ponte da página das Tarefas: só estas funções chegam ao processo principal do Zeus.
const { contextBridge, ipcRenderer } = require('electron');
const NAMES = ['state', 'add', 'change', 'done', 'remove', 'reorder', 'firstOrder', 'addArea', 'changeArea', 'removeArea', 'open', 'macgyver', 'events', 'calFeeds', 'event', 'eventRemove', 'scriptUpdate'];
const api = {};
NAMES.forEach(n => { api[n] = (...a) => ipcRenderer.invoke('tarefas:' + n, ...a); });
api.onChanged = fn => ipcRenderer.on('tarefas:changed', () => fn());
api.onCmd = fn => ipcRenderer.on('tarefas:cmd', (e, c) => fn(c));
api.onTheme = fn => ipcRenderer.on('tarefas:theme', (e, d) => fn(d));
contextBridge.exposeInMainWorld('TF', api);
