import React from 'react'
import useEditorStore from '../../store/editorStore'

export default function EditorTabs() {
  const { tabs, activeTab, setActiveTab, closeTab, dirtyFiles } = useEditorStore()

  if (tabs.length === 0) return <div className="tabs-bar empty" />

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
            <span className="tab-name">{isDirty ? `● ${name}` : name}</span>
            <span
              className="tab-close"
              onClick={e => { e.stopPropagation(); closeTab(tab.path) }}
            >✕</span>
          </div>
        )
      })}
    </div>
  )
}
