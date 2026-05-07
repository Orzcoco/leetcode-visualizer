import React, { useRef, useEffect } from 'react';
import type { OnMount } from '@monaco-editor/react';
import Editor from '@monaco-editor/react';
import { useExecutionStore } from '../stores/executionStore';

interface CodeEditorProps {
  highlightedLine: number | null;
  className?: string;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  highlightedLine,
  className = ''
}) => {
  const editorRef = useRef<any>(null);
  const editorInstance = useRef<any>(null);
  const monacoRef = useRef<any>(null);
  const decorationsRef = useRef<string[]>([]);
  const { errors, currentCode, language, setLanguage, updateCode } = useExecutionStore();

  const handleEditorMount: OnMount = (editor, monaco) => {
    editorInstance.current = editor;
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  useEffect(() => {
    // 更新高亮行
    if (editorInstance.current && monacoRef.current && highlightedLine !== null) {
      const editor = editorInstance.current;
      const monaco = monacoRef.current;

      // 清除旧的高亮
      decorationsRef.current = editor.deltaDecorations(decorationsRef.current, [
        {
          range: new monaco.Range(highlightedLine + 1, 1, highlightedLine + 1, 1),
          options: {
            isWholeLine: true,
            className: 'bg-amber-900/40',
            marginClassName: 'bg-amber-700',
          },
        },
      ]);

      // 滚动到高亮行
      editor.revealLineInCenter(highlightedLine + 1);
    } else if (editorInstance.current) {
      // 清除高亮
      decorationsRef.current = editorInstance.current.deltaDecorations(
        decorationsRef.current,
        []
      );
    }
  }, [highlightedLine]);

  return (
    <div className={`bg-white rounded-lg shadow-lg ${className}`}>
      {/* 编辑器头部 */}
      <div className="bg-gradient-to-r from-gray-700 to-gray-900 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-2xl">💻</span>
          <h2 className="text-white text-lg font-bold">代码编辑器</h2>
        </div>
        <div className="flex items-center gap-3">
          {errors.length > 0 && (
            <span className="text-red-300 text-sm flex items-center gap-1">
              <span className="text-lg">⚠️</span>
              {errors.length} 错误
            </span>
          )}
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as 'javascript' | 'python')}
            className="bg-gray-600 text-white px-3 py-1 rounded-md text-sm font-medium cursor-pointer hover:bg-gray-500 transition-colors"
          >
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
          </select>
        </div>
      </div>

      {/* Monaco Editor 容器 */}
      <div className="h-[400px] border-t border-gray-300">
        <Editor
          height="100%"
          language={language}
          value={currentCode}
          theme="vs-dark"
          onMount={handleEditorMount}
          onChange={(value) => value !== undefined && updateCode(value)}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            wordWrap: 'on',
            lineNumbers: 'on',
            automaticLayout: true,
            padding: { top: 10, bottom: 10 },
            lineNumbersMinChars: 3,
            fontFamily: "'Fira Code', 'Consolas', 'Monaco', monospace",
            fontLigatures: true,
            cursorBlinking: 'smooth',
            smoothScrolling: true,
            renderLineHighlight: 'all',
            scrollbar: {
              vertical: 'auto',
              horizontal: 'auto',
              useShadows: false,
              verticalScrollbarSize: 8,
              horizontalScrollbarSize: 8
            }
          }}
        />
      </div>

      {/* 代码说明 */}
      <div className="px-6 py-3 bg-gray-50 border-t border-gray-200">
        <p className="text-sm text-gray-600 flex items-center gap-2">
          <span className="text-lg">ℹ️</span>
          <span>
            选择题目后点击"开始执行"按钮，可以看到代码逐步执行的过程。
            使用"单步执行"按钮逐行查看算法逻辑。
          </span>
        </p>
      </div>
    </div>
  );
};
