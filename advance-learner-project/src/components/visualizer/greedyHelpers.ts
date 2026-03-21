import { GreedyDPAlgorithm } from "./GreedyDPVisualizer";

export type VisualStep = {
  explanation: string;
  activeCodeLine: number;
  data: Record<string, unknown>;
};

export const FRACTIONAL_KNAPSACK_CODE = [
  "bool cmp(Item a, Item b) {",
  "    return (double)a.value / a.weight > (double)b.value / b.weight;",
  "}",
  "",
  "double fractionalKnapsack(int capacity, vector<Item>& items) {",
  "    sort(items.begin(), items.end(), cmp);",
  "    double totalValue = 0.0;",
  "    int remaining = capacity;",
  "",
  "    for (auto& item : items) {",
  "        if (item.weight <= remaining) {",
  "            totalValue += item.value;",
  "            remaining -= item.weight;",
  "        } else {",
  "            totalValue += item.value * ((double)remaining / item.weight);",
  "            remaining = 0;",
  "            break;",
  "        }",
  "    }",
  "    return totalValue;",
  "}"
];

export function generateFractionalKnapsackSteps(
  capacity: number,
  inputItems: { id: string; w: number; v: number }[]
): VisualStep[] {
  const steps: VisualStep[] = [];
  
  // Clone and enrich items
  const items = inputItems.map(item => ({
    ...item,
    r: Number((item.v / item.w).toFixed(2)),
    take: 0
  }));

  steps.push({
    explanation: "Initial items list.",
    activeCodeLine: 5,
    data: { capacity, remaining: capacity, totalValue: 0, items: JSON.parse(JSON.stringify(items)) }
  });

  // Sort
  items.sort((a, b) => b.r - a.r);

  steps.push({
    explanation: "Sort items by value/weight ratio (descending).",
    activeCodeLine: 6,
    data: { capacity, remaining: capacity, totalValue: 0, items: JSON.parse(JSON.stringify(items)) }
  });

  let totalValue = 0;
  let remaining = capacity;

  steps.push({
    explanation: "Initialize totalValue = 0 and remaining capacity.",
    activeCodeLine: 8,
    data: { capacity, remaining, totalValue, items: JSON.parse(JSON.stringify(items)) }
  });

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    steps.push({
      explanation: `Checking item ${item.id} (weight: ${item.w}, value: ${item.v}).`,
      activeCodeLine: 10,
      data: { capacity, remaining, totalValue, items: JSON.parse(JSON.stringify(items)) }
    });

    if (item.w <= remaining) {
      totalValue += item.v;
      remaining -= item.w;
      item.take = 1;

      steps.push({
        explanation: `Item ${item.id} fits entirely. Taking full item.`,
        activeCodeLine: 12,
        data: { capacity, remaining, totalValue: Number(totalValue.toFixed(2)), items: JSON.parse(JSON.stringify(items)) }
      });
    } else {
      if (remaining > 0) {
        const fraction = remaining / item.w;
        totalValue += item.v * fraction;
        item.take = fraction;

        steps.push({
          explanation: `Item ${item.id} does not fit. Taking ${(fraction * 100).toFixed(1)}% of it.`,
          activeCodeLine: 15,
          data: { capacity, remaining: 0, totalValue: Number(totalValue.toFixed(2)), items: JSON.parse(JSON.stringify(items)) }
        });
        remaining = 0;
      }
      break;
    }
  }

  steps.push({
    explanation: "Knapsack is processed. Return total value.",
    activeCodeLine: 20,
    data: { capacity, remaining, totalValue: Number(totalValue.toFixed(2)), items: JSON.parse(JSON.stringify(items)) }
  });

  return steps;
}


export const JOB_SEQUENCING_CODE = [
  "bool cmp(Job a, Job b) {",
  "    return a.profit > b.profit;",
  "}",
  "",
  "vector<char> jobSequencing(vector<Job>& jobs, int maxDeadline) {",
  "    sort(jobs.begin(), jobs.end(), cmp);",
  "    vector<char> result(maxDeadline, '-');",
  "    vector<bool> slot(maxDeadline, false);",
  "    int totalProfit = 0;",
  "",
  "    for (int i = 0; i < jobs.size(); i++) {",
  "        for (int j = min(maxDeadline, jobs[i].deadline) - 1; j >= 0; j--) {",
  "            if (slot[j] == false) {",
  "                result[j] = jobs[i].id;",
  "                slot[j] = true;",
  "                totalProfit += jobs[i].profit;",
  "                break;",
  "            }",
  "        }",
  "    }",
  "    return result;",
  "}"
];

