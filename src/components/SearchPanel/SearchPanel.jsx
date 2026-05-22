import React, { useState, useEffect, useCallback } from 'react'
import useEditorStore from '../../store/editorStore'

export default function SearchPanel() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [allFiles, setAllFiles] = useState([])
  const { rootPath, setFileContent, openFile } = useEditorStore()

  const refreshFileIndex = useCallback(async () => {
    if (!rootPath || !window.electronAPI?.collectFiles) {
      setAllFiles([])
      return
    }
    try {
      const files = await window.electronAPI.collectFiles(rootPath)
      setAllFiles(files.filter(f => !f.isDirectory))
    } catch {
      setAllFiles([])
    }
  }, [rootPath])

  useEffect(() => {
    refreshFileIndex()
  }, [refreshFileIndex])

  async function handleSearch(e) {
    const q = e.target.value
    setQuery(q)
    if (!q.trim()) {
      setResults([])
      return
    }

    const lower = q.toLowerCase()
    const matches = []

    for (const file of allFiles) {
      if (file.name.toLowerCase().includes(lower)) {
        matches.push({ type: 'filename', file, text: file.name })
        if (matches.length >= 50) break
      }
    }
    setResults(matches)
  }

  async function openResult(file) {
    const content = await window.electronAPI?.readFile(file.path)
    setFileContent(file.path, content)
    openFile({ name: file.name, path: file.path })
  }

  return (
    <div className="file-tree" style={{ width: 240 }}>
      <div className="file-tree-header">
        <span>Search</span>
      </div>
      <div style={{ padding: '8px' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'var(--surface-container-lowest)',
            border: '1px solid var(--outline-variant)',
            borderRadius: 'var(--r-md)',
            padding: '4px 8px',
          }}
        >
          <span
            className="material-symbols-outlined"
            style={{ fontSize: 15, color: 'var(--on-surface-variant)' }}
          >
            search
          </span>
          <input
            value={query}
            onChange={handleSearch}
            placeholder="Search files..."
            autoFocus
            style={{
              background: 'none',
              border: 'none',
              outline: 'none',
              color: 'var(--on-surface)',
              fontSize: 13,
              fontFamily: 'Inter, sans-serif',
              width: '100%',
            }}
          />
        </div>
      </div>

      <div className="file-tree-body">
        {results.length === 0 && query && (
          <div
            style={{
              padding: '12px 16px',
              color: 'var(--on-surface-variant)',
              fontSize: 12,
            }}
          >
            No results for &quot;{query}&quot;
          </div>
        )}
        {results.map((r, i) => (
          <div
            key={r.file.path}
            className="file-tree-item"
            style={{ paddingLeft: 16 }}
            onClick={() => openResult(r.file)}
          >
            <span
              className="material-symbols-outlined"
              style={{ fontSize: 15, color: 'var(--primary)' }}
            >
              description
            </span>
            <span className="item-name">{r.file.name}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
