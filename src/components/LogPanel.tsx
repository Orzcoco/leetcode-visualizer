import React from 'react';
import type { ExecutionLog } from '../types';

interface LogPanelProps {
  logs: ExecutionLog[];
  onClear: () => void;
  className?: string;
}

export const LogPanel: React.FC<LogPanelProps> = ({
  logs,
  onClear,
  className = ''
}) => {
  const getLogLevelStyles = (level: ExecutionLog['type']) => {
    switch (level) {
      case 'error':
        return { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-700', icon: '❌' };
      case 'success':
        return { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-700', icon: '✅' };
      case 'warning':
        return { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-700', icon: '⚠️' };
      default:
        return { bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-700', icon: 'ℹ️' };
    }
  };

  const getTimeString = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      fractionalSecondDigits: 3
    });
  };

  return (
    <div className={`bg-white rounded-lg shadow-lg ${className}`}>
      <div className="bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xl">📝</span>
          <h2 className="text-white text-lg font-bold">执行日志</h2>
        </div>
        {logs.length > 0 && (
          <button
            onClick={onClear}
            className="text-white hover:bg-white/20 px-3 py-1 rounded text-sm transition-colors"
          >
            清除日志
          </button>
        )}
      </div>

      <div className="h-[200px] overflow-y-auto">
        {logs.length === 0 ? (
          <div className="flex items-center justify-center h-full py-8 text-gray-400">
            <div className="text-center">
              <span className="text-4xl mb-2 block">📭</span>
              <p>暂无执行日志</p>
            </div>
          </div>
        ) : (
          <div className="p-4 space-y-2">
            {logs.map((log) => {
              const styles = getLogLevelStyles(log.type);
              return (
                <div
                  key={log.id}
                  className={`${styles.bg} ${styles.border} border-l-4 p-3 rounded-r-lg animate-fade-in`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl flex-shrink-0 mt-0.5">{styles.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-xs font-bold px-2 py-0.5 rounded ${styles.bg}`}>
                          {log.type.toUpperCase()}
                        </span>
                        <span className="text-xs text-gray-500 font-mono">
                          {getTimeString(log.timestamp)}
                        </span>
                        {log.line !== undefined && (
                          <span className="text-xs text-gray-500">
                            行 {log.line}
                          </span>
                        )}
                      </div>
                      <p className={`text-sm ${styles.text} break-words`}>
                        {log.message}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
