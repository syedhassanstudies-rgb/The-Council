import React from 'react'
import useEditorStore from '../../store/editorStore'

const LANG_MAP = {
  js:'JavaScript', jsx:'JavaScript', ts:'TypeScript', tsx:'TypeScript',
  py:'Python', css:'CSS', html:'HTML', json:'JSON', md:'Markdown',
}

export default function StatusBar() {
  const { activeTab, dirtyFiles } = useEditorStore()
  const ext = activeTab?.split('.').pop() || ''
  const lang = LANG_MAP[ext] || 'Plain Text'
  const saved = activeTab && !dirtyFiles.has(activeTab)

  return (
    <div className="status-bar">
      <div className="status-left">
        <div className="status-item">
          <span className="material-symbols-outlined">merge</span>
          main
        </div>
        <div className="status-divider" />
        <div className="status-item">
          <span className="material-symbols-outlined">check_circle</span>
          0 errors
        </div>
        <div className="status-item">
          <span className="material-symbols-outlined">warning</span>
          0 warnings
        </div>
      </div>
      <div className="status-right">
        {activeTab && (
          <>
            <div className="status-item">
              {saved ? '✓ Saved' : '● Unsaved'}
            </div>
            <div className="status-divider" />
            <div className="status-item">
              <span className="material-symbols-outlined">code</span>
              {lang}
            </div>
            <div className="status-divider" />
          </>
        )}
        <div className="status-item">UTF-8</div>
        <div className="status-divider" />
        <div className="status-item">LF</div>
      </div>
    </div>
  )
}
