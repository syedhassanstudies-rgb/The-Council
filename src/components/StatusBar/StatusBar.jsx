import React from 'react'
import useEditorStore from '../../store/editorStore'

const LANG_DISPLAY = {
  javascript: 'JavaScript', typescript: 'TypeScript',
  python: 'Python', css: 'CSS', html: 'HTML',
  json: 'JSON', markdown: 'Markdown', plaintext: 'Plain Text',
}

export default function StatusBar() {
  const { activeTab, dirtyFiles } = useEditorStore()
  const ext = activeTab?.split('.').pop() || ''
  const langMap = { js:'javascript', jsx:'javascript', ts:'typescript', tsx:'typescript', py:'python' }
  const lang = LANG_DISPLAY[langMap[ext] || ext] || 'Plain Text'

  return (
    <div className="status-bar">
      <span className="status-left">⚖️ The Council IDE</span>
      <span className="status-right">
        {activeTab && (
          <>
            <span>{dirtyFiles.has(activeTab) ? '● Unsaved' : '✓ Saved'}</span>
            <span>|</span>
            <span>{lang}</span>
          </>
        )}
        <span>| UTF-8</span>
      </span>
    </div>
  )
}
