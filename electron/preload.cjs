'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopDb', {
  info: () => ipcRenderer.invoke('db:info'),
  list: () => ipcRenderer.invoke('db:list'),
  get: (id) => ipcRenderer.invoke('db:get', id),
  save: (record) => ipcRenderer.invoke('db:save', record),
  remove: (id) => ipcRenderer.invoke('db:remove', id),
  importBulk: (records) => ipcRenderer.invoke('db:importBulk', records),
  openDataFolder: () => ipcRenderer.invoke('app:openDataFolder'),
});
