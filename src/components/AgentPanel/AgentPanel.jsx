import React, { useState, useRef, useEffect } from 'react'
import useSSE from '../../hooks/useSSE'
import AgentCard from './AgentCard'
import AgentFeed from './AgentFeed'
import useEditorStore from '../../store/editorStore'

export default function AgentPanel() {
  const [input, setInput] = useState('')
  const { events, isRunning, runCouncil, cancel } = useSSE()
  const { activeTab, fileContents } = useEditorStore()
  const bottomRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [events])

  function handleRun() {
    if (!input.trim() || isRunning) return
    const context = activeTab ? (fileContents[activeTab] || '') : ''
    runCouncil(input.trim(), context)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleRun()
  }

  const agentMap = {}
  for (const event of events) {
    if (event.type === 'agent_start') {
      agentMap[event.role] = { name: event.role, emoji: '🤖', status: 'thinking', output: null }
    }
    if (event.type === 'agent_done') {
      agentMap[event.role] = {
        name: event.name, emoji: event.emoji,
        status: event.status === 'error' ? 'error' : 'done',
        output: event.output
      }
    }
  }
  const agentCards = Object.values(agentMap)
  const fileName = activeTab ? activeTab.split(/[\\/]/).pop() : null

  return (
    <div className="agent-panel">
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
        {/* Input */}
        <div className="council-input-section">
          <div className="council-input-label">Objective</div>
          <div className="council-input-wrap">
            <textarea
              className="council-input"
              placeholder="Describe the task for the council..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isRunning}
              rows={3}
            />
            <div className="council-input-footer">
              {fileName ? (
                <div className="context-badge">
                  <span className="material-symbols-outlined">attach_file</span>
                  {fileName}
                </div>
              ) : <div />}
              <span className="shortcut-hint">Ctrl+Enter</span>
            </div>
          </div>
          {isRunning
            ? <button className="cancel-btn" onClick={cancel}>
                <span className="material-symbols-outlined">stop</span> Cancel
              </button>
            : <button className="run-btn" onClick={handleRun} disabled={!input.trim()}>
                <span className="material-symbols-outlined">play_arrow</span> Run Council
              </button>
          }
        </div>

        {/* Agent Cards */}
        {agentCards.length > 0 && (
          <div className="agent-section">
            <div className="agent-section-label">
              <span>Agents ({agentCards.length})</span>
            </div>
            {agentCards.map(a => <AgentCard key={a.name} {...a} />)}
          </div>
        )}

        {/* Live Feed */}
        {events.length > 0 && (
          <div className="feed-section">
            <div className="agent-section-label" style={{marginBottom:6}}>
              <span>Live Feed</span>
              <span className="material-symbols-outlined" style={{fontSize:14, cursor:'pointer', color:'var(--outline)'}}>clear_all</span>
            </div>
            <AgentFeed events={events} isRunning={isRunning} />
          </div>
        )}

        {/* Empty state */}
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
