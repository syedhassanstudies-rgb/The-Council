import React, { useState } from 'react'
import useEditorStore from '../../store/editorStore'

const TABS = ['Problems', 'Output', 'Terminal']

export default function Terminal({ onClose }) {
  const [activeTab, setActiveTab] = useState('Terminal')
  const { rootPath } = useEditorStore()
  const cwd = rootPath ? rootPath.split(/[\\/]/).pop() : 'workspace'

  return (
    <div className="terminal-panel">
      <div className="terminal-tabs">
        {TABS.map(t => (
          <button
            key={t}
            className={`terminal-tab ${activeTab === t ? 'active' : ''}`}
            onClick={() => setActiveTab(t)}
          >
            {t}
          </button>
        ))}
        <div className="terminal-actions">
          <button className="terminal-action-btn" title="New Terminal">
            <span className="material-symbols-outlined">add</span>
          </button>
          <button className="terminal-action-btn" title="Split">
            <span className="material-symbols-outlined">splitscreen</span>
          </button>
          <button className="terminal-action-btn" title="Close" onClick={onClose}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      </div>

      <div className="terminal-body">
        {activeTab === 'Terminal' && (
          <>
            <div className="terminal-line">
              <span className="terminal-prompt">council</span>
              <span style={{color:'var(--outline)'}}>@</span>
              <span className="terminal-path">~/{cwd}</span>
              <span style={{color:'var(--on-surface-variant)'}}>&nbsp;$&nbsp;</span>
              <span style={{color:'var(--on-surface)'}}>The Council IDE is ready.</span>
            </div>
            <div className="terminal-line" style={{marginTop: 4}}>
              <span className="terminal-prompt">council</span>
              <span style={{color:'var(--outline)'}}>@</span>
              <span className="terminal-path">~/{cwd}</span>
              <span style={{color:'var(--on-surface-variant)'}}>&nbsp;$&nbsp;</span>
              <span className="terminal-cursor">_</span>
            </div>
          </>
        )}
        {activeTab === 'Problems' && (
          <div style={{color:'var(--success)', display:'flex', alignItems:'center', gap:6}}>
            <span className="material-symbols-outlined" style={{fontSize:14}}>check_circle</span>
            No problems detected
          </div>
        )}
        {activeTab === 'Output' && (
          <div style={{color:'var(--on-surface-variant)'}}>No output yet.</div>
        )}
      </div>
    </div>
  )
}
