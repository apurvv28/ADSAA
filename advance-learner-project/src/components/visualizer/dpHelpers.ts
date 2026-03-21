import { VisualStep } from "./GreedyDPVisualizer";

export const KNAPSACK_01_CODE = [
  "int knapsack(int W, vector<int>& wt, vector<int>& val, int n) {",
  "    vector<vector<int>> dp(n + 1, vector<int>(W + 1));",
  "    for (int i = 0; i <= n; i++) {",
  "        for (int w = 0; w <= W; w++) {",
  "            if (i == 0 || w == 0) dp[i][w] = 0;",
  "            else if (wt[i - 1] <= w)",
  "                dp[i][w] = max(val[i - 1] + dp[i - 1][w - wt[i - 1]], dp[i - 1][w]);",
  "            else dp[i][w] = dp[i - 1][w];",
  "        }",
  "    }",
  "    return dp[n][W];",
  "}"
];

export function generateKnapsack01Steps(
  capacity: number,
  items: { id: string; w: number; v: number }[]
): VisualStep[] {
  const steps: VisualStep[] = [];
  const n = items.length;
  // Initialize matrix with null
  const matrix: (number | null)[][] = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(null));

  steps.push({
    explanation: "Initialize DP table with (n+1) rows and (capacity+1) columns.",
    activeCodeLine: 2,
    data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [-1, -1] }
  });

  for (let i = 0; i <= n; i++) {
    for (let w = 0; w <= capacity; w++) {
      if (i === 0 || w === 0) {
        matrix[i][w] = 0;
        steps.push({
          explanation: `Base case: dp[${i}][${w}] = 0`,
          activeCodeLine: 5,
          data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [i, w] }
        });
      } else {
        const item = items[i - 1];
        if (item.w <= w) {
          const valTake = item.v + (matrix[i - 1][w - item.w] as number);
          const valSkip = matrix[i - 1][w] as number;
          matrix[i][w] = Math.max(valTake, valSkip);
          steps.push({
            explanation: `Checking item ${item.id}. Weight fits! Max of take (${valTake}) or skip (${valSkip}) = ${matrix[i][w]}`,
            activeCodeLine: 7,
            data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [i, w] }
          });
        } else {
          matrix[i][w] = matrix[i - 1][w];
          steps.push({
            explanation: `Checking item ${item.id}. Weight too large! ${item.w} > ${w}. Skip it.`,
            activeCodeLine: 8,
            data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [i, w] }
          });
        }
      }
    }
  }

  steps.push({
    explanation: "Finished filling DP table. Result is at the bottom right.",
    activeCodeLine: 11,
    data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [n, capacity] }
  });

  return steps;
}

export const MATRIX_CHAIN_CODE = [
  "int matrixChainOrder(vector<int>& p, int n) {",
  "    int m[n][n];",
  "    for (int i = 1; i < n; i++) m[i][i] = 0;",
  "",
  "    for (int L = 2; L < n; L++) {",
  "        for (int i = 1; i < n - L + 1; i++) {",
  "            int j = i + L - 1;",
  "            m[i][j] = INT_MAX;",
  "            for (int k = i; k <= j - 1; k++) {",
  "                int q = m[i][k] + m[k + 1][j] + p[i - 1] * p[k] * p[j];",
  "                if (q < m[i][j]) m[i][j] = q;",
  "            }",
  "        }",
  "    }",
  "    return m[1][n - 1];",
  "}"
];

