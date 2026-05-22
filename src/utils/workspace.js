import useEditorStore from '../store/editorStore'

export async function openWorkspaceFolder(path) {
  if (!path) return
  await window.electronAPI?.setWorkspace?.(path)
  const { setRootPath, setFileTree } = useEditorStore.getState()
  setRootPath(path)
  const entries = await window.electronAPI?.readDir(path)
  setFileTree(entries || [])
}
