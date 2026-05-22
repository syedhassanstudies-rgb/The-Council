import React, { useState } from 'react'

export default function AgentCard({ role, name, emoji, status, output }) {
  const [expanded, setExpanded] = useState(false)
  const display = output || ''
  const limit = 400
  const needsTruncate = display.length > limit

  return (
    <div className="agent-card">
      <div className={`agent-card-bar ${status}`} />
      <div className="agent-card-header">
        <div className="agent-icon">{emoji}</div>
        <span className="agent-name">{name}</span>
        <span className={`agent-status-badge ${status}`}>
          {status === 'thinking'
            ? 'Working'
            : status === 'done'
              ? 'Done'
              : 'Error'}
        </span>
      </div>
      {display && (
        <div className="agent-output">
          <pre>{expanded || !needsTruncate ? display : `${display.slice(0, limit)}...`}</pre>
          {needsTruncate && (
            <button
              type="button"
              className="agent-expand-btn"
              onClick={() => setExpanded(e => !e)}
            >
              {expanded ? 'Show less' : 'Show full output'}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
