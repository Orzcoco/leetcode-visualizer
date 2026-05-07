// 语言类型
export type Language = 'javascript' | 'python';

// 高亮颜色
export type HighlightColor = 'red' | 'green' | 'blue' | 'yellow' | 'purple';

// 导出所有类型
export type {
  DataType,
  ArrayElement,
  ArrayElementState,
  ArrayVisualization,
  LinkedListNode,
  LinkedListVisualization,
  TreeNode,
  BinaryTreeVisualization,
  VisualizationState
} from './data-structures';

export type {
  ExecutionLog,
  ProblemConfig,
  TestCase,
  CodeHighlight,
  ExecutionStatus,
  VariableState,
  ExecutionContext
} from './execution';
