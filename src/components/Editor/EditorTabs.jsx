import React from 'react'
import useEditorStore from '../../store/editorStore'

const FILE_ICONS = {
  js: 'javascript',
  jsx: 'code',
  ts: 'data_object',
  tsx: 'code',
  py: 'code',
  css: 'css',
  html: 'html',
  json: 'data_object',
  md: 'description',
  yml: 'settings',
  yaml: 'settings',
  txt: 'article',
}

function getIcon(name) {
  const ext = name?.split('.').pop() || ''
  return FILE_ICONS[ext] || 'description'
}

export default function EditorTabs({ onCloseWithConfirm: _unused }) {
  const { tabs, activeTab, setActiveTab, closeTab, dirtyFiles } = useEditorStore()

  function handleClose(e, tabPath) {
    e.stopPropagation()
    const result = closeTab(tabPath)
    if (result?.needsConfirm) {
      const ok = window.confirm('Discard unsaved changes in this tab?')
      if (ok) closeTab(tabPath, { force: true })
    }
  }

  if (tabs.length === 0) return <div className="tabs-bar" />

  return (
    <div className="tabs-bar">
      {tabs.map(tab => {
        const name = tab.path.split(/[\\/]/).pop()
        const isActive = tab.path === activeTab
        const isDirty = dirtyFiles.has(tab.path)
        return (
          <div
            key={tab.path}
            className={`tab ${isActive ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.path)}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 15 }}>
              {getIcon(name)}
            </span>
            <span className="tab-name">{name}</span>
            {isDirty && <div className="tab-dirty" />}
            <div className="tab-close" onClick={e => handleClose(e, tab.path)}>
              <span className="material-symbols-outlined">close</span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
