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
import useSSE from './hooks/useSSE'
import { openWorkspaceFolder } from './utils/workspace'

export default function App() {
  const [activeActivity, setActiveActivity] = useState('explorer')
  const [showTerminal, setShowTerminal] = useState(true)
  const [showSidebar, setShowSidebar] = useState(true)
  const [showAgent, setShowAgent] = useState(true)
  const [councilObjective, setCouncilObjective] = useState('')
  const { events: councilEvents, isRunning: councilRunning, runCouncil, cancelCouncil } =
    useSSE()

  const runCouncilFromApp = useCallback(() => {
    if (!councilObjective.trim() || councilRunning) return
    const context = useEditorStore.getState().buildCouncilContext()
    runCouncil(councilObjective.trim(), context)
  }, [councilObjective, councilRunning, runCouncil])

  const saveActiveFile = useCallback(async () => {
    const { activeTab, fileContents, markClean } = useEditorStore.getState()
    if (!activeTab) return
    await window.electronAPI?.writeFile(activeTab, fileContents[activeTab] ?? '')
    markClean(activeTab)
  }, [])

  const handleMenuAction = useCallback(
    async action => {
      const state = useEditorStore.getState()
      const { editorInstance, activeTab, closeTab, markClean, fileContents, tabs } =
        state

      switch (action) {
        case 'openFolder': {
          const path = await window.electronAPI?.openDialog()
          await openWorkspaceFolder(path)
          break
        }
        case 'save':
          await saveActiveFile()
          break
        case 'saveAll': {
          for (const tab of tabs) {
            await window.electronAPI?.writeFile(
              tab.path,
              fileContents[tab.path] ?? ''
            )
            markClean(tab.path)
          }
          break
        }
        case 'closeTab': {
          if (!activeTab) break
          const result = closeTab(activeTab)
          if (result?.needsConfirm) {
            const ok = window.confirm(
              'Discard unsaved changes in this tab?'
            )
            if (ok) closeTab(activeTab, { force: true })
          }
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
        case 'showAi':
          setShowAgent(true)
          break
        case 'undo':
          editorInstance?.trigger('keyboard', 'undo', null)
          break
        case 'redo':
          editorInstance?.trigger('keyboard', 'redo', null)
          break
        case 'cut':
          editorInstance?.trigger('keyboard', 'editor.action.clipboardCutAction', null)
          break
        case 'copy':
          editorInstance?.trigger('keyboard', 'editor.action.clipboardCopyAction', null)
          break
        case 'paste':
          editorInstance?.trigger('keyboard', 'editor.action.clipboardPasteAction', null)
          break
        case 'selectAll':
          editorInstance?.setSelection(editorInstance.getModel()?.getFullModelRange())
          break
        case 'find':
          editorInstance?.trigger('keyboard', 'actions.find', null)
          break
        case 'replace':
          editorInstance?.trigger('keyboard', 'editor.action.startFindReplaceAction', null)
          break
        case 'goToFile':
          setActiveActivity('search')
          setShowSidebar(true)
          break
        case 'goToLine':
          editorInstance?.trigger('keyboard', 'editor.action.gotoLine', null)
          break
        case 'runCouncil':
          setShowAgent(true)
          runCouncilFromApp()
          break
        case 'stopCouncil':
          setShowAgent(true)
          cancelCouncil()
          break
        case 'wordWrap':
          editorInstance?.updateOptions({ wordWrap: 'on' })
          break
        case 'newFile':
          window.alert('New file: create a file in your workspace folder, then refresh the explorer.')
          break
        default:
          break
      }
    },
    [saveActiveFile, runCouncilFromApp, cancelCouncil]
  )

  useShortcuts({
    onToggleTerminal: () => setShowTerminal(p => !p),
    onToggleSidebar: () => setShowSidebar(p => !p),
    onNewFile: () => handleMenuAction('newFile'),
    onFind: () => handleMenuAction('showSearch'),
    onGoToFile: () => handleMenuAction('goToFile'),
    onSave: saveActiveFile,
  })

  const renderSidebar = () => {
    if (!showSidebar) return null
    if (activeActivity === 'search') return <SearchPanel />
    if (activeActivity === 'explorer') return <FileTree />
    if (activeActivity === 'ai') return null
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
      <div className="titlebar">
        <div className="titlebar-left">
          <span className="titlebar-logo">THE COUNCIL</span>
          <MenuBar onAction={handleMenuAction} />
        </div>
        <div className="titlebar-center">
          <div
            className="search-bar"
            onClick={() => {
              setActiveActivity('search')
              setShowSidebar(true)
            }}
          >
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

      <div className="main-layout">
        <ActivityBar
          active={activeActivity}
          setActive={id => {
            if (id === 'ai') {
              setShowAgent(p => !p)
              return
            }
            if (activeActivity === id && showSidebar) {
              setShowSidebar(false)
            } else {
              setActiveActivity(id)
              setShowSidebar(true)
            }
          }}
        />

        {renderSidebar()}

        <div className="editor-area">
          <div className="scanlines" />
          <EditorTabs />
          <Breadcrumbs />
          <MonacoEditor />
          {showTerminal && (
            <Terminal
              onClose={() => setShowTerminal(false)}
              councilEvents={councilEvents}
            />
          )}
        </div>

        <AgentPanel
          hidden={!showAgent}
          objective={councilObjective}
          onObjectiveChange={setCouncilObjective}
          events={councilEvents}
          isRunning={councilRunning}
          onRun={runCouncilFromApp}
          onCancel={cancelCouncil}
        />
      </div>

      <StatusBar onToggleTerminal={() => setShowTerminal(p => !p)} />
    </div>
  )
}
