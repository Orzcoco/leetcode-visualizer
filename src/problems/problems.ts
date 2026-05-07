import type { ProblemConfig } from '../types';

export const problems: ProblemConfig[] = [
  {
    id: 'two-sum',
    title: '两数之和',
    description: '给定一个整数数组 nums 和一个整数目标值 target，请你在该数组中找出和为目标值的那两个整数，并返回它们的数组下标。',
    starterCode: `// 两数之和 (Two Sum)\n// 时间复杂度：O(n)\n// 空间复杂度：O(n)\n\nfunction twoSum(nums, target) {\n    const map = new Map();\n\n    for (let i = 0; i < nums.length; i++) {\n        const complement = target - nums[i];\n\n        if (map.has(complement)) {\n            return [map.get(complement), i];\n        }\n\n        map.set(nums[i], i);\n    }\n\n    return [];\n}\n\n// 测试用例\nconst nums = [2, 7, 11, 15];\nconst target = 9;\nconsole.log(twoSum(nums, target)); // 输出：[0, 1]\n`,
    language: 'javascript',
    dataType: 'array',
    variables: ['nums', 'target', 'map', 'complement', 'i']
  },
  {
    id: 'reverse-linked-list',
    title: '反转链表',
    description: '给你单链表的头节点 head，请你反转链表，并返回反转后的链表。',
    starterCode: `// 反转链表 (Reverse Linked List)\n// 时间复杂度：O(n)\n// 空间复杂度：O(1)\n\nfunction ListNode(val, next) {\n    this.val = val;\n    this.next = next || null;\n}\n\nfunction reverseList(head) {\n    let prev = null;\n    let curr = head;\n\n    while (curr !== null) {\n        const nextTemp = curr.next;\n        curr.next = prev;\n        prev = curr;\n        curr = nextTemp;\n    }\n\n    return prev;\n}\n\n// 测试用例\nconst head = new ListNode(1, new ListNode(2, new ListNode(3)));\nconsole.log(reverseList(head));\n`,
    language: 'javascript',
    dataType: 'linkedlist',
    variables: ['prev', 'curr', 'nextTemp']
  },
  {
    id: 'preorder-traversal',
    title: '二叉树的前序遍历',
    description: '给你二叉树的根节点 root，返回它节点值的前序遍历。前序遍历顺序：根 -> 左子树 -> 右子树',
    starterCode: `// 二叉树前序遍历 (Preorder Traversal)\n// 时间复杂度：O(n)\n// 空间复杂度：O(h), h 为树的高度\n\n// 二叉树节点定义\nfunction TreeNode(val, left = null, right = null) {\n    this.val = val;\n    this.left = left;\n    this.right = right;\n}\n\nfunction preorderTraversal(root) {\n    const result = [];\n\n    function traverse(node) {\n        if (node === null) return;\n\n        // 访问根节点\n        result.push(node.val);\n\n        // 遍历左子树\n        traverse(node.left);\n\n        // 遍历右子树\n        traverse(node.right);\n    }\n\n    traverse(root);\n    return result;\n}\n\n// 测试用例\n// 构造二叉树:\n//       1\n//      / \\\n//     2   3\n//    / \\\n//   4   5\nconst root = new TreeNode(1, new TreeNode(2, new TreeNode(4), new TreeNode(5)), new TreeNode(3));\nconsole.log(preorderTraversal(root)); // 输出：[1, 2, 4, 5, 3]\n`,
    language: 'javascript',
    dataType: 'binarytree',
    variables: ['result', 'node', 'val']
  }
];