export function generateMatrixChainSteps(dimensions: number[]): VisualStep[] {
  const steps: VisualStep[] = [];
  const n = dimensions.length;
  // Initialize matrix with null. Size is n (0 to n-1, but we use 1 to n-1)
  const matrix: (number | null)[][] = Array.from({ length: Object.keys(dimensions).length - 1 }, () =>
    Array(Object.keys(dimensions).length - 1).fill(null)
  );

  steps.push({
    explanation: "Initialize DP table for Matrix Chain Multiplication.",
    activeCodeLine: 2,
    data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [-1, -1] }
  });

  for (let i = 1; i < n; i++) {
    matrix[i - 1][i - 1] = 0; // Using 0-indexed representation in UI matrix
  }

  steps.push({
    explanation: "Cost of multiplying one matrix is 0.",
    activeCodeLine: 3,
    data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [-1, -1] }
  });

  for (let L = 2; L < n; L++) {
    for (let i = 1; i < n - L + 1; i++) {
      const j = i + L - 1;
      let minCost = Infinity;

      for (let k = i; k <= j - 1; k++) {
        const cost =
          (matrix[i - 1][k - 1] as number) +
          (matrix[k][j - 1] as number) +
          dimensions[i - 1] * dimensions[k] * dimensions[j];
        if (cost < minCost) {
          minCost = cost;
        }
      }

      matrix[i - 1][j - 1] = minCost;

      steps.push({
        explanation: `Calculated min cost for chain from ${i} to ${j}: ${minCost}`,
        activeCodeLine: 11,
        data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [i - 1, j - 1] }
      });
    }
  }

  steps.push({
    explanation: "Result is at the top right of the active matrix area.",
    activeCodeLine: 15,
    data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [0, n - 2] }
  });

  return steps;
}

export const LCS_CODE = [
  "int lcs(string X, string Y, int m, int n) {",
  "    int dp[m + 1][n + 1];",
  "    for (int i = 0; i <= m; i++) {",
  "        for (int j = 0; j <= n; j++) {",
  "            if (i == 0 || j == 0) dp[i][j] = 0;",
  "            else if (X[i - 1] == Y[j - 1]) dp[i][j] = dp[i - 1][j - 1] + 1;",
  "            else dp[i][j] = max(dp[i - 1][j], dp[i][j - 1]);",
  "        }",
  "    }",
  "    return dp[m][n];",
  "}"
];

export function generateLCSSteps(X: string, Y: string): VisualStep[] {
  const steps: VisualStep[] = [];
  const m = X.length;
  const n = Y.length;

  const matrix: (number | null)[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(null));

  steps.push({
    explanation: `Initialize DP table for LCS ('${X}' vs '${Y}').`,
    activeCodeLine: 2,
    data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [-1, -1] }
  });

  for (let i = 0; i <= m; i++) {
    for (let j = 0; j <= n; j++) {
      if (i === 0 || j === 0) {
        matrix[i][j] = 0;
      } else if (X[i - 1] === Y[j - 1]) {
        matrix[i][j] = (matrix[i - 1][j - 1] as number) + 1;
        steps.push({
          explanation: `Match at X[${i-1}] ('${X[i-1]}') == Y[${j-1}] ('${Y[j-1]}'). LCS increases!`,
          activeCodeLine: 6,
          data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [i, j] }
        });
      } else {
        matrix[i][j] = Math.max(matrix[i - 1][j] as number, matrix[i][j - 1] as number);
        steps.push({
          explanation: `Mismatch. Taking max of above and left: ${matrix[i][j]}`,
          activeCodeLine: 7,
          data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [i, j] }
        });
      }
    }
  }

  steps.push({
    explanation: "Final result at bottom-right.",
    activeCodeLine: 10,
    data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [m, n] }
  });

  return steps;
}

export const OPTIMAL_BST_CODE = [
  "int optimalBST(vector<int>& keys, vector<int>& freq, int n) {",
  "    int cost[n][n];",
  "    for (int i = 0; i < n; i++) cost[i][i] = freq[i];",
  "",
  "    for (int L = 2; L <= n; L++) {",
  "        for (int i = 0; i <= n - L; i++) {",
  "            int j = i + L - 1;",
  "            cost[i][j] = INT_MAX;",
  "            int sum = 0;",
  "            for (int k = i; k <= j; k++) sum += freq[k];",
  "            for (int r = i; r <= j; r++) {",
  "                int c = ((r > i) ? cost[i][r - 1] : 0) +",
  "                        ((r < j) ? cost[r + 1][j] : 0) + sum;",
  "                if (c < cost[i][j]) cost[i][j] = c;",
  "            }",
  "        }",
  "    }",
  "    return cost[0][n - 1];",
  "}"
];

