import React, { useRef } from 'react'
import Editor from '@monaco-editor/react'
import useEditorStore from '../../store/editorStore'

const LANG_MAP = {
  js: 'javascript', jsx: 'javascript',
  ts: 'typescript', tsx: 'typescript',
  py: 'python', css: 'css', html: 'html',
  json: 'json', md: 'markdown', yml: 'yaml', yaml: 'yaml',
}

function getLanguage(filePath) {
  if (!filePath) return 'plaintext'
  const ext = filePath.split('.').pop()
  return LANG_MAP[ext] || 'plaintext'
}

export default function MonacoEditor() {
  const editorRef = useRef(null)
  const { activeTab, fileContents, setFileContent, markDirty, markClean } = useEditorStore()

  const content = activeTab ? (fileContents[activeTab] ?? '') : ''
  const language = getLanguage(activeTab)

  function handleMount(editor) {
    editorRef.current = editor
  }

  async function handleChange(value) {
    if (!activeTab) return
    setFileContent(activeTab, value)
    markDirty(activeTab)
  }

  async function handleSave() {
    if (!activeTab) return
    await window.electronAPI?.writeFile(activeTab, fileContents[activeTab])
    markClean(activeTab)
  }

  // Ctrl+S to save
  React.useEffect(() => {
    const down = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault()
        handleSave()
      }
    }
    window.addEventListener('keydown', down)
    return () => window.removeEventListener('keydown', down)
  }, [activeTab, fileContents])

  if (!activeTab) {
    return (
      <div className="editor-empty">
        <p>⚖️ Open a file from the explorer to start editing</p>
      </div>
    )
  }

  return (
    <Editor
      height="100%"
      theme="vs-dark"
      language={language}
      value={content}
      onMount={handleMount}
      onChange={handleChange}
      options={{
        fontSize: 14,
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        fontLigatures: true,
        minimap: { enabled: true },
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        formatOnPaste: true,
        formatOnType: true,
        tabSize: 2,
        wordWrap: 'on',
        lineNumbers: 'on',
        glyphMargin: true,
        folding: true,
        renderWhitespace: 'selection',
      }}
    />
  )
}