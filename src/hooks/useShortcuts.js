import { useEffect } from 'react'

export default function useShortcuts({ onToggleTerminal, onNewFile, onFind }) {
  useEffect(() => {
    const handler = (e) => {
      const ctrl = e.ctrlKey || e.metaKey

      // Ctrl+` → toggle terminal
      if (ctrl && e.key === '`') {
        e.preventDefault()
        onToggleTerminal?.()
      }
      // Ctrl+B → toggle sidebar
      if (ctrl && e.key === 'b') {
        e.preventDefault()
      }
      // Ctrl+Shift+P → command palette
      if (ctrl && e.shiftKey && e.key === 'P') {
        e.preventDefault()
        onFind?.()
      }
      // Ctrl+N → new file
      if (ctrl && e.key === 'n') {
        e.preventDefault()
        onNewFile?.()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onToggleTerminal, onNewFile, onFind])
}