export function generateJobSequencingSteps(
  inputJobs: { id: string; d: number; p: number }[],
  maxDeadline: number
): VisualStep[] {
  const steps: VisualStep[] = [];
  
  const jobs = JSON.parse(JSON.stringify(inputJobs)) as { id: string; d: number; p: number }[];
  
  const slots: (string | null)[] = Array(maxDeadline).fill(null);
  let totalProfit = 0;
  const chosen: string[] = [];

  steps.push({
    explanation: "Initial jobs list.",
    activeCodeLine: 5,
    data: { slots: [...slots], jobs: JSON.parse(JSON.stringify(jobs)), chosen: [...chosen], profit: totalProfit }
  });

  jobs.sort((a, b) => b.p - a.p);

  steps.push({
    explanation: "Sort jobs by profit in descending order.",
    activeCodeLine: 6,
    data: { slots: [...slots], jobs: JSON.parse(JSON.stringify(jobs)), chosen: [...chosen], profit: totalProfit }
  });

  steps.push({
    explanation: "Initialize slots and total profit.",
    activeCodeLine: 9,
    data: { slots: [...slots], jobs: JSON.parse(JSON.stringify(jobs)), chosen: [...chosen], profit: totalProfit }
  });

  for (let i = 0; i < jobs.length; i++) {
    const job = jobs[i];
    steps.push({
      explanation: `Checking job ${job.id} (profit: ${job.p}, deadline: ${job.d}).`,
      activeCodeLine: 11,
      data: { slots: [...slots], jobs: JSON.parse(JSON.stringify(jobs)), chosen: [...chosen], profit: totalProfit }
    });

    let scheduled = false;
    // Arrays are 0-indexed, so deadline 1 is index 0
    const startSlot = Math.min(maxDeadline, job.d) - 1;
    
    for (let j = startSlot; j >= 0; j--) {
      if (slots[j] === null) {
        slots[j] = job.id;
        totalProfit += job.p;
        chosen.push(job.id);
        scheduled = true;
        
        steps.push({
          explanation: `Found available slot from right. Scheduled ${job.id} at slot ${j + 1}.`,
          activeCodeLine: 15,
          data: { slots: [...slots], jobs: JSON.parse(JSON.stringify(jobs)), chosen: [...chosen], profit: totalProfit }
        });
        break;
      }
    }

    if (!scheduled) {
      steps.push({
        explanation: `No available slot found for ${job.id} before its deadline.`,
        activeCodeLine: 12,
        data: { slots: [...slots], jobs: JSON.parse(JSON.stringify(jobs)), chosen: [...chosen], profit: totalProfit }
      });
    }
  }

  steps.push({
    explanation: "All jobs processed. Return scheduled sequence.",
    activeCodeLine: 20,
    data: { slots: [...slots], jobs: JSON.parse(JSON.stringify(jobs)), chosen: [...chosen], profit: totalProfit }
  });

  return steps;
}


export const HUFFMAN_CODING_CODE = [
  "struct Node {",
  "    int freq;",
  "    char data;",
  "    Node *left, *right;",
  "    Node(char d, int f) { data = d; freq = f; left = right = NULL; }",
  "};",
  "",
  "struct cmp {",
  "    bool operator()(Node* l, Node* r) { return l->freq > r->freq; }",
  "};",
  "",
  "Node* buildHuffmanTree(vector<char> data, vector<int> freq, int size) {",
  "    priority_queue<Node*, vector<Node*>, cmp> minHeap;",
  "    for (int i = 0; i < size; ++i)",
  "        minHeap.push(new Node(data[i], freq[i]));",
  "",
  "    while (minHeap.size() != 1) {",
  "        Node *left = minHeap.top(); minHeap.pop();",
  "        Node *right = minHeap.top(); minHeap.pop();",
  "",
  "        Node *top = new Node('$', left->freq + right->freq);",
  "        top->left = left;",
  "        top->right = right;",
  "        minHeap.push(top);",
  "    }",
  "    return minHeap.top();",
  "}"
];

export function generateHuffmanCodingSteps(
  inputFrequencies: { char: string; freq: number }[]
): VisualStep[] {
  const steps: VisualStep[] = [];
  
  // To match the visualizer UI's current expectations, it renders a 'forest' array of numbers
  let forest = inputFrequencies.map(n => n.freq).sort((a, b) => a - b);
  
  steps.push({
    explanation: "Create min-heap from given frequencies.",
    activeCodeLine: 14,
    data: { forest: [...forest] }
  });

  while (forest.length > 1) {
    steps.push({
      explanation: "While heap size > 1: check condition.",
      activeCodeLine: 17,
      data: { forest: [...forest] }
    });

    const left = forest.shift()!;
    const right = forest.shift()!;
    const combined = left + right;

    steps.push({
      explanation: `Extract two minimum nodes: ${left} and ${right}.`,
      activeCodeLine: 19,
      data: { forest: [...forest], merge: [left, right], combined }
    });

    forest.push(combined);
    forest.sort((a, b) => a - b);

    steps.push({
      explanation: `Create new internal node with freq ${combined} and insert back into heap.`,
      activeCodeLine: 24,
      data: { forest: [...forest] }
    });
  }

  steps.push({
    explanation: "Heap size is 1. The remaining node is the root of the Huffman Tree.",
    activeCodeLine: 26,
    data: { forest: [...forest] }
  });

  return steps;
}
