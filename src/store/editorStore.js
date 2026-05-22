import { create } from 'zustand'

const useEditorStore = create((set, get) => ({
  rootPath: null,
  setRootPath: (path) => set({ rootPath: path }),

  fileTree: [],
  setFileTree: (tree) => set({ fileTree: tree }),

  tabs: [],
  activeTab: null,

  editorInstance: null,
  setEditorInstance: (editor) => set({ editorInstance: editor }),

  openFile: (file) => {
    const { tabs } = get()
    const exists = tabs.find(t => t.path === file.path)
    if (!exists) {
      set({ tabs: [...tabs, file], activeTab: file.path })
    } else {
      set({ activeTab: file.path })
    }
  },

  closeTab: (filePath, { force = false } = {}) => {
    const { tabs, activeTab, dirtyFiles, fileContents } = get()
    if (!force && dirtyFiles.has(filePath)) {
      return { needsConfirm: true, filePath }
    }
    const newTabs = tabs.filter(t => t.path !== filePath)
    let newActive = activeTab
    if (activeTab === filePath) {
      const idx = tabs.findIndex(t => t.path === filePath)
      newActive = newTabs[idx]?.path || newTabs[idx - 1]?.path || null
    }
    const nextContents = { ...fileContents }
    delete nextContents[filePath]
    const d = new Set(dirtyFiles)
    d.delete(filePath)
    set({
      tabs: newTabs,
      activeTab: newActive,
      fileContents: nextContents,
      dirtyFiles: d,
    })
    return { needsConfirm: false }
  },

  setActiveTab: (path) => set({ activeTab: path }),

  fileContents: {},
  setFileContent: (path, content) =>
    set(state => ({ fileContents: { ...state.fileContents, [path]: content } })),

  dirtyFiles: new Set(),
  markDirty: (path) =>
    set(state => ({ dirtyFiles: new Set([...state.dirtyFiles, path]) })),
  markClean: (path) =>
    set(state => {
      const d = new Set(state.dirtyFiles)
      d.delete(path)
      return { dirtyFiles: d }
    }),

  buildCouncilContext: () => {
    const { tabs, fileContents, activeTab } = get()
    const parts = []
    for (const tab of tabs) {
      const content = fileContents[tab.path]
      if (content == null) continue
      const label = tab.path === activeTab ? `${tab.name} (active)` : tab.name
      const snippet =
        content.length > 8000
          ? content.slice(0, 8000) + '\n... [truncated]'
          : content
      parts.push(`--- ${label}: ${tab.path} ---\n${snippet}`)
    }
    let result = parts.join('\n\n')
    const maxLen = 180000
    if (result.length > maxLen) {
      result = result.slice(0, maxLen) + '\n... [context truncated]'
    }
    return result
  },
}))

export default useEditorStore
