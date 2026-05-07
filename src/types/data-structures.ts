// 数据类型
export type DataType = 'array' | 'linkedlist' | 'binarytree';

// 数组元素状态
export type ArrayElementState = 'default' | 'visited' | 'current' | 'target' | 'compare';

// 数组可视化数据
export interface ArrayElement {
  id: string;
  value: number | string;
  index: number;
  state: ArrayElementState;
  color?: string;
}

export interface ArrayVisualization {
  type: 'array';
  elements: ArrayElement[];
  name: string;
}

// 链表节点
export interface LinkedListNode {
  id: string;
  value: number | string;
  nextId: string | null;
}

// 链表可视化数据
export interface LinkedListVisualization {
  type: 'linkedlist';
  nodes: LinkedListNode[];
  name: string;
  headId: string | null;
  currentId: string | null;
}

// 树节点
export interface TreeNode {
  id: string;
  value: number | string;
  leftId: string | null;
  rightId: string | null;
}

// 树可视化数据
export interface BinaryTreeVisualization {
  type: 'binarytree';
  nodes: TreeNode[];
  name: string;
  rootId: string | null;
  currentId: string | null;
}

// 连接线（用于链表和树）
export interface Connection {
  from: string;
  to: string;
  type: 'arrow' | 'line';
}

// 通用可视化状态
export type VisualizationState = ArrayVisualization | LinkedListVisualization | BinaryTreeVisualization;

