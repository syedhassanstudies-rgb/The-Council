import React from 'react'

export default function AgentCard({ name, emoji, status, output }) {
  return (
    <div className="agent-card">
      <div className={`agent-card-bar ${status}`} />
      <div className="agent-card-header">
        <div className="agent-icon">{emoji}</div>
        <span className="agent-name">{name}</span>
        <span className={`agent-status-badge ${status}`}>
          {status === 'thinking' ? '⟳ Working' : status === 'done' ? '✓ Done' : '✗ Error'}
        </span>
      </div>
      {output && (
        <div className="agent-output">
          <pre>{output.slice(0, 400)}{output.length > 400 ? '...' : ''}</pre>
        </div>
      )}
    </div>
  )
}
