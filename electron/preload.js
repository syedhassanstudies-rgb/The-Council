const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  // File system
  readDir:     (path)         => ipcRenderer.invoke('fs:readDir', path),
  readFile:    (path)         => ipcRenderer.invoke('fs:readFile', path),
  writeFile:   (path, content)=> ipcRenderer.invoke('fs:writeFile', path, content),
  openDialog:  ()             => ipcRenderer.invoke('fs:openDialog'),

  // Window controls
  minimize:    () => ipcRenderer.send('window:minimize'),
  maximize:    () => ipcRenderer.send('window:maximize'),
  close:       () => ipcRenderer.send('window:close'),
})
