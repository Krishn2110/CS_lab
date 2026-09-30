'use client';

import React from 'react';
import Editor from '@monaco-editor/react';

export const MonacoCodeEditor = ({
  language,
  code,
  onChange,
  readOnly = false,
}) => {
  const getMonacoLanguage = (lang) => {
    switch (lang) {
      case 'Python 3':
        return 'python';
      case 'Java':
        return 'java';
      case 'C++':
      default:
        return 'cpp';
    }
  };

  return (
    <div className="w-full h-full min-h-[300px] overflow-hidden bg-surface-container-lowest font-mono relative">
      <Editor
        height="100%"
        language={getMonacoLanguage(language)}
        value={code}
        onChange={(val) => onChange(val || '')}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: "'JetBrains Mono', monospace",
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 4,
          wordWrap: 'on',
          padding: { top: 16, bottom: 16 },
          cursorBlinking: 'smooth',
          smoothScrolling: true,
        }}
        theme="vs"
        loading={
          <div className="flex items-center justify-center h-full text-xs text-text-muted">
            <span className="material-symbols-outlined animate-spin text-[18px] mr-2">
              progress_activity
            </span>
            Initializing Monaco Editor...
          </div>
        }
      />
    </div>
  );
};
