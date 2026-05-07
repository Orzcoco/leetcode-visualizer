import type { DataType } from './data-structures';
import type { Language } from './index';

// 执行日志类型
export interface ExecutionLog {
  id: string;
  timestamp: number;
  type: 'info' | 'error' | 'success' | 'warning';
  message: string;
  line?: number;
}

// 问题配置
export interface ProblemConfig {
  id: string;
  title: string;
  description: string;
  starterCode: string;
  language: Language;
  dataType: DataType;
  variables: string[];
  tests?: TestCase[];
}

// 测试用例
export interface TestCase {
  name: string;
  input: any[];
  expected: any;
}

// 代码高亮
export interface CodeHighlight {
  line: number;
  color: string;
}

// 执行状态
export type ExecutionStatus = 'idle' | 'running' | 'paused' | 'completed' | 'error';

// 当前变量状态
export interface VariableState {
  name: string;
  value: any;
  type: DataType | 'variable';
}

// 执行引擎上下文
export interface ExecutionContext {
  variables: Map<string, any>;
  logs: ExecutionLog[];
  currentLine: number | null;
  status: ExecutionStatus;
}
