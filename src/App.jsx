import React from 'react'
import FileTree from './components/FileTree/FileTree'
import MonacoEditor from './components/Editor/MonacoEditor'
import EditorTabs from './components/Editor/EditorTabs'
import StatusBar from './components/StatusBar/StatusBar'
import AgentPanel from './components/AgentPanel/AgentPanel'

export default function App() {
  return (
    <div className="app-shell">
      {/* Custom title bar */}
      <div className="titlebar">
        <span className="titlebar-title">⚖️ The Council</span>
        <div className="titlebar-controls">
          <button onClick={() => window.electronAPI?.minimize()}>─</button>
          <button onClick={() => window.electronAPI?.maximize()}>□</button>
          <button className="close" onClick={() => window.electronAPI?.close()}>✕</button>
        </div>
      </div>

      {/* Main layout */}
      <div className="main-layout">
        <FileTree />
        <div className="editor-area">
          <EditorTabs />
          <MonacoEditor />
        </div>
        <AgentPanel />
      </div>

      <StatusBar />
    </div>
  )
}
