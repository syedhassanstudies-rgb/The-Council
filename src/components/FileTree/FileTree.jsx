import React, { useState } from 'react'
import useEditorStore from '../../store/editorStore'
import FileTreeItem from './FileTreeItem'

export default function FileTree() {
  const { rootPath, setRootPath, fileTree, setFileTree } = useEditorStore()

  async function openFolder() {
    const path = await window.electronAPI?.openDialog()
    if (!path) return
    setRootPath(path)
    const entries = await window.electronAPI?.readDir(path)
    setFileTree(entries || [])
  }

  return (
    <div className="file-tree">
      <div className="file-tree-header">
        <span>EXPLORER</span>
        <button className="open-folder-btn" onClick={openFolder} title="Open Folder">
          📂
        </button>
      </div>

      {rootPath ? (
        <div className="file-tree-body">
          {fileTree
            .sort((a, b) => b.isDirectory - a.isDirectory || a.name.localeCompare(b.name))
            .map(item => (
              <FileTreeItem key={item.path} item={item} depth={0} />
            ))}
        </div>
      ) : (
        <div className="file-tree-empty">
          <p>No folder open</p>
          <button onClick={openFolder}>Open Folder</button>
        </div>
      )}
    </div>
  )
}