export function generateOptimalBstSteps(freqs: number[]): VisualStep[] {
  const steps: VisualStep[] = [];
  const n = freqs.length;
  const matrix: (number | null)[][] = Array.from({ length: n }, () => Array(n).fill(null));

  steps.push({
    explanation: "Initialize Optimal BST table.",
    activeCodeLine: 2,
    data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [-1, -1] }
  });

  for (let i = 0; i < n; i++) {
    matrix[i][i] = freqs[i];
  }

  steps.push({
    explanation: "Base cases: ranges of length 1 have cost = freq[i].",
    activeCodeLine: 3,
    data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [-1, -1] }
  });

  for (let L = 2; L <= n; L++) {
    for (let i = 0; i <= n - L; i++) {
      const j = i + L - 1;
      let minCost = Infinity;

      let sum = 0;
      for (let k = i; k <= j; k++) sum += freqs[k];

      for (let r = i; r <= j; r++) {
        const c =
          (r > i ? (matrix[i][r - 1] as number) : 0) +
          (r < j ? (matrix[r + 1][j] as number) : 0) +
          sum;
        if (c < minCost) minCost = c;
      }

      matrix[i][j] = minCost;

      steps.push({
        explanation: `Cost for range [${i}...${j}] of length ${L} is ${minCost}`,
        activeCodeLine: 14,
        data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [i, j] }
      });
    }
  }

  steps.push({
    explanation: "Final result at top-right corner.",
    activeCodeLine: 19,
    data: { matrix: JSON.parse(JSON.stringify(matrix)), highlight: [0, n - 1] }
  });

  return steps;
}

export const TSP_CODE = [
  "int tsp(vector<vector<int>>& dist, int start) {",
  "    int n = dist.size();",
  "    vector<vector<int>> dp(1 << n, vector<int>(n, 1e9));",
  "    dp[1 << start][start] = 0;",
  "",
  "    for (int mask = 1; mask < (1 << n); mask += 2) {",
  "        for (int i = 0; i < n; i++) {",
  "            if ((mask & (1 << i))) {",
  "                for (int j = 0; j < n; j++) {",
  "                    if (!(mask & (1 << j))) {",
  "                        dp[mask | (1 << j)][j] = min(dp[mask | (1 << j)][j], dp[mask][i] + dist[i][j]);",
  "                    }",
  "                }",
  "            }",
  "        }",
  "    }",
  "    int ans = 1e9;",
  "    for (int i = 1; i < n; i++) {",
  "        ans = min(ans, dp[(1 << n) - 1][i] + dist[i][start]);",
  "    }",
  "    return ans;",
  "}"
];

export function generateTSPSteps(distances: number[][], cityNames: string[]): VisualStep[] {
  const steps: VisualStep[] = [];
  const n = distances.length;
  // Use DP but visually we show path growth (like the original one) since an actual table is 2^n.
  const dp: number[][] = Array.from({ length: 1 << n }, () => Array(n).fill(1e9));
  // Keep track of paths
  const paths: number[][][] = Array.from({ length: 1 << n }, () => Array(n).fill([]));
  
  dp[1][0] = 0;
  paths[1][0] = [0];

  steps.push({
    explanation: `Start at city ${cityNames[0]}.`,
    activeCodeLine: 4,
    data: { cities: cityNames, path: paths[1][0], cost: 0 }
  });

  for (let mask = 1; mask < (1 << n); mask += 2) {
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        for (let j = 0; j < n; j++) {
          if (!(mask & (1 << j))) {
            const nextMask = mask | (1 << j);
            const newCost = dp[mask][i] + distances[i][j];
            if (newCost < dp[nextMask][j]) {
              dp[nextMask][j] = newCost;
              paths[nextMask][j] = [...paths[mask][i], j];
              
              const p = paths[nextMask][j];
              // Only record a step occasionally if mask isn't too huge, or if it finds a new min
              steps.push({
                explanation: `Update min cost to reach ${cityNames[j]} via mask ${nextMask}.`,
                activeCodeLine: 11,
                data: { cities: cityNames, path: p, cost: newCost }
              });
            }
          }
        }
      }
    }
  }

  let ans = 1e9;
  let bestPath: number[] = [];
  const fullMask = (1 << n) - 1;
  for (let i = 1; i < n; i++) {
    const finalCost = dp[fullMask][i] + distances[i][0];
    if (finalCost < ans) {
      ans = finalCost;
      bestPath = [...paths[fullMask][i], 0];
    }
  }

  steps.push({
    explanation: "Final check returning to start city.",
    activeCodeLine: 19,
    data: { cities: cityNames, path: bestPath, cost: ans }
  });

  return steps;
}
