import React from 'react';
import Editor from '@monaco-editor/react';

const CodeEditor = ({ code, onChange, theme = 'vs-dark' }) => {
  const handleEditorChange = (value) => {
    onChange(value || '');
  };

  return (
    <Editor
      height="100%"
      defaultLanguage="python"
      language="python"
      value={code}
      onChange={handleEditorChange}
      theme={theme}
      options={{
        minimap: { enabled: false },
        fontSize: 14,
        lineNumbers: 'on',
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 4,
        wordWrap: 'on',
        formatOnPaste: true,
        formatOnType: true,
        suggestOnTriggerCharacters: true,
        acceptSuggestionOnEnter: 'smart',
        folding: true,
        foldingHighlight: true,
        showFoldingControls: 'mouseover',
        matchBrackets: 'always',
        renderWhitespace: 'selection',
        scrollbar: {
          vertical: 'visible',
          horizontal: 'visible',
          useShadows: false,
          verticalScrollbarSize: 10,
          horizontalScrollbarSize: 10
        }
      }}
    />
  );
};

export default CodeEditor;