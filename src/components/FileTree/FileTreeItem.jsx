import React, { useState } from 'react'
import useEditorStore from '../../store/editorStore'

const EXT_COLORS = {
  js: '#f0a500', jsx: '#61dafb', ts: '#3178c6', tsx: '#61dafb',
  py: '#3572a5', css: '#563d7c', html: '#e34c26', json: '#8bc34a',
  md: '#adc6ff', yml: '#cb171e', yaml: '#cb171e',
}
const EXT_ICONS = {
  js: 'javascript', jsx: 'code', ts: 'data_object', tsx: 'code',
  py: 'code', css: 'css', html: 'html', json: 'data_object',
  md: 'description', yml: 'settings', yaml: 'settings',
}

function getFileStyle(name) {
  const ext = name.split('.').pop()
  return { icon: EXT_ICONS[ext] || 'description', color: EXT_COLORS[ext] || 'var(--on-surface-variant)' }
}

export default function FileTreeItem({ item, depth }) {
  const [open, setOpen] = useState(false)
  const [children, setChildren] = useState([])
  const { openFile, setFileContent, activeTab } = useEditorStore()

  async function handleClick() {
    try {
      if (item.isDirectory) {
        if (!open) {
          const entries = await window.electronAPI?.readDir(item.path)
          setChildren(entries || [])
        }
        setOpen(!open)
      } else {
        const content = await window.electronAPI?.readFile(item.path)
        setFileContent(item.path, content)
        openFile({ name: item.name, path: item.path })
      }
    } catch (err) {
      window.alert(err.message || 'File operation failed')
    }
  }

  const indent = 8 + depth * 16
  const isActive = !item.isDirectory && activeTab === item.path
  const style = item.isDirectory ? null : getFileStyle(item.name)

  return (
    <div>
      <div
        className={`file-tree-item ${isActive ? 'active' : ''}`}
        style={{ paddingLeft: indent }}
        onClick={handleClick}
      >
        {item.isDirectory ? (
          <>
            <span className="material-symbols-outlined" style={{fontSize:16, color:'var(--on-surface-variant)', transform: open ? 'rotate(0)' : 'rotate(-90deg)', transition:'transform 0.15s'}}>
              expand_more
            </span>
            <span className="material-symbols-outlined" style={{fontSize:16, color: open ? 'var(--primary)' : 'var(--secondary)'}}>
              {open ? 'folder_open' : 'folder'}
            </span>
          </>
        ) : (
          <span className="material-symbols-outlined" style={{fontSize:16, color: style.color}}>
            {style.icon}
          </span>
        )}
        <span className="item-name">{item.name}</span>
      </div>

      {item.isDirectory && open && (
        <div>
          {children
            .sort((a, b) => b.isDirectory - a.isDirectory || a.name.localeCompare(b.name))
            .map(child => (
              <FileTreeItem key={child.path} item={child} depth={depth + 1} />
            ))}
        </div>
      )}
    </div>
  )
}
