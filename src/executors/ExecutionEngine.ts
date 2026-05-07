import type { ProblemConfig } from '../types';
import { Interpreter } from './Interpreter';
import { generateVisualizationState } from './visualization';

export interface EngineCallbacks {
  onVisualizationUpdate: (state: any) => void;
  onHighlightLine: (line: number) => void;
  onLog: (type: 'info' | 'error' | 'success' | 'warning', message: string, line?: number) => void;
  onStatusChange: (status: 'idle' | 'running' | 'paused' | 'completed' | 'error') => void;
}

export class ExecutionEngine {
  private config: ProblemConfig;
  private callbacks: EngineCallbacks;
  private interpreter: Interpreter | null = null;
  private isRunning: boolean = false;

  constructor(config: ProblemConfig, callbacks: EngineCallbacks) {
    this.config = config;
    this.callbacks = callbacks;
  }

  start(speed: number): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.callbacks.onStatusChange('running');
    this.run(speed, false);
  }

  pause(): void {
    this.interpreter?.pause();
    if (this.isRunning) {
      this.callbacks.onStatusChange('paused');
    }
  }

  resume(): void {
    this.interpreter?.resume();
    if (this.isRunning) {
      this.callbacks.onStatusChange('running');
    }
  }

  step(): void {
    if (!this.isRunning) {
      this.isRunning = true;
      this.callbacks.onStatusChange('running');
      this.run(0, true);
    } else {
      this.interpreter?.resume();
    }
  }

  stop(): void {
    this.isRunning = false;
    this.interpreter?.stop();
    this.callbacks.onStatusChange('idle');
  }

  private async run(speed: number, stepMode: boolean): Promise<void> {
    try {
      const interpreter = new Interpreter({
        onStep: (line, scope) => {
          this.callbacks.onHighlightLine(line);
          const state = generateVisualizationState(scope, this.config.dataType);
          if (state) {
            this.callbacks.onVisualizationUpdate(state);
          }
          // 单步暂停由 interpreter.checkStep 自动处理
        },
        onLog: (type, message) => {
          this.callbacks.onLog(type, message);
        },
        onError: (error) => {
          this.callbacks.onLog('error', error);
          this.callbacks.onStatusChange('error');
        }
      });

      this.interpreter = interpreter;
      interpreter.stepMode = stepMode;
      interpreter.setStepDelay(stepMode ? 0 : Math.max(100, 1000 / speed));

      const ast = interpreter.parse(this.config.starterCode);
      await interpreter.run(ast);

      if (this.isRunning) {
        this.isRunning = false;
        this.callbacks.onLog('success', '算法执行完成!');
        this.callbacks.onStatusChange('completed');
      }
    } catch (e) {
      this.isRunning = false;
      if (e instanceof Error && e.message !== 'Execution stopped') {
        this.callbacks.onLog('error', e.message);
        this.callbacks.onStatusChange('error');
      } else {
        this.callbacks.onStatusChange('idle');
      }
    }
  }
}
