import React, { useRef, useEffect, useCallback } from 'react';
import type {
  VisualizationState,
  ArrayVisualization,
  LinkedListVisualization,
  BinaryTreeVisualization
} from '../types';
import type { ArrayElementState } from '../types/data-structures';

interface VisualizationCanvasProps {
  state: VisualizationState | null;
  className?: string;
}

export const VisualizationCanvas: React.FC<VisualizationCanvasProps> = ({
  state,
  className = ''
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // 颜色配置
  const colors = {
    default: '#E5E7EB',
    visited: '#A7F3D0',      // 绿色
    current: '#FEF08A',       // 黄色
    target: '#FCA5A5',        // 红色
    compare: '#C4B5FD',       // 紫色
    text: '#1F2937',
    arrow: '#374151',
    highlight: '#FEF08A',
    nodeDefault: '#FFFFFF',
    nodeBorder: '#3B82F6',
    nodeHighlight: '#FEF08A'
  };

  // 绘制数组可视化
  const drawArray = useCallback((ctx: CanvasRenderingContext2D, arrayState: ArrayVisualization, width: number, height: number) => {
    const { elements } = arrayState;
    const cellWidth = Math.min(80, (width - 100) / elements.length);
    const cellHeight = cellWidth * 1.5;
    const startX = (width - elements.length * cellWidth) / 2;
    const startY = (height - cellHeight - 40) / 2;

    // 绘制索引
    elements.forEach((element, index) => {
      const x = startX + index * cellWidth;
      ctx.fillStyle = '#6B7280';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`[${index}]`, x + cellWidth / 2, startY + 15);
    });

    // 绘制元素
    elements.forEach((element, index) => {
      const x = startX + index * cellWidth;
      const y = startY + 20;
      const elementStateColors: Record<ArrayElementState, string> = {
        default: colors.default,
        visited: colors.visited,
        current: colors.current,
        target: colors.target,
        compare: colors.compare
      };

      // 绘制矩形
      ctx.fillStyle = elementStateColors[element.state];
      ctx.strokeStyle = element.state === 'current' ? '#F59E0B' : '#9CA3AF';
      ctx.lineWidth = element.state === 'current' ? 3 : 2;
      ctx.roundRect(x, y, cellWidth, cellHeight, 8);
      ctx.fill();
      ctx.stroke();

      // 绘制值
      ctx.fillStyle = colors.text;
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${element.value}`, x + cellWidth / 2, y + cellHeight / 2);
    });

    // 绘制变量名
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(arrayState.name, width / 2, height - 20);

  }, [colors]);

  // 绘制链表可视化
  const drawLinkedList = useCallback((ctx: CanvasRenderingContext2D, listState: LinkedListVisualization, width: number, height: number) => {
    const { nodes, headId, currentId } = listState;

    if (nodes.length === 0) {
      ctx.fillStyle = '#6B7280';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('链表为空', width / 2, height / 2);
      return;
    }

    const nodeRadius = 30;
    const spacingX = width / (nodes.length + 1);
    const centerY = height / 2;

    // 按链表遍历顺序（从 headId 开始沿 nextId）确定节点排列顺序，避免反向箭头交叉
    const nodeOrder = new Map<string, number>();
    let order = 0;
    let visitId: string | null = headId;
    while (visitId && !nodeOrder.has(visitId)) {
      nodeOrder.set(visitId, order++);
      const node = nodes.find(n => n.id === visitId);
      visitId = node?.nextId ?? null;
    }
    // 剩余未在 headId 链上的节点按原数组顺序排在后面
    nodes.forEach(node => {
      if (!nodeOrder.has(node.id)) {
        nodeOrder.set(node.id, order++);
      }
    });

    // 计算每个节点的位置
    const nodePositions = new Map<string, { x: number; y: number }>();
    nodes.forEach(node => {
      const idx = nodeOrder.get(node.id) ?? 0;
      const x = (idx + 1) * spacingX;
      const y = centerY;
      nodePositions.set(node.id, { x, y });
    });

    // 绘制连接线（箭头）根据 nextId
    ctx.strokeStyle = colors.arrow;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    nodes.forEach((node) => {
      if (node.nextId) {
        const fromPos = nodePositions.get(node.id);
        const toPos = nodePositions.get(node.nextId);
        if (fromPos && toPos) {
          // 绘制箭头线
          ctx.beginPath();
          ctx.moveTo(fromPos.x + nodeRadius + 5, fromPos.y);
          ctx.lineTo(toPos.x - nodeRadius - 5, toPos.y);
          ctx.stroke();

          // 绘制箭头
          ctx.fillStyle = colors.arrow;
          ctx.beginPath();
          ctx.moveTo(toPos.x - nodeRadius - 5, toPos.y);
          ctx.lineTo(toPos.x - nodeRadius - 10, toPos.y - 5);
          ctx.lineTo(toPos.x - nodeRadius - 10, toPos.y + 5);
          ctx.closePath();
          ctx.fill();
        }
      } else {
        // 绘制空指针 (null)
        const pos = nodePositions.get(node.id);
        if (pos) {
          ctx.strokeStyle = '#9CA3AF';
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(pos.x + nodeRadius + 5, pos.y);
          ctx.lineTo(pos.x + nodeRadius + 40, pos.y);
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.fillStyle = '#9CA3AF';
          ctx.font = '14px Arial';
          ctx.textAlign = 'center';
          ctx.fillText('null', pos.x + nodeRadius + 45, pos.y + 5);
        }
      }
    });

    // 绘制节点
    nodes.forEach((node) => {
      const pos = nodePositions.get(node.id)!;
      const x = pos.x;
      const y = pos.y;

      // 确定节点样式
      let bgColor = colors.nodeDefault;
      let borderColor = colors.nodeBorder;

      if (currentId && node.id === currentId) {
        bgColor = colors.nodeHighlight;
        borderColor = '#F59E0B';
      }

      // 绘制圆形节点
      ctx.beginPath();
      ctx.arc(x, y, nodeRadius, 0, 2 * Math.PI);
      ctx.fillStyle = bgColor;
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 3;
      ctx.stroke();

      // 绘制值
      ctx.fillStyle = colors.text;
      ctx.font = 'bold 18px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${node.value}`, x, y);

      // 绘制节点 ID
      ctx.fillStyle = '#9CA3AF';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`id:${node.id.slice(0, 4)}`, x, y + 45);
    });

    // 绘制头指针
    if (headId) {
      const headPos = nodePositions.get(headId);
      if (headPos) {
        ctx.fillStyle = '#374151';
        ctx.font = 'bold 16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('head', headPos.x, centerY + 65);
      }
    }

  }, [colors]);

  // 绘制树可视化
  const drawBinaryTree = useCallback((ctx: CanvasRenderingContext2D, treeState: BinaryTreeVisualization, width: number, height: number) => {
    const { nodes, rootId, currentId } = treeState;

    if (nodes.length === 0 || !rootId) {
      ctx.fillStyle = '#6B7280';
      ctx.font = '16px Arial';
      ctx.textAlign = 'center';
      ctx.fillText('树为空', width / 2, height / 2);
      return;
    }

    const nodeRadius = 25;
    const paddingX = 60;
    const paddingY = 50;

    // 构建节点映射
    const nodeMap = new Map(nodes.map(n => [n.id, n]));

    // 计算每个节点的深度和水平位置（中序遍历顺序）
    const nodePositions = new Map<string, { x: number; y: number }>();
    const nodeDepths = new Map<string, number>();

    // 计算深度 (BFS)
    const queue: { id: string; depth: number }[] = [{ id: rootId, depth: 0 }];
    let maxDepth = 0;
    while (queue.length > 0) {
      const { id, depth } = queue.shift()!;
      nodeDepths.set(id, depth);
      maxDepth = Math.max(maxDepth, depth);
      const node = nodeMap.get(id);
      if (node) {
        if (node.leftId) queue.push({ id: node.leftId, depth: depth + 1 });
        if (node.rightId) queue.push({ id: node.rightId, depth: depth + 1 });
      }
    }

    // 计算中序遍历的顺序索引
    let inorderIndex = 0;
    const inorderPositions = new Map<string, number>();
    const inorder = (id: string | null) => {
      if (!id || !nodeMap.has(id)) return;
      const node = nodeMap.get(id)!;
      inorder(node.leftId);
      inorderPositions.set(id, inorderIndex++);
      inorder(node.rightId);
    };
    inorder(rootId);

    const totalNodes = nodes.length;
    const usableWidth = width - paddingX * 2;
    const usableHeight = height - paddingY * 2;

    // 计算每个节点的坐标
    nodes.forEach(node => {
      const depth = nodeDepths.get(node.id) ?? 0;
      const order = inorderPositions.get(node.id) ?? 0;
      const x = paddingX + (usableWidth / Math.max(totalNodes - 1, 1)) * order;
      const y = paddingY + (usableHeight / Math.max(maxDepth, 1)) * depth;
      nodePositions.set(node.id, { x: totalNodes === 1 ? width / 2 : x, y });
    });

    // 绘制连接线
    ctx.strokeStyle = colors.arrow;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';

    nodes.forEach((node) => {
      const pos = nodePositions.get(node.id);
      if (!pos) return;

      if (node.leftId) {
        const leftPos = nodePositions.get(node.leftId);
        if (leftPos) {
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y + nodeRadius);
          ctx.lineTo(leftPos.x, leftPos.y - nodeRadius);
          ctx.stroke();
        }
      }

      if (node.rightId) {
        const rightPos = nodePositions.get(node.rightId);
        if (rightPos) {
          ctx.beginPath();
          ctx.moveTo(pos.x, pos.y + nodeRadius);
          ctx.lineTo(rightPos.x, rightPos.y - nodeRadius);
          ctx.stroke();
        }
      }
    });

    // 绘制节点
    nodes.forEach((node) => {
      const pos = nodePositions.get(node.id);
      if (!pos) return;

      // 确定节点样式
      let bgColor = colors.nodeDefault;
      let borderColor = colors.nodeBorder;

      if (currentId && node.id === currentId) {
        bgColor = colors.nodeHighlight;
        borderColor = '#F59E0B';
      }

      // 绘制圆形节点
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, nodeRadius, 0, 2 * Math.PI);
      ctx.fillStyle = bgColor;
      ctx.fill();
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = 3;
      ctx.stroke();

      // 绘制值
      ctx.fillStyle = colors.text;
      ctx.font = 'bold 16px Arial';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${node.value}`, pos.x, pos.y);
    });

    // 绘制变量名
    ctx.fillStyle = '#374151';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText(treeState.name, width / 2, height - 20);

  }, [colors]);

  // 主绘制函数
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !state) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 设置画布大小
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // 清空画布
    ctx.fillStyle = '#F9FAFB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 根据类型绘制
    if (state.type === 'array') {
      drawArray(ctx, state, canvas.width, canvas.height);
    } else if (state.type === 'linkedlist') {
      drawLinkedList(ctx, state, canvas.width, canvas.height);
    } else if (state.type === 'binarytree') {
      drawBinaryTree(ctx, state, canvas.width, canvas.height);
    }

  }, [state, drawArray, drawLinkedList, drawBinaryTree]);

  return (
    <div className={`bg-white rounded-lg shadow-lg ${className}`}>
      {/* 画布头部 */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 px-6 py-3">
        <h2 className="text-white text-lg font-bold flex items-center gap-2">
          <span>🎨</span>
          可视化画布
        </h2>
      </div>

      {/* Canvas */}
      <div className="relative h-[300px] bg-gradient-to-br from-gray-50 to-gray-100">
        <canvas
          ref={canvasRef}
          className="w-full h-full"
          style={{
            borderRadius: '0 0 8px 8px',
            cursor: 'pointer'
          }}
        />
        {!state && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-gray-400">
              <span className="text-4xl mb-2 block">🎯</span>
              <p>选择题目并点击"开始执行"以查看可视化效果</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
