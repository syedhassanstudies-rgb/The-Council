import React, { useRef, useEffect } from 'react'
import AgentCard from './AgentCard'
import AgentFeed from './AgentFeed'
import useEditorStore from '../../store/editorStore'

export default function AgentPanel({
  hidden = false,
  objective,
  onObjectiveChange,
  events,
  isRunning,
  onRun,
  onCancel,
}) {
  const { activeTab } = useEditorStore()
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [events])

  function handleKeyDown(e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) onRun?.()
  }

  const agentMap = {}
  for (const event of events) {
    if (event.type === 'agent_start') {
      agentMap[event.role] = {
        role: event.role,
        name: event.role,
        emoji: '🤖',
        status: 'thinking',
        output: null,
      }
    }
    if (event.type === 'agent_done') {
      agentMap[event.role] = {
        role: event.role,
        name: event.name,
        emoji: event.emoji,
        status: event.status === 'error' ? 'error' : 'done',
        output: event.output,
      }
    }
  }
  const agentCards = Object.values(agentMap)
  const openTabCount = useEditorStore.getState().tabs.length
  const fileName = activeTab ? activeTab.split(/[\\/]/).pop() : null

  return (
    <div
      className={`agent-panel${hidden ? ' agent-panel--hidden' : ''}`}
      aria-hidden={hidden}
    >
      <div className="agent-panel-header">
        <div className="agent-panel-header-left">
          <span className="material-symbols-outlined">smart_toy</span>
          <span className="agent-panel-title">The Council</span>
        </div>
        {isRunning && (
          <div className="council-live">
            <div className="live-dot" />
            LIVE
          </div>
        )}
      </div>

      <div className="agent-panel-body">
        <div className="council-input-section">
          <div className="council-input-label">Objective</div>
          <div className="council-input-wrap">
            <textarea
              className="council-input"
              placeholder="Describe the task for the council..."
              value={objective}
              onChange={e => onObjectiveChange?.(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isRunning}
              rows={3}
            />
            <div className="council-input-footer">
              {openTabCount > 0 ? (
                <div className="context-badge">
                  <span className="material-symbols-outlined">attach_file</span>
                  {openTabCount} open file{openTabCount !== 1 ? 's' : ''}
                  {fileName ? ` · ${fileName} active` : ''}
                </div>
              ) : (
                <div />
              )}
              <span className="shortcut-hint">Ctrl+Enter</span>
            </div>
          </div>
          {isRunning ? (
            <button className="cancel-btn" onClick={onCancel}>
              <span className="material-symbols-outlined">stop</span> Cancel
            </button>
          ) : (
            <button
              className="run-btn"
              onClick={onRun}
              disabled={!objective?.trim()}
            >
              <span className="material-symbols-outlined">play_arrow</span> Run Council
            </button>
          )}
        </div>

        {agentCards.length > 0 && (
          <div className="agent-section">
            <div className="agent-section-label">
              <span>Agents ({agentCards.length})</span>
            </div>
            {agentCards.map(a => (
              <AgentCard key={a.role} {...a} />
            ))}
          </div>
        )}

        {events.length > 0 && (
          <div className="feed-section">
            <div className="agent-section-label" style={{ marginBottom: 6 }}>
              <span>Live Feed</span>
            </div>
            <AgentFeed events={events} isRunning={isRunning} />
          </div>
        )}

        {events.length === 0 && !isRunning && (
          <div className="agent-placeholder">
            <span className="material-symbols-outlined">group_work</span>
            <p>The Council is ready</p>
            <p>Describe a task above and hit Run</p>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  )
}
