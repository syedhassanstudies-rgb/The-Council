const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  setWorkspace: (root) => ipcRenderer.invoke('fs:setWorkspace', root),
  getWorkspace: () => ipcRenderer.invoke('fs:getWorkspace'),
  readDir: (p) => ipcRenderer.invoke('fs:readDir', p),
  readFile: (p) => ipcRenderer.invoke('fs:readFile', p),
  writeFile: (p, content) => ipcRenderer.invoke('fs:writeFile', p, content),
  collectFiles: (root) => ipcRenderer.invoke('fs:collectFiles', root),
  openDialog: () => ipcRenderer.invoke('fs:openDialog'),

  minimize: () => ipcRenderer.send('window:minimize'),
  maximize: () => ipcRenderer.send('window:maximize'),
  close: () => ipcRenderer.send('window:close'),
})
