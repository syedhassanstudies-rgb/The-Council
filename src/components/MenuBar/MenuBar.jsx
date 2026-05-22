import React, { useState, useRef, useEffect } from 'react'

const MENUS = {
  File: [
    { label: 'New File',        shortcut: 'Ctrl+N',       action: 'newFile' },
    { label: 'Open Folder...',  shortcut: 'Ctrl+K Ctrl+O',action: 'openFolder' },
    { type: 'separator' },
    { label: 'Save',            shortcut: 'Ctrl+S',        action: 'save' },
    { label: 'Save All',        shortcut: 'Ctrl+Shift+S',  action: 'saveAll' },
    { type: 'separator' },
    { label: 'Close Tab',       shortcut: 'Ctrl+W',        action: 'closeTab' },
  ],
  Edit: [
    { label: 'Undo',            shortcut: 'Ctrl+Z',        action: 'undo' },
    { label: 'Redo',            shortcut: 'Ctrl+Y',        action: 'redo' },
    { type: 'separator' },
    { label: 'Cut',             shortcut: 'Ctrl+X',        action: 'cut' },
    { label: 'Copy',            shortcut: 'Ctrl+C',        action: 'copy' },
    { label: 'Paste',           shortcut: 'Ctrl+V',        action: 'paste' },
    { type: 'separator' },
    { label: 'Find in Editor',  shortcut: 'Ctrl+F',        action: 'find' },
    { label: 'Replace',         shortcut: 'Ctrl+H',        action: 'replace' },
    { label: 'Select All',      shortcut: 'Ctrl+A',        action: 'selectAll' },
  ],
  Selection: [
    { label: 'Select All',      shortcut: 'Ctrl+A',        action: 'selectAll' },
    { label: 'Expand Selection',shortcut: 'Shift+Alt+→',   action: 'expandSel' },
    { label: 'Add Cursor Above',shortcut: 'Ctrl+Alt+↑',    action: 'cursorUp' },
    { label: 'Add Cursor Below',shortcut: 'Ctrl+Alt+↓',    action: 'cursorDown' },
  ],
  View: [
    { label: 'Explorer',        shortcut: 'Ctrl+Shift+E',  action: 'showExplorer' },
    { label: 'Search',          shortcut: 'Ctrl+Shift+F',  action: 'showSearch' },
    { type: 'separator' },
    { label: 'Toggle Terminal', shortcut: 'Ctrl+`',        action: 'toggleTerminal' },
    { label: 'Toggle Agent Panel', shortcut: '',           action: 'toggleAgent' },
    { label: 'Toggle Sidebar',  shortcut: 'Ctrl+B',        action: 'toggleSidebar' },
    { type: 'separator' },
    { label: 'Word Wrap',       shortcut: 'Alt+Z',         action: 'wordWrap' },
  ],
  Go: [
    { label: 'Back',            shortcut: 'Alt+←',         action: 'goBack' },
    { label: 'Forward',         shortcut: 'Alt+→',         action: 'goForward' },
    { type: 'separator' },
    { label: 'Go to File...',   shortcut: 'Ctrl+P',        action: 'goToFile' },
    { label: 'Go to Line...',   shortcut: 'Ctrl+G',        action: 'goToLine' },
  ],
  Run: [
    { label: 'Run Council',     shortcut: '',              action: 'runCouncil' },
    { label: 'Stop Council',    shortcut: '',              action: 'stopCouncil' },
    { type: 'separator' },
    { label: 'Run File',        shortcut: 'F5',            action: 'runFile' },
  ],
  Terminal: [
    { label: 'New Terminal',    shortcut: 'Ctrl+Shift+`',  action: 'newTerminal' },
    { label: 'Toggle Terminal', shortcut: 'Ctrl+`',        action: 'toggleTerminal' },
    { type: 'separator' },
    { label: 'Clear Terminal',  shortcut: '',              action: 'clearTerminal' },
  ],
}

export default function MenuBar({ onAction }) {
  const [open, setOpen] = useState(null)
  const menuRef = useRef(null)

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(null)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Close on Escape
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') setOpen(null) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  function handleAction(action) {
    setOpen(null)
    onAction?.(action)
  }

  return (
    <nav className="menubar" ref={menuRef}>
      {Object.entries(MENUS).map(([name, items]) => (
        <div key={name} style={{ position: 'relative' }}>
          <button
            className={`menu-item ${open === name ? 'active' : ''}`}
            onClick={() => setOpen(open === name ? null : name)}
            onMouseEnter={() => open && open !== name && setOpen(name)}
          >
            {name}
          </button>

          {open === name && (
            <div className="menu-dropdown">
              {items.map((item, i) =>
                item.type === 'separator'
                  ? <div key={i} className="menu-separator" />
                  : (
                    <button
                      key={i}
                      className="menu-dropdown-item"
                      onClick={() => handleAction(item.action)}
                    >
                      <span className="menu-dropdown-label">{item.label}</span>
                      {item.shortcut && (
                        <span className="menu-dropdown-shortcut">{item.shortcut}</span>
                      )}
                    </button>
                  )
              )}
            </div>
          )}
        </div>
      ))}
    </nav>
  )
}
