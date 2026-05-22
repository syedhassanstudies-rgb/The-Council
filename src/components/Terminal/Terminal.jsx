import React, { useState, useMemo } from 'react'
import useEditorStore from '../../store/editorStore'

const TABS = ['Problems', 'Output', 'Terminal']

export default function Terminal({ onClose, councilEvents = [] }) {
  const [activeTab, setActiveTab] = useState('Output')
  const { rootPath } = useEditorStore()
  const cwd = rootPath ? rootPath.split(/[\\/]/).pop() : 'workspace'

  const outputLines = useMemo(() => {
    return councilEvents
      .filter(e => e.message)
      .map(e => `[${e.type}] ${e.message}`)
  }, [councilEvents])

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
              <span style={{ color: 'var(--outline)' }}>@</span>
              <span className="terminal-path">~/{cwd}</span>
              <span style={{ color: 'var(--on-surface-variant)' }}>&nbsp;$&nbsp;</span>
              <span style={{ color: 'var(--on-surface)' }}>
                Shell integration coming soon. Use Output for council logs.
              </span>
            </div>
          </>
        )}
        {activeTab === 'Problems' && (
          <div
            style={{
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 14 }}>
              check_circle
            </span>
            No problems detected
          </div>
        )}
        {activeTab === 'Output' && (
          <div className="terminal-output-log">
            {outputLines.length === 0 ? (
              <div style={{ color: 'var(--on-surface-variant)' }}>
                Council output will appear here when you run agents.
              </div>
            ) : (
              outputLines.map((line, i) => (
                <div key={i} className="terminal-line">
                  {line}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  )
}
