import { create } from 'zustand'

const useEditorStore = create((set, get) => ({
  // Open folder
  rootPath: null,
  setRootPath: (path) => set({ rootPath: path }),

  // File tree
  fileTree: [],
  setFileTree: (tree) => set({ fileTree: tree }),

  // Open tabs
  tabs: [],
  activeTab: null,

  openFile: (file) => {
    const { tabs } = get()
    const exists = tabs.find(t => t.path === file.path)
    if (!exists) {
      set({ tabs: [...tabs, file], activeTab: file.path })
    } else {
      set({ activeTab: file.path })
    }
  },

  closeTab: (filePath) => {
    const { tabs, activeTab } = get()
    const newTabs = tabs.filter(t => t.path !== filePath)
    let newActive = activeTab
    if (activeTab === filePath) {
      const idx = tabs.findIndex(t => t.path === filePath)
      newActive = newTabs[idx]?.path || newTabs[idx - 1]?.path || null
    }
    set({ tabs: newTabs, activeTab: newActive })
  },

  setActiveTab: (path) => set({ activeTab: path }),

  // File contents cache
  fileContents: {},
  setFileContent: (path, content) =>
    set(state => ({ fileContents: { ...state.fileContents, [path]: content } })),

  // Dirty (unsaved) files
  dirtyFiles: new Set(),
  markDirty: (path) =>
    set(state => ({ dirtyFiles: new Set([...state.dirtyFiles, path]) })),
  markClean: (path) =>
    set(state => {
      const d = new Set(state.dirtyFiles)
      d.delete(path)
      return { dirtyFiles: d }
    }),
}))

export default useEditorStore
