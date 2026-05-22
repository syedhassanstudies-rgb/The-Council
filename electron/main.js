const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('path')
const fs = require('fs')
const { spawn } = require('child_process')

const isDev = process.env.NODE_ENV !== 'production'
const MAX_FILE_BYTES = 5 * 1024 * 1024

let workspaceRoot = null
let apiProcess = null

function normalizePath(p) {
  return path.normalize(path.resolve(p))
}

function isPathInsideRoot(targetPath, root) {
  if (!root) return false
  const resolved = normalizePath(targetPath)
  const rootResolved = normalizePath(root)
  const prefix = rootResolved.endsWith(path.sep) ? rootResolved : rootResolved + path.sep
  return resolved === rootResolved || resolved.startsWith(prefix)
}

function assertWorkspacePath(targetPath) {
  if (!workspaceRoot) {
    throw new Error('No workspace folder open. Open a folder first.')
  }
  if (!isPathInsideRoot(targetPath, workspaceRoot)) {
    throw new Error('Access denied: path is outside the workspace.')
  }
}

function readDirEntries(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true })
  return entries
    .filter(e => !e.name.startsWith('.'))
    .map(e => ({
      name: e.name,
      isDirectory: e.isDirectory(),
      path: path.join(dirPath, e.name),
    }))
}

function collectFilesRecursive(dirPath, acc = [], depth = 0) {
  if (depth > 12) return acc
  assertWorkspacePath(dirPath)
  let entries
  try {
    entries = fs.readdirSync(dirPath, { withFileTypes: true })
  } catch {
    return acc
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue
    const full = path.join(dirPath, entry.name)
    if (entry.isDirectory()) {
      collectFilesRecursive(full, acc, depth + 1)
    } else {
      acc.push({
        name: entry.name,
        isDirectory: false,
        path: full,
      })
    }
  }
  return acc
}

function startBackend() {
  if (apiProcess) return

  const backendDir = path.join(__dirname, '..', 'backend')
  const isWin = process.platform === 'win32'
  const python = isWin ? 'python' : 'python3'

  apiProcess = spawn(python, ['-m', 'uvicorn', 'main:app', '--host', '127.0.0.1', '--port', '8000'], {
    cwd: backendDir,
    stdio: 'ignore',
    env: { ...process.env },
  })

  apiProcess.on('error', () => {
    apiProcess = null
  })
  apiProcess.on('exit', () => {
    apiProcess = null
  })
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#1e1e1e',
    titleBarStyle: 'hidden',
    frame: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  if (isDev) {
    win.loadURL('http://localhost:5173')
    win.webContents.openDevTools({ mode: 'detach' })
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  if (!isDev) {
    startBackend()
  }
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('will-quit', () => {
  if (apiProcess) {
    apiProcess.kill()
    apiProcess = null
  }
})

// ── Workspace ────────────────────────────────────────────
ipcMain.handle('fs:setWorkspace', async (_, root) => {
  if (!root) {
    workspaceRoot = null
    return null
  }
  const resolved = normalizePath(root)
  if (!fs.existsSync(resolved) || !fs.statSync(resolved).isDirectory()) {
    throw new Error('Workspace path is not a directory')
  }
  workspaceRoot = resolved
  return workspaceRoot
})

ipcMain.handle('fs:getWorkspace', async () => workspaceRoot)

// ── File System IPC ──────────────────────────────────────
ipcMain.handle('fs:readDir', async (_, dirPath) => {
  assertWorkspacePath(dirPath)
  return readDirEntries(dirPath)
})

ipcMain.handle('fs:readFile', async (_, filePath) => {
  assertWorkspacePath(filePath)
  const stat = fs.statSync(filePath)
  if (stat.size > MAX_FILE_BYTES) {
    throw new Error(`File too large (max ${MAX_FILE_BYTES / 1024 / 1024}MB)`)
  }
  return fs.readFileSync(filePath, 'utf-8')
})

ipcMain.handle('fs:writeFile', async (_, filePath, content) => {
  assertWorkspacePath(filePath)
  if (typeof content !== 'string') {
    throw new Error('Content must be a string')
  }
  if (Buffer.byteLength(content, 'utf8') > MAX_FILE_BYTES) {
    throw new Error(`Content too large (max ${MAX_FILE_BYTES / 1024 / 1024}MB)`)
  }
  fs.writeFileSync(filePath, content, 'utf-8')
  return true
})

ipcMain.handle('fs:collectFiles', async (_, root) => {
  const dir = root || workspaceRoot
  if (!dir) return []
  return collectFilesRecursive(dir)
})

ipcMain.handle('fs:openDialog', async () => {
  const result = await dialog.showOpenDialog({ properties: ['openDirectory'] })
  const chosen = result.filePaths[0] || null
  if (chosen) {
    workspaceRoot = normalizePath(chosen)
  }
  return chosen
})

// ── Window controls ──────────────────────────────────────
ipcMain.on('window:minimize', () => BrowserWindow.getFocusedWindow()?.minimize())
ipcMain.on('window:maximize', () => {
  const win = BrowserWindow.getFocusedWindow()
  win?.isMaximized() ? win.unmaximize() : win?.maximize()
})
ipcMain.on('window:close', () => BrowserWindow.getFocusedWindow()?.close())
