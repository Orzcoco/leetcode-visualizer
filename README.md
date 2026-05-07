# LeetCode 算法可视化执行器

一个帮助初学者理解算法的交互式学习工具，通过可视化代码执行过程，让用户能够看到算法的每一步操作。

## 功能特性

### 核心功能

- **代码编辑器**
  - 基于 Monaco Editor（VSCode 同款编辑器）
  - 支持 JavaScript 语法高亮
  - 行号显示
  - 当前执行行高亮

- **可视化画布**
  - 支持三种数据结构的可视化：
    - 数组 (Array) - 矩形块表示，支持颜色标记
    - 链表 (LinkedList) - 节点 + 箭头指针
    - 二叉树 (Binary Tree) - 层级布局
  - 动画过渡效果（移动、变色、缩放）

- **执行控制栏**
  - 播放/暂停
  - 单步执行
  - 重置
  - 速度调节 (0.5x - 2x)

- **内置题目**
  - 两数之和 (Two Sum)
  - 反转链表 (Reverse Linked List)
  - 二叉树前序遍历 (Preorder Traversal)

## 技术栈

- **前端框架**: React 18
- **类型系统**: TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS
- **状态管理**: Zustand
- **代码编辑器**: @monaco-editor/react
- **可视化**: HTML5 Canvas

## 项目结构

```
leetcode-visualizer/
├── src/
│   ├── components/           # React 组件
│   │   ├── CodeEditor.tsx    # 代码编辑器
│   │   ├── Controls.tsx      # 执行控制栏
│   │   ├── LogPanel.tsx      # 日志面板
│   │   ├── ProblemList.tsx   # 题目列表
│   │   └── VisualizationCanvas.tsx # 可视化画布
│   ├── executors/            # 执行引擎
│   │   └── ExecutionEngine.ts
│   ├── problems/             # 题目配置
│   │   └── problems.ts
│   ├── stores/               # Zustand 状态管理
│   │   └── executionStore.ts
│   ├── types/                # TypeScript 类型定义
│   │   ├── index.ts
│   │   ├── data-structures.ts
│   │   └── execution.ts
│   ├── App.tsx               # 主应用组件
│   ├── main.tsx              # 应用入口
│   └── index.css             # 全局样式
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── README.md
```

## 快速开始

### 环境要求

- Node.js 18+
- npm 或 yarn

### 安装依赖

```bash
cd leetcode-visualizer
npm install
```

### 启动开发服务器

```bash
npm run dev
```

然后在浏览器中访问 `http://localhost:5173`

### 构建生产版本

```bash
npm run build
```

### 预览生产版本

```bash
npm run preview
```

## 使用方法

1. **选择题目**
   - 在左侧"算法题目列表"中选择要学习的算法题目

2. **开始执行**
   - 点击"开始执行"按钮，查看算法自动执行过程
   - 观察可视化画布中数据结构的实时变化
   - 注意代码中的高亮行

3. **单步执行**
   - 点击"单步执行"按钮，逐行查看算法逻辑
   - 适合理解算法的每一步操作

4. **调整速度**
   - 拖动速度滑块，调整执行速度
   - 慢速适合初学者，快速适合复习

5. **查看日志**
   - 执行日志会显示在底部面板
   - 包含每个步骤的详细信息

## 题目说明

### 1. 两数之和 (Two Sum)

**题目描述**: 给定一个整数数组 nums 和一个整数目标值 target，请你在该数组中找出和为目标值的那两个整数，并返回它们的数组下标。

**算法思路**: 使用哈希表存储已遍历的数字及其索引，遍历数组时检查 complement 是否已存在于哈希表中。

**时间复杂度**: O(n)
**空间复杂度**: O(n)

### 2. 反转链表 (Reverse Linked List)

**题目描述**: 给你单链表的头节点 head，请你反转链表，并返回反转后的链表。

**算法思路**: 使用三指针法，依次反转每个节点的指向。

**时间复杂度**: O(n)
**空间复杂度**: O(1)

### 3. 二叉树前序遍历 (Preorder Traversal)

**题目描述**: 给你二叉树的根节点 root，返回它节点值的前序遍历。前序遍历顺序：根 -> 左子树 -> 右子树

**算法思路**: 使用递归方法，按照根 - 左 - 右的顺序遍历树。

**时间复杂度**: O(n)
**空间复杂度**: O(h), h 为树的高度

## 添加新题目

如果你想添加自己的算法题目，需要：

1. 在 `src/problems/problems.ts` 中添加题目配置
2. 在 `src/executors/ExecutionEngine.ts` 中实现执行步骤生成逻辑

示例：

```typescript
{
  id: 'your-problem-id',
  title: '题目名称',
  description: '题目描述',
  starterCode: `// JavaScript 代码`,
  language: 'javascript',
  dataType: 'array', // 或 'linkedlist' | 'binarytree'
  variables: ['var1', 'var2']
}
```

## 扩展开发

### 添加新的可视化类型

1. 在 `src/types/data-structures.ts` 中添加类型定义
2. 在 `src/components/VisualizationCanvas.tsx` 中添加绘制逻辑
3. 在 `src/executors/ExecutionEngine.ts` 中实现对应的执行步骤

### 支持 Python 代码

1. 安装 Monaco Editor 的 Python 语言支持
2. 在 `CodeEditor.tsx` 中添加语言切换功能
3. 在 `ExecutionEngine.ts` 中添加 Python 执行逻辑

## 开发指南

### TypeScript 类型检查

```bash
npx tsc --noEmit
```

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request!

---

**作者**: LeetCode Visualizer Team
**版本**: 1.0.0
