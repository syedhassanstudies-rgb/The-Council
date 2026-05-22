import React from 'react'
import useEditorStore from '../../store/editorStore'

export default function Breadcrumbs() {
  const { activeTab, rootPath } = useEditorStore()

  if (!activeTab) return <div className="breadcrumbs" />

  const root = rootPath ? rootPath.split(/[\\/]/).pop() : 'Project'
  const relative = activeTab.replace(rootPath || '', '').replace(/^[\\/]/, '')
  const parts = relative.split(/[\\/]/).filter(Boolean)

  return (
    <div className="breadcrumbs">
      <span className="breadcrumb-seg">{root}</span>
      {parts.map((part, i) => (
        <React.Fragment key={i}>
          <span className="material-symbols-outlined breadcrumb-sep" style={{fontSize:14,color:'var(--outline)'}}>chevron_right</span>
          <span className={`breadcrumb-seg ${i === parts.length - 1 ? 'active' : ''}`}
            style={i === parts.length - 1 ? {color:'var(--on-surface)'} : {}}>
            {part}
          </span>
        </React.Fragment>
      ))}
    </div>
  )
}
