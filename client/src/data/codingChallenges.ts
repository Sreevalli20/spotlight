import { CodingChallenge } from '../types';

export const CODING_CHALLENGES: CodingChallenge[] = [
  {
    id: 'cc-two-sum',
    title: 'Two Sum Indices',
    difficulty: 'Easy',
    category: 'Arrays & Hash Maps',
    estimatedMinutes: 15,
    functionName: 'twoSum',
    prompt:
      'Given an array of integers nums and an integer target, return the indices [i, j] (i < j) of the two distinct elements that add up to target. Return an empty array [] if no valid pair exists.',
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i], target <= 10^9',
      'Aim for O(n) time complexity using a hash map.',
    ],
    examples: [
      {
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        explanation: 'nums[0] + nums[1] = 2 + 7 = 9.',
      },
      {
        input: 'nums = [3, 2, 4], target = 6',
        output: '[1, 2]',
      },
    ],
    starterCode: `function twoSum(nums, target) {
  // Use a Map to store seen values and their indices
  
  return [];
}`,
    solutionHint:
      'As you iterate through nums, compute complement = target - nums[i]. If complement is already in the Map, return [map.get(complement), i]. Otherwise store nums[i] -> i.',
    testCases: [
      { id: 't1', label: 'Basic pair', args: [[2, 7, 11, 15], 9], expected: [0, 1] },
      { id: 't2', label: 'Non-adjacent pair', args: [[3, 2, 4], 6], expected: [1, 2] },
      { id: 't3', label: 'Duplicate values', args: [[3, 3], 6], expected: [0, 1] },
      { id: 't4', label: 'Negative numbers', args: [[-5, 8, 12, 3], 7], expected: [0, 2], hidden: true },
    ],
  },
  {
    id: 'cc-valid-parens',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    category: 'Stacks & Strings',
    estimatedMinutes: 15,
    functionName: 'isValid',
    prompt:
      'Given a string s containing only the bracket characters (, ), {, }, [, and ], determine whether the input string is balanced and properly nested.',
    constraints: [
      '0 <= s.length <= 10^4',
      'Every closing bracket must match the most recent unclosed opening bracket.',
    ],
    examples: [
      { input: 's = "({[]})"', output: 'true' },
      { input: 's = "([)]"', output: 'false', explanation: 'Closing order does not match nesting.' },
    ],
    starterCode: `function isValid(s) {
  const stack = [];
  const pairs = { ')': '(', '}': '{', ']': '[' };
  // Complete the validation logic
  
  return stack.length === 0;
}`,
    solutionHint:
      'Push opening brackets onto a stack. On a closing bracket, pop from the stack and verify it equals pairs[ch]. Return false on mismatch or empty stack.',
    testCases: [
      { id: 't1', label: 'Nested valid', args: ['({[]})'], expected: true },
      { id: 't2', label: 'Simple sequential', args: ['()[]{}'], expected: true },
      { id: 't3', label: 'Crossed mismatch', args: ['([)]'], expected: false },
      { id: 't4', label: 'Leading closer', args: [']('], expected: false },
      { id: 't5', label: 'Empty string', args: [''], expected: true, hidden: true },
    ],
  },
  {
    id: 'cc-longest-unique',
    title: 'Longest Substring Without Repeats',
    difficulty: 'Medium',
    category: 'Sliding Window',
    estimatedMinutes: 20,
    functionName: 'lengthOfLongestSubstring',
    prompt:
      'Given a string s, return the length of the longest contiguous substring that contains no repeating characters.',
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      'Target O(n) time complexity using a sliding window.',
    ],
    examples: [
      {
        input: 's = "abcabcbb"',
        output: '3',
        explanation: 'The longest unique substring is "abc" with length 3.',
      },
      { input: 's = "bbbbb"', output: '1' },
    ],
    starterCode: `function lengthOfLongestSubstring(s) {
  let left = 0;
  let best = 0;
  const lastSeen = new Map();
  // Slide right across s and update left when duplicates appear
  
  return best;
}`,
    solutionHint:
      'Store each character’s latest index in lastSeen. When char was seen at or after left, jump left to lastSeen.get(char) + 1.',
    testCases: [
      { id: 't1', label: 'Repeating pattern', args: ['abcabcbb'], expected: 3 },
      { id: 't2', label: 'All identical', args: ['bbbbb'], expected: 1 },
      { id: 't3', label: 'Mixed jump', args: ['pwwkew'], expected: 3 },
      { id: 't4', label: 'Empty string', args: [''], expected: 0 },
      { id: 't5', label: 'All distinct', args: ['abcdefg'], expected: 7, hidden: true },
    ],
  },
  {
    id: 'cc-merge-intervals',
    title: 'Merge Overlapping Intervals',
    difficulty: 'Medium',
    category: 'Sorting & Intervals',
    estimatedMinutes: 25,
    functionName: 'mergeIntervals',
    prompt:
      'Given an array of intervals where intervals[i] = [start, end], merge all overlapping intervals and return an array of non-overlapping intervals sorted by start time.',
    constraints: [
      '0 <= intervals.length <= 10^4',
      'Intervals touching at endpoints (e.g., [1, 4] and [4, 5]) count as overlapping.',
    ],
    examples: [
      {
        input: 'intervals = [[1,3],[2,6],[8,10],[15,18]]',
        output: '[[1,6],[8,10],[15,18]]',
      },
    ],
    starterCode: `function mergeIntervals(intervals) {
  if (intervals.length <= 1) return intervals;
  const sorted = intervals.map(pair => [pair[0], pair[1]]).sort((a, b) => a[0] - b[0]);
  const result = [sorted[0]];
  // Merge overlapping ranges into result
  
  return result;
}`,
    solutionHint:
      'For each [start, end] in sorted, compare start with last[1]. If start <= last[1], extend last[1] = Math.max(last[1], end); otherwise push [start, end].',
    testCases: [
      {
        id: 't1',
        label: 'Standard overlap',
        args: [[[1, 3], [2, 6], [8, 10], [15, 18]]],
        expected: [[1, 6], [8, 10], [15, 18]],
      },
      {
        id: 't2',
        label: 'Touching endpoints',
        args: [[[1, 4], [4, 5]]],
        expected: [[1, 5]],
      },
      {
        id: 't3',
        label: 'Unsorted input',
        args: [[[6, 8], [1, 9], [2, 4]]],
        expected: [[1, 9]],
      },
      {
        id: 't4',
        label: 'Empty input',
        args: [[]],
        expected: [],
        hidden: true,
      },
    ],
  },
  {
    id: 'cc-group-anagrams',
    title: 'Group Anagrams',
    difficulty: 'Medium',
    category: 'Hash Maps & Strings',
    estimatedMinutes: 20,
    functionName: 'groupAnagrams',
    prompt:
      'Given an array of lowercase strings strs, group the anagrams together and return an array of arrays. For deterministic grading, sort each inner group alphabetically and sort groups by their first word.',
    constraints: [
      '0 <= strs.length <= 10^4',
      'Return inner groups sorted alphabetically and outer list sorted by group[0].',
    ],
    examples: [
      {
        input: 'strs = ["eat","tea","tan","ate","nat","bat"]',
        output: '[["ate","eat","tea"],["bat"],["nat","tan"]]',
      },
    ],
    starterCode: `function groupAnagrams(strs) {
  const map = new Map();
  // Group words using a canonical sorted-character key
  
  return [];
}`,
    solutionHint:
      'For each word, compute key = word.split("").sort().join(""). Push word to map.get(key). Finally sort each inner array and sort the outer array by a[0].localeCompare(b[0]).',
    testCases: [
      {
        id: 't1',
        label: 'Multiple groups',
        args: [['eat', 'tea', 'tan', 'ate', 'nat', 'bat']],
        expected: [['ate', 'eat', 'tea'], ['bat'], ['nat', 'tan']],
      },
      {
        id: 't2',
        label: 'Single word',
        args: [['hello']],
        expected: [['hello']],
      },
      {
        id: 't3',
        label: 'Empty string element',
        args: [['']],
        expected: [['']],
        hidden: true,
      },
    ],
  },
  {
    id: 'cc-flatten-array',
    title: 'Deep Flatten Array',
    difficulty: 'Hard',
    category: 'Recursion & JS Fundamentals',
    estimatedMinutes: 20,
    functionName: 'deepFlatten',
    prompt:
      'Implement deepFlatten(arr) to recursively flatten arbitrarily nested arrays into a single flat array without calling Array.prototype.flat(). Preserve element order.',
    constraints: [
      'Do not rely on built-in .flat().',
      'Handle empty nested arrays cleanly.',
    ],
    examples: [
      { input: 'arr = [1, [2, [3, [4]], 5]]', output: '[1, 2, 3, 4, 5]' },
      { input: 'arr = [[], [1, []], [[2]]]', output: '[1, 2]' },
    ],
    starterCode: `function deepFlatten(arr) {
  const out = [];
  // Recursively traverse elements and push non-array values
  
  return out;
}`,
    solutionHint:
      'Write a helper loop: for each item of current, if Array.isArray(item) recurse into it; otherwise push item to out.',
    testCases: [
      { id: 't1', label: 'Deeply nested', args: [[1, [2, [3, [4]], 5]]], expected: [1, 2, 3, 4, 5] },
      { id: 't2', label: 'Empty sub-arrays', args: [[[], [1, []], [[2]]]], expected: [1, 2] },
      { id: 't3', label: 'Already flat', args: [[10, 20, 30]], expected: [10, 20, 30] },
      { id: 't4', label: 'Mixed types', args: [['a', [true, [null, [42]]]]], expected: ['a', true, null, 42], hidden: true },
    ],
  },
];
