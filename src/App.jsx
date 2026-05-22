import React, { useState, useCallback } from 'react'
import ActivityBar from './components/ActivityBar/ActivityBar'
import MenuBar from './components/MenuBar/MenuBar'
import FileTree from './components/FileTree/FileTree'
import SearchPanel from './components/SearchPanel/SearchPanel'
import MonacoEditor from './components/Editor/MonacoEditor'
import EditorTabs from './components/Editor/EditorTabs'
import Breadcrumbs from './components/Editor/Breadcrumbs'
import AgentPanel from './components/AgentPanel/AgentPanel'
import Terminal from './components/Terminal/Terminal'
import StatusBar from './components/StatusBar/StatusBar'
import useEditorStore from './store/editorStore'
import useShortcuts from './hooks/useShortcuts'

export default function App() {
  const [activeActivity, setActiveActivity] = useState('explorer')
  const [showTerminal, setShowTerminal] = useState(true)
  const [showSidebar, setShowSidebar] = useState(true)
  const [showAgent, setShowAgent] = useState(true)

  const { activeTab, tabs, closeTab, fileContents } = useEditorStore()

  // Handle all menu actions
  const handleMenuAction = useCallback(async (action) => {
    switch (action) {
      case 'openFolder': {
        const path = await window.electronAPI?.openDialog()
        if (path) {
          const { setRootPath, setFileTree } = useEditorStore.getState()
          setRootPath(path)
          const entries = await window.electronAPI?.readDir(path)
          setFileTree(entries || [])
        }
        break
      }
      case 'save': {
        const { activeTab, fileContents, markClean } = useEditorStore.getState()
        if (activeTab) {
          await window.electronAPI?.writeFile(activeTab, fileContents[activeTab] || '')
          markClean(activeTab)
        }
        break
      }
      case 'saveAll': {
        const { tabs, fileContents, markClean } = useEditorStore.getState()
        for (const tab of tabs) {
          await window.electronAPI?.writeFile(tab.path, fileContents[tab.path] || '')
          markClean(tab.path)
        }
        break
      }
      case 'closeTab': {
        const { activeTab, closeTab } = useEditorStore.getState()
        if (activeTab) closeTab(activeTab)
        break
      }
      case 'toggleTerminal':
        setShowTerminal(p => !p)
        break
      case 'toggleAgent':
        setShowAgent(p => !p)
        break
      case 'toggleSidebar':
        setShowSidebar(p => !p)
        break
      case 'showExplorer':
        setActiveActivity('explorer')
        setShowSidebar(true)
        break
      case 'showSearch':
        setActiveActivity('search')
        setShowSidebar(true)
        break
      case 'newFile':
        // Future: prompt for name and create file
        break
      default:
        break
    }
  }, [])

  // Keyboard shortcuts
  useShortcuts({
    onToggleTerminal: () => setShowTerminal(p => !p),
    onNewFile: () => handleMenuAction('newFile'),
    onFind: () => { setActiveActivity('search'); setShowSidebar(true) },
  })

  const renderSidebar = () => {
    if (!showSidebar) return null
    if (activeActivity === 'search') return <SearchPanel />
    if (activeActivity === 'explorer') return <FileTree />
    // Placeholder for other panels
    return (
      <div className="file-tree">
        <div className="file-tree-header">
          <span>{activeActivity.toUpperCase()}</span>
        </div>
        <div className="file-tree-empty">
          <span className="material-symbols-outlined">construction</span>
          <p>Coming soon</p>
        </div>
      </div>
    )
  }

  return (
    <div className="app-shell">
      {/* Title + Menu Bar */}
      <div className="titlebar">
        <div className="titlebar-left">
          <span className="titlebar-logo">⚖ THE COUNCIL</span>
          <MenuBar onAction={handleMenuAction} />
        </div>
        <div className="titlebar-center">
          <div className="search-bar" onClick={() => { setActiveActivity('search'); setShowSidebar(true) }}>
            <span className="material-symbols-outlined">search</span>
            <input placeholder="Search files... (Ctrl+Shift+F)" readOnly />
          </div>
        </div>
        <div className="titlebar-right">
          <button className="win-btn" onClick={() => window.electronAPI?.minimize()}>
            <span className="material-symbols-outlined">minimize</span>
          </button>
          <button className="win-btn" onClick={() => window.electronAPI?.maximize()}>
            <span className="material-symbols-outlined">crop_square</span>
          </button>
          <button className="win-btn close" onClick={() => window.electronAPI?.close()}>
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      </div>

      {/* Main workspace */}
      <div className="main-layout">
        <ActivityBar
          active={activeActivity}
          setActive={(id) => {
            if (activeActivity === id && showSidebar) {
              setShowSidebar(false)
            } else {
              setActiveActivity(id)
              setShowSidebar(true)
            }
          }}
        />

        {renderSidebar()}

        {/* Editor column */}
        <div className="editor-area">
          <div className="scanlines" />
          <EditorTabs />
          <Breadcrumbs />
          <MonacoEditor />
          {showTerminal && <Terminal onClose={() => setShowTerminal(false)} />}
        </div>

        {showAgent && <AgentPanel />}
      </div>

      <StatusBar onToggleTerminal={() => setShowTerminal(p => !p)} />
    </div>
  )
}
