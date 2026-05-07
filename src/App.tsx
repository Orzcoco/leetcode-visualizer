import React, { useEffect, useRef, useState, useCallback } from 'react';
import { useExecutionStore } from './stores/executionStore';
import { ProblemList } from './components/ProblemList';
import { CodeEditor } from './components/CodeEditor';
import { VisualizationCanvas } from './components/VisualizationCanvas';
import { Controls } from './components/Controls';
import { LogPanel } from './components/LogPanel';
import type { ProblemConfig } from './types';
import { problems } from './problems/problems';
import { ExecutionEngine } from './executors/ExecutionEngine';

const App: React.FC = () => {
  const {
    highlightedLine,
    executionStatus,
    speed,
    isPlaying,
    visualizationState,
    logs,
    currentProblemId,
    currentCode,
    setExecutionStatus,
    setHighlightedLine,
    setSpeed,
    setPlaying,
    setVisualizationState,
    addLog,
    clearLogs,
    setCurrentProblem,
    setLanguage,
    updateCode
  } = useExecutionStore();

  const [selectedProblem, setSelectedProblem] = useState<ProblemConfig | null>(null);
  const engineRef = useRef<ExecutionEngine | null>(null);

  // 创建执行引擎
  const createEngine = useCallback(() => {
    if (!selectedProblem) return null;

    const engine = new ExecutionEngine(
      { ...selectedProblem, starterCode: currentCode },
      {
        onVisualizationUpdate: (state) => {
          setVisualizationState(state);
        },
        onHighlightLine: (line) => {
          setHighlightedLine(line);
        },
        onLog: (type, message) => {
          addLog({ type, message, line: 0 });
        },
        onStatusChange: (status) => {
          setExecutionStatus(status);
          setPlaying(status === 'running');
          if (status === 'completed') {
            setPlaying(false);
          }
        }
      }
    );

    engineRef.current = engine;
    return engine;
  }, [selectedProblem, currentCode, setVisualizationState, setHighlightedLine, addLog, setExecutionStatus, setPlaying]);

  // 处理问题选择
  const handleSelectProblem = useCallback((problem: ProblemConfig) => {
    if (engineRef.current) {
      engineRef.current.stop();
      engineRef.current = null;
    }
    setSelectedProblem(problem);
    setCurrentProblem(problem.id);
    setExecutionStatus('idle');
    setPlaying(false);
    setVisualizationState(null);
    setHighlightedLine(null);
    setLanguage(problem.language);
    updateCode(problem.starterCode);

    addLog({
      type: 'info',
      message: `已选择题目：${problem.title}`,
      line: 0
    });
  }, [setCurrentProblem, setExecutionStatus, setPlaying, setVisualizationState, setHighlightedLine, setLanguage, updateCode, addLog]);

  // 处理速度变化
  const handleSpeedChange = useCallback((newSpeed: number) => {
    setSpeed(newSpeed);
    addLog({
      type: 'info',
      message: `执行速度调整为：${newSpeed}x`,
      line: 0
    });
  }, [setSpeed, addLog]);

  // 播放/暂停
  const handlePlayPause = useCallback(() => {
    if (executionStatus === 'completed') return;

    if (executionStatus === 'idle' || executionStatus === 'paused') {
      if (executionStatus === 'idle' && !engineRef.current) {
        createEngine();
      }

      if (engineRef.current) {
        if (executionStatus === 'paused') {
          engineRef.current.resume();
        } else {
          engineRef.current.start(speed);
        }
        addLog({
          type: 'info',
          message: '开始执行算法...',
          line: 0
        });
      }
    } else {
      if (engineRef.current) {
        engineRef.current.pause();
        addLog({
          type: 'warning',
          message: '执行已暂停',
          line: 0
        });
      }
    }
  }, [executionStatus, speed, createEngine, addLog]);

  // 单步执行
  const handleStep = useCallback(() => {
    if (executionStatus === 'completed') return;

    if (executionStatus === 'idle' && !engineRef.current) {
      createEngine();
    }

    if (engineRef.current) {
      engineRef.current.step();
    }
  }, [executionStatus, createEngine]);

  // 重置
  const handleReset = useCallback(() => {
    if (engineRef.current) {
      engineRef.current.stop();
      engineRef.current = null;
    }
    setExecutionStatus('idle');
    setPlaying(false);
    setVisualizationState(null);
    setHighlightedLine(null);
    addLog({
      type: 'info',
      message: '已重置',
      line: 0
    });
  }, [setExecutionStatus, setPlaying, setVisualizationState, setHighlightedLine, addLog]);

  // 组件卸载时清理
  useEffect(() => {
    return () => {
      if (engineRef.current) {
        engineRef.current.stop();
      }
    };
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 py-8 px-4">
      {/* 标题区域 */}
      <div className="max-w-7xl mx-auto mb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-3 flex items-center justify-center gap-3">
          <span className="text-4xl">⚡</span>
          LeetCode 算法可视化执行器
          <span className="text-4xl">🚀</span>
        </h1>
        <p className="text-gray-600 text-lg">
          交互式算法学习工具 · 可视化理解代码执行过程
        </p>
      </div>

      {/* 主内容区 */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 左侧：题目列表 + 控制栏 */}
        <div className="lg:col-span-4 space-y-6">
          <ProblemList
            problems={problems}
            currentProblemId={currentProblemId}
            onSelectProblem={handleSelectProblem}
          />

          <Controls
            isPlaying={isPlaying}
            isPaused={executionStatus === 'paused'}
            isCompleted={executionStatus === 'completed'}
            speed={speed}
            onPlayPause={handlePlayPause}
            onStep={handleStep}
            onReset={handleReset}
            onSpeedChange={handleSpeedChange}
          />
        </div>

        {/* 右侧：代码编辑器 + 可视化 */}
        <div className="lg:col-span-8 space-y-6">
          <CodeEditor highlightedLine={highlightedLine} />

          <VisualizationCanvas state={visualizationState} />

          <LogPanel logs={logs} onClear={clearLogs} />
        </div>
      </div>

      {/* 底部说明 */}
      <div className="max-w-7xl mx-auto mt-8 bg-white rounded-lg shadow-lg p-6">
        <h3 className="font-bold text-lg mb-3 flex items-center gap-2">
          <span>📖</span>
          使用说明
        </h3>
        <ol className="space-y-2 text-sm text-gray-700">
          <li className="flex gap-2">
            <span className="font-bold">1.</span>
            <span>在左侧选择一个算法题目</span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold">2.</span>
            <span>点击"开始执行"按钮查看算法自动执行过程</span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold">3.</span>
            <span>使用"单步执行"按钮逐行查看算法逻辑</span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold">4.</span>
            <span>通过可视化画布观察数据结构的实时变化</span>
          </li>
          <li className="flex gap-2">
            <span className="font-bold">5.</span>
            <span>拖动速度滑块可以调整执行速度</span>
          </li>
        </ol>
      </div>
    </div>
  );
};

export default App;
