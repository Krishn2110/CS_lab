export const MOCK_PROBLEMS = {
  'prob-two-sum': {
    id: 'prob-two-sum',
    assignmentId: 'asg-lab-4',
    courseId: 'course-cs301',
    problemNumber: 1,
    title: 'Two Sum in Array',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.\n\nYou may assume that each input would have **exactly one solution**, and you may not use the same element twice.\n\nYou can return the answer in any order.`,
    inputFormat: 'First line contains integer n, followed by n space-separated integers. Next line contains target integer.',
    outputFormat: 'Return two zero-indexed integers [i, j] representing the matching element positions.',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
    ],
    difficulty: 'EASY',
    marks: 25,
    allowedLanguages: ['C++', 'Python 3', 'Java'],
    starterCode: {
      'C++': `#include <vector>
#include <unordered_map>
using namespace std;

class Solution {
public:
    vector<int> twoSum(vector<int>& nums, int target) {
        unordered_map<int, int> numMap;
        for (int i = 0; i < nums.size(); i++) {
            int complement = target - nums[i];
            if (numMap.count(complement)) {
                return {numMap[complement], i};
            }
            numMap[nums[i]] = i;
        }
        return {};
    }
};`,
      'Python 3': `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        seen = {}
        for i, num in enumerate(nums):
            complement = target - num
            if complement in seen:
                return [seen[complement], i]
            seen[num] = i
        return []
`,
      'Java': `import java.util.HashMap;
import java.util.Map;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[0];
    }
}`,
    },
    sampleTestCases: [
      {
        id: 'tc-1',
        problemId: 'prob-two-sum',
        input: 'nums = [2,7,11,15], target = 9',
        expectedOutput: '[0,1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
        isHidden: false,
      },
      {
        id: 'tc-2',
        problemId: 'prob-two-sum',
        input: 'nums = [3,2,4], target = 6',
        expectedOutput: '[1,2]',
        explanation: 'nums[1] + nums[2] == 6, we return [1, 2].',
        isHidden: false,
      },
      {
        id: 'tc-3',
        problemId: 'prob-two-sum',
        input: 'nums = [3,3], target = 6',
        expectedOutput: '[0,1]',
        explanation: 'Both duplicate values add up to target.',
        isHidden: false,
      },
    ],
    hiddenTestCaseCount: 7,
  },

  'prob-binary-tree-inorder': {
    id: 'prob-binary-tree-inorder',
    assignmentId: 'asg-lab-4',
    courseId: 'course-cs301',
    problemNumber: 2,
    title: 'Binary Tree Inorder Traversal',
    description: `Given the root of a binary tree, return the inorder traversal of its nodes' values.\n\nMust be implemented using an iterative approach with explicit stack or recursion.`,
    inputFormat: 'Level-order serialized representation of binary tree where null denotes absent node.',
    outputFormat: 'Array of integer values visited in left-root-right order.',
    constraints: [
      'The number of nodes in the tree is in the range [0, 100].',
      '-100 <= Node.val <= 100',
      'Time complexity must be O(N).',
    ],
    difficulty: 'EASY',
    marks: 25,
    allowedLanguages: ['C++', 'Python 3', 'Java'],
    starterCode: {
      'C++': `#include <vector>
using namespace std;

struct TreeNode {
    int val;
    TreeNode *left;
    TreeNode *right;
    TreeNode(int x) : val(x), left(nullptr), right(nullptr) {}
};

class Solution {
public:
    vector<int> inorderTraversal(TreeNode* root) {
        // Write your solution here
        return {};
    }
};`,
      'Python 3': `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right

class Solution:
    def inorderTraversal(self, root: TreeNode | None) -> list[int]:
        # Write your solution here
        return []
`,
      'Java': `import java.util.*;

class TreeNode {
    int val;
    TreeNode left;
    TreeNode right;
    TreeNode(int x) { val = x; }
}

class Solution {
    public List<Integer> inorderTraversal(TreeNode root) {
        // Write your solution here
        return new ArrayList<>();
    }
}`,
    },
    sampleTestCases: [
      {
        id: 'tc-bt-1',
        problemId: 'prob-binary-tree-inorder',
        input: 'root = [1,null,2,3]',
        expectedOutput: '[1,3,2]',
        explanation: 'Standard inorder visit traversal.',
        isHidden: false,
      },
    ],
    hiddenTestCaseCount: 5,
  },

  'prob-validate-bst': {
    id: 'prob-validate-bst',
    assignmentId: 'asg-lab-4',
    courseId: 'course-cs301',
    problemNumber: 3,
    title: 'Validate Binary Search Tree',
    description: `Given the root of a binary tree, determine if it is a valid binary search tree (BST).\n\nA valid BST requires all left-subtree keys to be strictly less than node key, and all right-subtree keys strictly greater.`,
    inputFormat: 'Level-order serialized representation of binary tree.',
    outputFormat: 'Boolean true if valid BST, false otherwise.',
    constraints: [
      'The number of nodes in the tree is in the range [1, 10^4].',
      '-2^31 <= Node.val <= 2^31 - 1',
    ],
    difficulty: 'MEDIUM',
    marks: 25,
    allowedLanguages: ['C++', 'Python 3', 'Java'],
    starterCode: {
      'C++': `class Solution {
public:
    bool isValidBST(TreeNode* root) {
        // Write your solution here
        return true;
    }
};`,
      'Python 3': `class Solution:
    def isValidBST(self, root: TreeNode | None) -> bool:
        # Write your solution here
        return True
`,
      'Java': `class Solution {
    public boolean isValidBST(TreeNode root) {
        // Write your solution here
        return true;
    }
}`,
    },
    sampleTestCases: [
      {
        id: 'tc-bst-1',
        problemId: 'prob-validate-bst',
        input: 'root = [2,1,3]',
        expectedOutput: 'true',
        explanation: 'Left child 1 < 2 < Right child 3',
        isHidden: false,
      },
    ],
    hiddenTestCaseCount: 8,
  },

  'prob-lowest-common-ancestor': {
    id: 'prob-lowest-common-ancestor',
    assignmentId: 'asg-lab-4',
    courseId: 'course-cs301',
    problemNumber: 4,
    title: 'Lowest Common Ancestor in Tree',
    description: `Given a binary tree, find the lowest common ancestor (LCA) of two given nodes p and q in the tree.`,
    inputFormat: 'Binary tree root node and pointers to nodes p and q.',
    outputFormat: 'The node value of the lowest common ancestor.',
    constraints: [
      'The number of nodes in the tree is in the range [2, 10^5].',
      'All Node.val are unique.',
      'p != q and both p and q exist in the tree.',
    ],
    difficulty: 'MEDIUM',
    marks: 25,
    allowedLanguages: ['C++', 'Python 3', 'Java'],
    starterCode: {
      'C++': `class Solution {
public:
    TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
        // Write your solution here
        return root;
    }
};`,
      'Python 3': `class Solution:
    def lowestCommonAncestor(self, root: 'TreeNode', p: 'TreeNode', q: 'TreeNode') -> 'TreeNode':
        # Write your solution here
        return root
`,
      'Java': `class Solution {
    public TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
        // Write your solution here
        return root;
    }
}`,
    },
    sampleTestCases: [
      {
        id: 'tc-lca-1',
        problemId: 'prob-lowest-common-ancestor',
        input: 'root = [3,5,1,6,2,0,8,null,null,7,4], p = 5, q = 1',
        expectedOutput: '3',
        explanation: 'The LCA of nodes 5 and 1 is 3.',
        isHidden: false,
      },
    ],
    hiddenTestCaseCount: 6,
  },

  'prob-paging-sim': {
    id: 'prob-paging-sim',
    assignmentId: 'asg-os-mem',
    courseId: 'course-cs405',
    problemNumber: 1,
    title: 'Virtual Page Replacement (LRU & FIFO)',
    description: `Implement the Least Recently Used (LRU) and First-In-First-Out (FIFO) page replacement algorithms. Given a frame size and sequence of page references, calculate the total number of page faults.`,
    inputFormat: 'Frame count on first line, followed by reference string of page numbers.',
    outputFormat: 'Number of page faults encountered.',
    constraints: [
      '1 <= frames <= 64',
      '1 <= reference string length <= 10^4',
    ],
    difficulty: 'MEDIUM',
    marks: 50,
    allowedLanguages: ['C++', 'Python 3', 'Java'],
    starterCode: {
      'C++': `int calculatePageFaultsLRU(int frames, vector<int>& pages) {\n    return 0;\n}`,
      'Python 3': `def calculate_page_faults_lru(frames: int, pages: list[int]) -> int:\n    return 0`,
      'Java': `class PageSimulator {\n    public static int lru(int frames, int[] pages) {\n        return 0;\n    }\n}`,
    },
    sampleTestCases: [
      {
        id: 'tc-page-1',
        problemId: 'prob-paging-sim',
        input: 'frames = 3, pages = [7, 0, 1, 2, 0, 3, 0, 4, 2, 3]',
        expectedOutput: '7',
        explanation: 'Standard LRU page fault count under 3 physical frames.',
        isHidden: false,
      },
    ],
    hiddenTestCaseCount: 8,
  },

  'prob-practice-invert-tree': {
    id: 'prob-practice-invert-tree',
    assignmentId: 'asg-practice-invert-tree',
    courseId: 'course-cs301',
    problemNumber: 1,
    title: 'Invert Binary Tree (Practice)',
    isPractice: true,
    description: `Given the root of a binary tree, invert the tree (swap left and right children recursively), and return its root.\n\n*Note: This is an ungraded practice problem with 0 marks intended for concept mastery.*`,
    inputFormat: 'Level-order serialized representation of binary tree root.',
    outputFormat: 'Level-order serialized inverted binary tree.',
    constraints: [
      'The number of nodes in the tree is in the range [0, 100].',
      '-100 <= Node.val <= 100',
    ],
    difficulty: 'EASY',
    marks: 0,
    allowedLanguages: ['C++', 'Python 3', 'Java'],
    starterCode: {
      'C++': `TreeNode* invertTree(TreeNode* root) {\n    if (!root) return nullptr;\n    swap(root->left, root->right);\n    invertTree(root->left);\n    invertTree(root->right);\n    return root;\n}`,
      'Python 3': `def invert_tree(root):\n    if not root:\n        return None\n    root.left, root.right = root.right, root.left\n    invert_tree(root.left)\n    invert_tree(root.right)\n    return root`,
      'Java': `public TreeNode invertTree(TreeNode root) {\n    if (root == null) return null;\n    TreeNode temp = root.left;\n    root.left = invertTree(root.right);\n    root.right = invertTree(temp);\n    return root;\n}`,
    },
    sampleTestCases: [
      {
        id: 'tc-pr-1',
        problemId: 'prob-practice-invert-tree',
        input: 'root = [4,2,7,1,3,6,9]',
        expectedOutput: '[4,7,2,9,6,3,1]',
        explanation: 'Nodes swapped at each depth level.',
        isHidden: false,
      },
    ],
    hiddenTestCaseCount: 5,
  },

  'prob-practice-palindrome': {
    id: 'prob-practice-palindrome',
    assignmentId: 'asg-practice-palindrome',
    courseId: 'course-cs301',
    problemNumber: 2,
    title: 'Valid Palindrome (Practice)',
    isPractice: true,
    description: `A phrase is a palindrome if, after converting all uppercase letters into lowercase letters and removing all non-alphanumeric characters, it reads the same forward and backward.\n\n*Note: This is an ungraded practice problem with 0 marks.*`,
    inputFormat: 'Single string s.',
    outputFormat: 'Boolean true or false.',
    constraints: [
      '1 <= s.length <= 2 * 10^5',
      's consists only of printable ASCII characters.',
    ],
    difficulty: 'EASY',
    marks: 0,
    allowedLanguages: ['C++', 'Python 3', 'Java'],
    starterCode: {
      'C++': `bool isPalindrome(string s) {\n    // Implement two-pointer check\n    return true;\n}`,
      'Python 3': `def is_palindrome(s: str) -> bool:\n    # Implement two-pointer check\n    return True`,
      'Java': `public boolean isPalindrome(String s) {\n    return true;\n}`,
    },
    sampleTestCases: [
      {
        id: 'tc-pr-2',
        problemId: 'prob-practice-palindrome',
        input: 's = "A man, a plan, a canal: Panama"',
        expectedOutput: 'true',
        explanation: '"amanaplanacanalpanama" is a palindrome.',
        isHidden: false,
      },
    ],
    hiddenTestCaseCount: 4,
  },
};

