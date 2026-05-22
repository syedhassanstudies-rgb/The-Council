import React from 'react'
import useEditorStore from '../../store/editorStore'
import FileTreeItem from './FileTreeItem'
import { openWorkspaceFolder } from '../../utils/workspace'

export default function FileTree() {
  const { rootPath } = useEditorStore()

  async function openFolder() {
    const path = await window.electronAPI?.openDialog()
    await openWorkspaceFolder(path)
  }

  const folderName = rootPath ? rootPath.split(/[\\/]/).pop() : ''
  const fileTree = useEditorStore(s => s.fileTree)

  return (
    <div className="file-tree">
      <div className="file-tree-header">
        <span>Explorer</span>
        <button onClick={openFolder} title="Open Folder">
          <span className="material-symbols-outlined">folder_open</span>
        </button>
      </div>

      {rootPath ? (
        <div className="file-tree-body">
          <div
            className="file-tree-item"
            style={{
              fontWeight: 700,
              color: 'var(--on-surface)',
              paddingLeft: 8,
            }}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 16, color: 'var(--primary)' }}
            >
              expand_more
            </span>
            <span
              className="item-name"
              style={{
                textTransform: 'uppercase',
                fontSize: 11,
                letterSpacing: '0.06em',
              }}
            >
              {folderName}
            </span>
          </div>
          {fileTree
            .sort(
              (a, b) =>
                b.isDirectory - a.isDirectory || a.name.localeCompare(b.name)
            )
            .map(item => (
              <FileTreeItem key={item.path} item={item} depth={1} />
            ))}
        </div>
      ) : (
        <div className="file-tree-empty">
          <span className="material-symbols-outlined">folder_open</span>
          <p>No folder open</p>
          <button className="open-folder-btn-main" onClick={openFolder}>
            Open Folder
          </button>
        </div>
      )}
    </div>
  )
}
