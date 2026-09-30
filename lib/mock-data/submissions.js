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
    failedTestCases: [],
    marksAwarded: 92, // Kept hidden on frontend when status is GRADED_PENDING_APPROVAL
    maxMarks: 100,
    reviewerRemarks: 'Under TA review — awaiting Professor approval before release.',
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
  },
];
