import React from 'react'

const items = [
  { icon: 'folder_open', label: 'Explorer', id: 'explorer' },
  { icon: 'search',      label: 'Search',   id: 'search' },
  { icon: 'account_tree',label: 'Source Control', id: 'git' },
  { icon: 'extension',   label: 'Extensions', id: 'ext' },
  { icon: 'smart_toy',   label: 'AI Council', id: 'ai' },
]

export default function ActivityBar({ active, setActive }) {
  return (
    <div className="activity-bar">
      <div className="activity-bar-top">
        {items.map(item => (
          <button
            key={item.id}
            className={`activity-btn ${active === item.id ? 'active' : ''}`}
            title={item.label}
            onClick={() => setActive(item.id)}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
          </button>
        ))}
      </div>
      <div className="activity-bar-bottom">
        <button className="activity-btn" title="Account">
          <span className="material-symbols-outlined">account_circle</span>
        </button>
        <button className="activity-btn" title="Settings">
          <span className="material-symbols-outlined">settings</span>
        </button>
      </div>
    </div>
  )
}
