import { useEffect } from 'react'

export default function useShortcuts({
  onToggleTerminal,
  onToggleSidebar,
  onNewFile,
  onFind,
  onGoToFile,
  onSave,
}) {
  useEffect(() => {
    const handler = (e) => {
      const ctrl = e.ctrlKey || e.metaKey

      if (ctrl && e.key === '`') {
        e.preventDefault()
        onToggleTerminal?.()
      }
      if (ctrl && e.key === 'b') {
        e.preventDefault()
        onToggleSidebar?.()
      }
      if (ctrl && e.shiftKey && (e.key === 'F' || e.key === 'f')) {
        e.preventDefault()
        onFind?.()
      }
      if (ctrl && (e.key === 'p' || e.key === 'P')) {
        e.preventDefault()
        onGoToFile?.()
      }
      if (ctrl && e.key === 'n') {
        e.preventDefault()
        onNewFile?.()
      }
      if (ctrl && e.key === 's') {
        e.preventDefault()
        onSave?.()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onToggleTerminal, onToggleSidebar, onNewFile, onFind, onGoToFile, onSave])
}
