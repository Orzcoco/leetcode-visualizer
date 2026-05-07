import { create } from 'zustand';
import type { DataType, Language } from '../types';
import type {
  ExecutionStatus,
  ExecutionLog,
  VisualizationState
} from '../types';

interface ExecutionState {
  // 代码相关
  currentCode: string;
  language: Language;
  highlightedLine: number | null;
  errors: string[];

  // 执行状态
  executionStatus: ExecutionStatus;
  speed: number; // 1 = normal, 0.5 = slow, 2 = fast
  isPlaying: boolean;

  // 可视化状态
  visualizationState: VisualizationState | null;

  // 日志
  logs: ExecutionLog[];

  // 当前问题配置
  currentProblemId: string | null;

  // Actions
  updateCode: (code: string) => void;
  setLanguage: (lang: Language) => void;
  setHighlightedLine: (line: number | null) => void;
  addError: (error: string) => void;
  clearErrors: () => void;
  setExecutionStatus: (status: ExecutionStatus) => void;
  setSpeed: (speed: number) => void;
  setPlaying: (playing: boolean) => void;
  setVisualizationState: (state: VisualizationState | null) => void;
  addLog: (log: Omit<ExecutionLog, 'id' | 'timestamp'>) => void;
  clearLogs: () => void;
  setCurrentProblem: (problemId: string | null) => void;
  reset: () => void;
}

const initialCode = `// 选择题目并点击"开始执行"来查看代码执行过程

// 例如："两数之和"
function twoSum(nums, target) {
    const map = new Map();

    for (let i = 0; i < nums.length; i++) {
        const complement = target - nums[i];

        if (map.has(complement)) {
            return [map.get(complement), i];
        }

        map.set(nums[i], i);
    }

    return [];
}`;

export const useExecutionStore = create<ExecutionState>((set) => ({
  // 初始状态
  currentCode: initialCode,
  language: 'javascript',
  highlightedLine: null,
  errors: [],
  executionStatus: 'idle',
  speed: 1,
  isPlaying: false,
  visualizationState: null,
  logs: [],
  currentProblemId: null,

  // Actions
  updateCode: (code) => set({ currentCode: code }),

  setLanguage: (lang) => set({ language: lang }),

  setHighlightedLine: (line) => set({ highlightedLine: line }),

  addError: (error) => set((state) => ({
    errors: [...state.errors, error],
    executionStatus: 'error'
  })),

  clearErrors: () => set({ errors: [], executionStatus: 'idle' }),

  setExecutionStatus: (status) => set({ executionStatus: status }),

  setSpeed: (speed) => set({ speed: Math.max(0.5, Math.min(2, speed)) }),

  setPlaying: (playing) => set({ isPlaying: playing }),

  setVisualizationState: (state) => set({ visualizationState: state }),

  addLog: (log) => set((state) => ({
    logs: [...state.logs, {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      ...log
    }]
  })),

  clearLogs: () => set({ logs: [] }),

  setCurrentProblem: (problemId) => set({ currentProblemId: problemId }),

  reset: () => set({
    currentCode: initialCode,
    highlightedLine: null,
    errors: [],
    executionStatus: 'idle',
    isPlaying: false,
    visualizationState: null,
    logs: [],
    currentProblemId: null
  })
}));
