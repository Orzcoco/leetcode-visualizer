import type { ExecutionLog } from './execution';

export interface LogPanelProps {
  logs: ExecutionLog[];
  onClear: () => void;
}
