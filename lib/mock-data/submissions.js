export const INITIAL_SUBMISSIONS = [
  {
    id: 'sub-lab3-graded',
    problemId: 'prob-two-sum',
    problemTitle: 'Two Sum in Array',
    assignmentId: 'asg-lab-3',
    assignmentTitle: 'Lab 3: Hash Tables & Collisions',
    courseId: 'course-cs301',
    courseCode: 'CS301',
    studentId: 'usr-student-01',
    studentName: 'Alex Mercer',
    studentEmail: 'alex.mercer@university.edu',
    language: 'C++',
    code: `#include <vector>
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
    submittedAt: 'Oct 18, 2026 at 4:32 PM',
    status: 'VISIBLE_TO_STUDENT',
    executionStatus: 'ACCEPTED',
    executionTimeMs: 18,
    memoryKb: 10420,
    totalTests: 10,
    passedTests: 10,
    sampleTestsPassed: 3,
    sampleTestsTotal: 3,
    hiddenTestsPassed: 7,
    hiddenTestsTotal: 7,
    failedTestCases: [],
    marksAwarded: 95,
    maxMarks: 100,
    reviewerRemarks: 'Clean single-pass hash map solution. Well documented and optimal O(N) runtime.',
    gradedBy: 'Prof. Vance',
  },
  {
    id: 'sub-sched-released',
    problemId: 'prob-paging-sim',
    problemTitle: 'Process Scheduler & Multi-Level Feedback',
    assignmentId: 'asg-os-sched',
    assignmentTitle: 'Process Scheduler & Multi-Level Feedback',
    courseId: 'course-cs405',
    courseCode: 'CS405',
    studentId: 'usr-student-01',
    studentName: 'Alex Mercer',
    studentEmail: 'alex.mercer@university.edu',
    language: 'Python 3',
    code: `def calculate_page_faults_lru(frames: int, pages: list[int]) -> int:
    memory = []
    faults = 0
    for page in pages:
        if page not in memory:
            if len(memory) == frames:
                memory.pop(0)
            memory.append(page)
            faults += 1
        else:
            memory.remove(page)
            memory.append(page)
    return faults`,
    submittedAt: 'Oct 10, 2026 at 10:15 PM',
    status: 'VISIBLE_TO_STUDENT',
    executionStatus: 'ACCEPTED',
    executionTimeMs: 44,
    memoryKb: 14200,
    totalTests: 8,
    passedTests: 8,
    sampleTestsPassed: 3,
    sampleTestsTotal: 3,
    hiddenTestsPassed: 5,
    hiddenTestsTotal: 5,
    failedTestCases: [],
    marksAwarded: 88,
    maxMarks: 100,
    reviewerRemarks: 'Solid queue implementation. Watch out for edge cases when frame size equals 0.',
    gradedBy: 'Sarah Jenkins (TA)',
  },
  {
    id: 'sub-mem-pending-approval',
    problemId: 'prob-paging-sim',
    problemTitle: 'Virtual Page Replacement (LRU & FIFO)',
    assignmentId: 'asg-os-mem',
    assignmentTitle: 'Memory Management Simulator',
    courseId: 'course-cs405',
    courseCode: 'CS405',
    studentId: 'usr-student-01',
    studentName: 'Alex Mercer',
    studentEmail: 'alex.mercer@university.edu',
    language: 'C++',
    code: `#include <vector>
#include <list>
#include <unordered_map>
using namespace std;

int calculatePageFaultsLRU(int frames, vector<int>& pages) {
    list<int> lruList;
    unordered_map<int, list<int>::iterator> pageMap;
    int faults = 0;
    for (int p : pages) {
        if (pageMap.find(p) == pageMap.end()) {
            if (lruList.size() == frames) {
                int last = lruList.back();
                lruList.pop_back();
                pageMap.erase(last);
            }
            faults++;
        } else {
            lruList.erase(pageMap[p]);
        }
        lruList.push_front(p);
        pageMap[p] = lruList.begin();
    }
    return faults;
}`,
    submittedAt: 'Oct 23, 2026 at 9:12 AM',
    status: 'GRADED_PENDING_APPROVAL',
    executionStatus: 'ACCEPTED',
    executionTimeMs: 28,
    memoryKb: 12800,
    totalTests: 9,
    passedTests: 9,
    sampleTestsPassed: 3,
    sampleTestsTotal: 3,
    hiddenTestsPassed: 6,
    hiddenTestsTotal: 6,
    failedTestCases: [],
    marksAwarded: 92,
    maxMarks: 100,
    reviewerRemarks: 'Under TA review — awaiting Professor approval before release to student.',
    gradedBy: 'Sarah Jenkins (TA)',
  },
  {
    id: 'sub-devon-two-sum-pending',
    problemId: 'prob-two-sum',
    problemTitle: 'Two Sum in Array',
    assignmentId: 'asg-lab-4',
    assignmentTitle: 'Lab 4: Binary Trees & Search Structures',
    courseId: 'course-cs301',
    courseCode: 'CS301',
    studentId: 'usr-student-02',
    studentName: 'Devon Patel',
    studentEmail: 'devon.patel@university.edu',
    language: 'Python 3',
    code: `class Solution:
    def twoSum(self, nums: list[int], target: int) -> list[int]:
        lookup = {}
        for idx, val in enumerate(nums):
            needed = target - val
            if needed in lookup:
                return [lookup[needed], idx]
            lookup[val] = idx
        return []`,
    submittedAt: 'Today at 1:40 PM',
    status: 'GRADED_PENDING_APPROVAL',
    executionStatus: 'ACCEPTED',
    executionTimeMs: 31,
    memoryKb: 11400,
    totalTests: 10,
    passedTests: 10,
    sampleTestsPassed: 3,
    sampleTestsTotal: 3,
    hiddenTestsPassed: 7,
    hiddenTestsTotal: 7,
    failedTestCases: [],
    marksAwarded: 25,
    maxMarks: 25,
    reviewerRemarks: 'Optimal pythonic implementation. Clean lookup dictionary.',
    gradedBy: 'Sarah Jenkins (TA)',
  },
  {
    id: 'sub-elena-bst-pending',
    problemId: 'prob-validate-bst',
    problemTitle: 'Validate Binary Search Tree',
    assignmentId: 'asg-lab-4',
    assignmentTitle: 'Lab 4: Binary Trees & Search Structures',
    courseId: 'course-cs301',
    courseCode: 'CS301',
    studentId: 'usr-student-03',
    studentName: 'Elena Rostova',
    studentEmail: 'elena.rostova@university.edu',
    language: 'Java',
    code: `class Solution {
    public boolean isValidBST(TreeNode root) {
        return validate(root, null, null);
    }
    
    private boolean validate(TreeNode node, Integer low, Integer high) {
        if (node == null) return true;
        if ((low != null && node.val <= low) || (high != null && node.val >= high)) {
            return false;
        }
        return validate(node.left, low, node.val) && validate(node.right, node.val, high);
    }
}`,
    submittedAt: 'Today at 3:15 PM',
    status: 'GRADED_PENDING_APPROVAL',
    executionStatus: 'ACCEPTED',
    executionTimeMs: 12,
    memoryKb: 16500,
    totalTests: 12,
    passedTests: 12,
    sampleTestsPassed: 3,
    sampleTestsTotal: 3,
    hiddenTestsPassed: 9,
    hiddenTestsTotal: 9,
    failedTestCases: [],
    marksAwarded: 25,
    maxMarks: 25,
    reviewerRemarks: 'Flawless recursive bounds validation with Integer limits.',
    gradedBy: 'Sarah Jenkins (TA)',
  },
  {
    id: 'sub-marcus-inorder-pending',
    problemId: 'prob-binary-tree-inorder',
    problemTitle: 'Binary Tree Inorder Traversal',
    assignmentId: 'asg-lab-4',
    assignmentTitle: 'Lab 4: Binary Trees & Search Structures',
    courseId: 'course-cs301',
    courseCode: 'CS301',
    studentId: 'usr-student-04',
    studentName: 'Marcus Chen',
    studentEmail: 'm.chen@university.edu',
    language: 'C++',
    code: `#include <vector>
#include <stack>
using namespace std;

class Solution {
public:
    vector<int> inorderTraversal(TreeNode* root) {
        vector<int> res;
        stack<TreeNode*> s;
        TreeNode* curr = root;
        while (curr != nullptr || !s.empty()) {
            while (curr != nullptr) {
                s.push(curr);
                curr = curr->left;
            }
            curr = s.top();
            s.pop();
            res.push_back(curr->val);
            curr = curr->right;
        }
        return res;
    }
};`,
    submittedAt: 'Yesterday at 7:22 PM',
    status: 'GRADED_PENDING_APPROVAL',
    executionStatus: 'ACCEPTED',
    executionTimeMs: 19,
    memoryKb: 10800,
    totalTests: 8,
    passedTests: 8,
    sampleTestsPassed: 2,
    sampleTestsTotal: 2,
    hiddenTestsPassed: 6,
    hiddenTestsTotal: 6,
    failedTestCases: [],
    marksAwarded: 23,
    maxMarks: 25,
    reviewerRemarks: 'Iterative stack approach well done. Slight penalty on variable naming.',
    gradedBy: 'Sarah Jenkins (TA)',
  },
  {
    id: 'sub-two-sum-failed',
    problemId: 'prob-two-sum',
    problemTitle: 'Two Sum in Array',
    assignmentId: 'asg-lab-4',
    assignmentTitle: 'Lab 4: Binary Trees & Search Structures',
    courseId: 'course-cs301',
    courseCode: 'CS301',
    studentId: 'usr-student-01',
    studentName: 'Alex Mercer',
    studentEmail: 'alex.mercer@university.edu',
    language: 'C++',
    code: `#include <vector>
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
    submittedAt: 'Yesterday at 8:45 PM',
    status: 'PENDING',
    executionStatus: 'WRONG_ANSWER',
    executionTimeMs: 32,
    memoryKb: 11200,
    totalTests: 3,
    passedTests: 2,
    sampleTestsPassed: 2,
    sampleTestsTotal: 2,
    hiddenTestsPassed: 0,
    hiddenTestsTotal: 1,
    failedTestCases: [
      {
        testCaseNumber: 3,
        isHidden: false,
        input: 'nums = [3, 2, 4]\ntarget = 6',
        studentOutput: '[0, 2]',
        expectedOutput: '[1, 2]',
        diffExplanation: 'Expected 1, got 0',
      },
    ],
    maxMarks: 25,
    marksAwarded: null,
    reviewerRemarks: null,
    gradedBy: null,
  },
];
