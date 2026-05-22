import React from 'react'

function getTime() {
  return new Date().toLocaleTimeString('en-US', {hour12:false, hour:'2-digit', minute:'2-digit', second:'2-digit'})
}

const TAG_MAP = {
  manager:      { label: '[INIT]',  cls: 'manager' },
  plan:         { label: '[PLAN]',  cls: 'plan' },
  agent_start:  { label: '[WORK]',  cls: 'start' },
  agent_done:   { label: '[DONE]',  cls: 'done' },
  council_done: { label: '[END]',   cls: 'complete' },
  error:        { label: '[ERR]',   cls: 'error' },
}

export default function AgentFeed({ events, isRunning }) {
  return (
    <div className="feed-console">
      {events.map((event, i) => {
        const tag = TAG_MAP[event.type] || { label: '[LOG]', cls: 'plan' }
        const msg = event.message || (event.type === 'agent_done' ? `${event.name} finished` : '')
        if (!msg) return null
        return (
          <div key={i} className="feed-row">
            <span className="feed-time">{getTime()}</span>
            <span className={`feed-tag ${tag.cls}`}>{tag.label}</span>
            <span className="feed-msg">{msg}</span>
          </div>
        )
      })}
      {isRunning && (
        <div className="feed-cursor">
          <span>&gt;</span>
          <div className="feed-blink" />
        </div>
      )}
    </div>
  )
}
