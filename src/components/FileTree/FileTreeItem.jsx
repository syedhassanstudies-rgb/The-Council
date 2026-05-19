import React, { useState } from 'react'
import useEditorStore from '../../store/editorStore'

const FILE_ICONS = {
  js: '🟨', jsx: '⚛️', ts: '🔷', tsx: '⚛️',
  py: '🐍', css: '🎨', html: '🌐', json: '📋',
  md: '📝', yml: '⚙️', yaml: '⚙️', txt: '📄',
}

function getIcon(name, isDir) {
  if (isDir) return '📁'
  const ext = name.split('.').pop()
  return FILE_ICONS[ext] || '📄'
}

export default function FileTreeItem({ item, depth }) {
  const [open, setOpen] = useState(false)
  const [children, setChildren] = useState([])
  const { openFile, setFileContent, activeTab } = useEditorStore()

  async function handleClick() {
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
  }

  return (
    <div>
      <div
        className={`file-tree-item ${!item.isDirectory && activeTab === item.path ? 'active' : ''}`}
        style={{ paddingLeft: `${12 + depth * 16}px` }}
        onClick={handleClick}
      >
        <span className="item-icon">
          {item.isDirectory ? (open ? '📂' : '📁') : getIcon(item.name, false)}
        </span>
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
