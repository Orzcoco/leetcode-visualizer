import { Scope } from './Scope';
import type { VisualizationState } from '../types';

export function generateVisualizationState(
  scope: Scope,
  preferredType: string
): VisualizationState | null {
  const vars = scope.getAllVariables();

  if (preferredType === 'array') {
    for (const [name, value] of vars) {
      if (Array.isArray(value)) {
        return createArrayVisualization(name, value, vars);
      }
    }
  }

  if (preferredType === 'linkedlist') {
    for (const [name, value] of vars) {
      if (isLinkedListNode(value)) {
        return createLinkedListVisualization(name, value, vars);
      }
    }
    if (vars.has('head') && isLinkedListNode(vars.get('head'))) {
      return createLinkedListVisualization('head', vars.get('head'), vars);
    }
  }

  if (preferredType === 'binarytree') {
    for (const [name, value] of vars) {
      if (isTreeNode(value)) {
        return createTreeVisualization(name, value, vars);
      }
    }
    if (vars.has('root') && isTreeNode(vars.get('root'))) {
      return createTreeVisualization('root', vars.get('root'), vars);
    }
  }

  return null;
}

function isLinkedListNode(value: any): boolean {
  return value && typeof value === 'object' && 'val' in value && 'next' in value;
}

function isTreeNode(value: any): boolean {
  return value && typeof value === 'object' && 'val' in value && 'left' in value && 'right' in value;
}

function findCurrentIndex(vars: Map<string, any>): number | undefined {
  for (const name of ['i', 'j', 'k', 'left', 'right', 'mid', 'pivot']) {
    if (vars.has(name)) {
      const value = vars.get(name);
      if (typeof value === 'number') return value;
    }
  }
  return undefined;
}

function findVisitedIndices(vars: Map<string, any>): number[] {
  const indices: number[] = [];
  if (vars.has('map') && vars.get('map') instanceof Map) {
    const map = vars.get('map');
    for (const [, idx] of map) {
      if (typeof idx === 'number') indices.push(idx);
    }
  }
  return indices;
}

function findTargetIndex(arr: any[], vars: Map<string, any>): number | undefined {
  if (vars.has('complement')) {
    const complement = vars.get('complement');
    const idx = arr.indexOf(complement);
    if (idx !== -1) return idx;
  }
  if (vars.has('target')) {
    const target = vars.get('target');
    const idx = arr.indexOf(target);
    if (idx !== -1) return idx;
  }
  return undefined;
}

function createArrayVisualization(
  name: string,
  arr: any[],
  vars: Map<string, any>
): VisualizationState | null {
  const currentIndex = findCurrentIndex(vars);
  const visitedIndices = findVisitedIndices(vars);
  const targetIndex = findTargetIndex(arr, vars);

  // 如果没有有意义的状态标记，返回 null 以保持上一个可视化状态
  if (
    currentIndex === undefined &&
    visitedIndices.length === 0 &&
    targetIndex === undefined
  ) {
    return null;
  }

  return {
    type: 'array',
    elements: arr.map((value, index) => ({
      id: `${name}-${index}`,
      value,
      index,
      state:
        index === currentIndex
          ? 'current'
          : index === targetIndex
          ? 'target'
          : visitedIndices.includes(index)
          ? 'visited'
          : 'default'
    })),
    name
  };
}

function createLinkedListVisualization(
  name: string,
  head: any,
  vars: Map<string, any>
): VisualizationState {
  const nodes: any[] = [];
  const nodeMap = new Map<any, string>();
  const seen = new Set<any>();
  const objects: any[] = [];

  let currNode: any = null;
  for (const key of ['curr', 'current']) {
    if (vars.has(key)) currNode = vars.get(key);
  }

  let prevNode: any = null;
  for (const key of ['prev', 'pre']) {
    if (vars.has(key)) prevNode = vars.get(key);
  }

  // 从 head、curr、prev 分别收集所有可达节点
  const starts = [head, currNode, prevNode].filter(Boolean);
  for (const start of starts) {
    let node = start;
    while (node && !seen.has(node)) {
      seen.add(node);
      const id = `node-${nodes.length + 1}`;
      nodeMap.set(node, id);
      objects.push(node);
      nodes.push({
        id,
        value: node.val,
        nextId: null
      });
      node = node.next;
    }
  }

  // 根据实际的 next 指针设置 nextId
  for (let i = 0; i < nodes.length; i++) {
    const obj = objects[i];
    if (obj.next) {
      nodes[i].nextId = nodeMap.get(obj.next) || null;
    }
  }

  const currentId = currNode ? nodeMap.get(currNode) || null : null;

  // 找反转后的头节点（如果有 prev 且 prev 不在 head 的链上）
  let headId = head ? nodeMap.get(head) || null : null;
  if (prevNode && nodeMap.has(prevNode)) {
    // 如果 prev 存在，用它作为可视化头节点
    headId = nodeMap.get(prevNode) || null;
  }

  return {
    type: 'linkedlist',
    nodes,
    name: 'head',
    headId,
    currentId
  };
}

function createTreeVisualization(
  name: string,
  root: any,
  vars: Map<string, any>
): VisualizationState {
  const nodes: any[] = [];
  const nodeMap = new Map<any, string>();
  let currentId: string | null = null;

  let currNode: any = null;
  for (const key of ['node', 'curr', 'current']) {
    if (vars.has(key)) currNode = vars.get(key);
  }

  function traverse(node: any): void {
    if (!node) return;
    const id = `node-${nodes.length + 1}`;
    nodeMap.set(node, id);
    if (node === currNode) currentId = id;
    const treeNode: any = {
      id,
      value: node.val,
      leftId: null,
      rightId: null
    };
    nodes.push(treeNode);

    if (node.left) {
      traverse(node.left);
      treeNode.leftId = nodeMap.get(node.left) || null;
    }
    if (node.right) {
      traverse(node.right);
      treeNode.rightId = nodeMap.get(node.right) || null;
    }
  }

  traverse(root);

  return {
    type: 'binarytree',
    nodes,
    name: 'root',
    rootId: nodes.length > 0 ? nodes[0].id : null,
    currentId
  };
}
