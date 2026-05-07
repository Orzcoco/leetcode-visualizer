import React from 'react';

interface ControlsProps {
  isPlaying: boolean;
  isPaused: boolean;
  isCompleted: boolean;
  speed: number;
  onPlayPause: () => void;
  onStep: () => void;
  onReset: () => void;
  onSpeedChange: (speed: number) => void;
  className?: string;
}

export const Controls: React.FC<ControlsProps> = ({
  isPlaying,
  isPaused,
  isCompleted,
  speed,
  onPlayPause,
  onStep,
  onReset,
  onSpeedChange,
  className = ''
}) => {
  return (
    <div className={`bg-white rounded-lg shadow-lg ${className}`}>
      <div className="bg-gradient-to-r from-green-600 to-teal-600 px-6 py-3">
        <h2 className="text-white text-lg font-bold flex items-center gap-2">
          <span>🎮</span>
          执行控制
        </h2>
      </div>

      <div className="p-6">
        {/* 按钮组 */}
        <div className="flex flex-wrap gap-3 mb-6">
          {/* 播放/暂停按钮 */}
          <button
            onClick={onPlayPause}
            disabled={isCompleted}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition-all duration-200 ${
              isCompleted
                ? 'bg-gray-400 cursor-not-allowed'
                : isPaused
                ? 'bg-green-500 hover:bg-green-600 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                : 'bg-amber-500 hover:bg-amber-600 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
            }`}
          >
            {isPaused ? (
              <>
                <span className="text-xl">▶️</span>
                <span>继续执行</span>
              </>
            ) : (
              <>
                <span className="text-xl">⏸️</span>
                <span>{isPlaying ? '暂停' : '开始执行'}</span>
              </>
            )}
          </button>

          {/* 单步执行按钮 */}
          <button
            onClick={onStep}
            disabled={isCompleted}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition-all duration-200 ${
              isCompleted
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-blue-500 hover:bg-blue-600 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
            }`}
          >
            <span className="text-xl">⏭️</span>
            <span>单步执行</span>
          </button>

          {/* 重置按钮 */}
          <button
            onClick={onReset}
            className="flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-gray-700 bg-gray-500 hover:bg-gray-600 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200"
          >
            <span className="text-xl">🔄</span>
            <span>重置</span>
          </button>
        </div>

        {/* 速度控制 */}
        <div className="border-t border-gray-200 pt-5">
          <div className="flex items-center justify-between mb-3">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2">
              <span className="text-lg">🎚️</span>
              执行速度
            </label>
            <span className="text-sm font-bold text-gray-600 bg-gray-100 px-3 py-1 rounded-full">
              {speed === 0.5 ? '0.5x (慢速)' : speed === 1 ? '1x (标准)' : '2x (快速)'}
            </span>
          </div>

          <input
            type="range"
            min="0.5"
            max="2"
            step="0.5"
            value={speed}
            onChange={(e) => onSpeedChange(parseFloat(e.target.value))}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-green-500"
          />

          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>0.5x (慢)</span>
            <span>1x (标准)</span>
            <span>2x (快)</span>
          </div>
        </div>

        {/* 状态指示 */}
        {isCompleted && (
          <div className="mt-5 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-3 animate-pulse">
            <span className="text-3xl">🎉</span>
            <div>
              <p className="font-bold text-green-700">执行完成!</p>
              <p className="text-sm text-green-600">算法已成功执行完毕</p>
            </div>
          </div>
        )}

        {isPaused && !isCompleted && (
          <div className="mt-5 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-3">
            <span className="text-3xl">⏸️</span>
            <div>
              <p className="font-bold text-amber-700">执行已暂停</p>
              <p className="text-sm text-amber-600">点击"继续执行"按钮恢复</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
