"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  ChevronUp,
  ChevronDown,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useTTS } from "@/hooks/useTTS";
import { GreedySetupForms } from "./GreedySetupForms";
import { DPSetupForms } from "./DPSetupForms";

export type GreedyDPAlgorithm =
  | "fractional-knapsack"
  | "job-sequencing"
  | "huffman-coding"
  | "knapsack-01"
  | "optimal-bst"
  | "tsp-dp"
  | "matrix-chain"
  | "lcs";

export type VisualStep = {
  explanation: string;
  activeCodeLine: number;
  data: Record<string, unknown>;
};

export type AlgoKind = "fractional" | "job" | "huffman" | "dp-table" | "tsp";

export type AlgoConfig = {
  title: string;
  accent: string;
  kind: AlgoKind;
  code: string[];
  steps: VisualStep[];
};

interface GreedyDPVisualizerProps {
  isOpen: boolean;
  onClose: () => void;
  algorithm: GreedyDPAlgorithm;
}

const SPEEDS = [
  { label: "0.5x", value: 1700 },
  { label: "1x", value: 900 },
  { label: "2x", value: 500 },
  { label: "4x", value: 250 },
];

const CONFIGS: Record<GreedyDPAlgorithm, AlgoConfig> = {
  "fractional-knapsack": {
    title: "Fractional Knapsack (Greedy)",
    accent: "bg-accent-orange",
    kind: "fractional",
    code: [
      "sort items by value/weight ratio descending",
      "remaining = capacity",
      "for each item in sorted items:",
      "  if weight <= remaining: take full item",
      "  else: take remaining/weight fraction",
      "  remaining -= takenWeight",
      "  stop when remaining == 0",
    ],
    steps: [
      {
        explanation: "Sort items by value/weight ratio.",
        activeCodeLine: 1,
        data: {
          capacity: 50,
          items: [
            { id: "A", w: 10, v: 60, r: 6, take: 0 },
            { id: "B", w: 20, v: 100, r: 5, take: 0 },
            { id: "C", w: 30, v: 120, r: 4, take: 0 },
          ],
        },
      },
      {
        explanation: "Take item A fully (best ratio).",
        activeCodeLine: 4,
        data: {
          capacity: 50,
          remaining: 40,
          items: [
            { id: "A", w: 10, v: 60, r: 6, take: 1 },
            { id: "B", w: 20, v: 100, r: 5, take: 0 },
            { id: "C", w: 30, v: 120, r: 4, take: 0 },
          ],
        },
      },
      {
        explanation: "Take item B fully.",
        activeCodeLine: 4,
        data: {
          capacity: 50,
          remaining: 20,
          items: [
            { id: "A", w: 10, v: 60, r: 6, take: 1 },
            { id: "B", w: 20, v: 100, r: 5, take: 1 },
            { id: "C", w: 30, v: 120, r: 4, take: 0 },
          ],
        },
      },
      {
        explanation: "Take 2/3 of item C to fill remaining capacity.",
        activeCodeLine: 5,
        data: {
          capacity: 50,
          remaining: 0,
          items: [
            { id: "A", w: 10, v: 60, r: 6, take: 1 },
            { id: "B", w: 20, v: 100, r: 5, take: 1 },
            { id: "C", w: 30, v: 120, r: 4, take: 0.67 },
          ],
          totalValue: 240,
        },
      },
    ],
  },
  "job-sequencing": {
    title: "Job Sequencing With Deadlines",
    accent: "bg-primary",
    kind: "job",
    code: [
      "sort jobs by profit descending",
      "create slots from 1..maxDeadline",
      "for each job in sorted order:",
      "  place in latest free slot <= deadline",
      "  if slot exists, schedule and add profit",
      "output scheduled sequence",
    ],
    steps: [
      {
        explanation: "Jobs sorted by profit: J1, J2, J3, J4, J5.",
        activeCodeLine: 1,
        data: {
          slots: [null, null, null],
          jobs: [
            { id: "J1", d: 2, p: 100 },
            { id: "J2", d: 1, p: 19 },
            { id: "J3", d: 2, p: 27 },
            { id: "J4", d: 1, p: 25 },
            { id: "J5", d: 3, p: 15 },
          ],
          chosen: [],
        },
      },
      {
        explanation: "Place J1 in slot 2 (latest available <= deadline).",
        activeCodeLine: 4,
        data: {
          slots: [null, "J1", null],
          chosen: ["J1"],
          profit: 100,
        },
      },
      {
        explanation: "Place J3 in slot 1.",
        activeCodeLine: 4,
        data: {
          slots: ["J3", "J1", null],
          chosen: ["J1", "J3"],
          profit: 127,
        },
      },
      {
        explanation: "Place J5 in slot 3. Final sequence: J3, J1, J5.",
        activeCodeLine: 6,
        data: {
          slots: ["J3", "J1", "J5"],
          chosen: ["J1", "J3", "J5"],
          profit: 142,
        },
      },
    ],
  },
  "huffman-coding": {
    title: "Huffman Coding",
    accent: "bg-secondary",
    kind: "huffman",
    code: [
      "build min-heap of frequencies",
      "while heap size > 1:",
      "  x = extractMin(), y = extractMin()",
      "  z = node(freq=x+y)",
      "  z.left = x, z.right = y",
      "  insert z into heap",
      "remaining node is Huffman root",
    ],
    steps: [
      {
        explanation: "Initial frequencies: a:5, b:9, c:12, d:13, e:16, f:45.",
        activeCodeLine: 1,
        data: { forest: [5, 9, 12, 13, 16, 45] },
      },
      {
        explanation: "Merge 5 and 9 -> 14.",
        activeCodeLine: 4,
        data: { forest: [12, 13, 14, 16, 45], merge: [5, 9], combined: 14 },
      },
      {
        explanation: "Merge 12 and 13 -> 25.",
        activeCodeLine: 4,
        data: { forest: [14, 16, 25, 45], merge: [12, 13], combined: 25 },
      },
      {
        explanation: "Merge 14 and 16 -> 30.",
        activeCodeLine: 4,
        data: { forest: [25, 30, 45], merge: [14, 16], combined: 30 },
      },
      {
        explanation: "Continue merges -> final root frequency 100.",
        activeCodeLine: 7,
        data: { forest: [100], merge: [45, 55], combined: 100 },
      },
    ],
  },
  "knapsack-01": {
    title: "0/1 Knapsack (DP)",
    accent: "bg-accent-green",
    kind: "dp-table",
    code: [
      "dp[i][w] = max value with first i items and capacity w",
      "initialize dp[0][w] = 0",
      "for i from 1..n:",
      "  for w from 0..W:",
      "    if wt[i-1] <= w:",
      "      dp[i][w] = max(dp[i-1][w], val[i-1] + dp[i-1][w-wt[i-1]])",
      "    else dp[i][w] = dp[i-1][w]",
    ],
    steps: [
      {
        explanation: "Initialize first row/column with 0.",
        activeCodeLine: 2,
        data: {
          matrix: [
            [0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0],
          ],
          highlight: [0, 0],
        },
      },
      {
        explanation: "Process item 1 (w=1, v=1).",
        activeCodeLine: 5,
        data: {
          matrix: [
            [0, 0, 0, 0, 0, 0],
            [0, 1, 1, 1, 1, 1],
            [0, 0, 0, 0, 0, 0],
            [0, 0, 0, 0, 0, 0],
          ],
          highlight: [1, 5],
        },
      },
      {
        explanation: "Process item 2 (w=3, v=4).",
        activeCodeLine: 6,
        data: {
          matrix: [
            [0, 0, 0, 0, 0, 0],
            [0, 1, 1, 1, 1, 1],
            [0, 1, 1, 4, 5, 5],
            [0, 0, 0, 0, 0, 0],
          ],
          highlight: [2, 5],
        },
      },
      {
        explanation: "Process item 3 (w=4, v=5). Optimal at W=5 is 6.",
        activeCodeLine: 6,
        data: {
          matrix: [
            [0, 0, 0, 0, 0, 0],
            [0, 1, 1, 1, 1, 1],
            [0, 1, 1, 4, 5, 5],
            [0, 1, 1, 4, 5, 6],
          ],
          highlight: [3, 5],
        },
      },
    ],
  },
  "optimal-bst": {
    title: "Optimal Binary Search Tree (DP)",
    accent: "bg-accent-purple",
    kind: "dp-table",
    code: [
      "cost[i][j] = min cost BST using keys i..j",
      "initialize cost[i][i] = freq[i]",
      "for L from 2..n:",
      "  for i from 1..n-L+1:",
      "    j = i + L - 1",
      "    cost[i][j] = min over roots r in [i..j]",
      "      cost[i][r-1] + cost[r+1][j] + sum(freq[i..j])",
    ],
    steps: [
      {
        explanation: "Base case with single keys.",
        activeCodeLine: 2,
        data: {
          matrix: [
            [34, null, null],
            [null, 8, null],
            [null, null, 50],
          ],
          highlight: [0, 0],
        },
      },
      {
        explanation: "Compute ranges of length 2.",
        activeCodeLine: 6,
        data: {
          matrix: [
            [34, 50, null],
            [null, 8, 66],
            [null, null, 50],
          ],
          highlight: [1, 2],
        },
      },
      {
        explanation: "Compute full range length 3.",
        activeCodeLine: 7,
        data: {
          matrix: [
            [34, 50, 142],
            [null, 8, 66],
            [null, null, 50],
          ],
          highlight: [0, 2],
        },
      },
    ],
  },
  "tsp-dp": {
    title: "Travelling Salesperson (DP)",
    accent: "bg-accent-blue",
    kind: "tsp",
    code: [
      "dp[mask][i] = min cost to visit mask and end at i",
      "dp[1<<start][start] = 0",
      "for each mask:",
      "  for each end city i in mask:",
      "    for each next city j not in mask:",
      "      dp[mask|1<<j][j] = min(dp[mask][i] + dist[i][j])",
      "answer = min(dp[all][i] + dist[i][start])",
    ],
    steps: [
      {
        explanation: "Start at city A.",
        activeCodeLine: 2,
        data: {
          cities: ["A", "B", "C", "D"],
          path: [0],
          cost: 0,
        },
      },
      {
        explanation: "Choose best extension A -> B.",
        activeCodeLine: 6,
        data: {
          cities: ["A", "B", "C", "D"],
          path: [0, 1],
          cost: 10,
        },
      },
      {
        explanation: "Extend to C with minimum transition.",
        activeCodeLine: 6,
        data: {
          cities: ["A", "B", "C", "D"],
          path: [0, 1, 2],
          cost: 45,
        },
      },
      {
        explanation: "Visit D and return to A.",
        activeCodeLine: 7,
        data: {
          cities: ["A", "B", "C", "D"],
          path: [0, 1, 2, 3, 0],
          cost: 80,
        },
      },
    ],
  },
  "matrix-chain": {
    title: "Matrix Chain Multiplication (DP)",
    accent: "bg-accent-orange",
    kind: "dp-table",
    code: [
      "m[i][j] = minimum multiplications for Ai..Aj",
      "m[i][i] = 0",
      "for chain length L from 2..n:",
      "  for i from 1..n-L+1:",
      "    j = i + L - 1",
      "    m[i][j] = min over k in [i..j-1]",
      "      m[i][k] + m[k+1][j] + p[i-1]p[k]p[j]",
    ],
    steps: [
      {
        explanation: "Diagonal initialized to 0.",
        activeCodeLine: 2,
        data: {
          matrix: [
            [0, null, null, null],
            [null, 0, null, null],
            [null, null, 0, null],
            [null, null, null, 0],
          ],
          highlight: [0, 0],
        },
      },
      {
        explanation: "Compute chain length 2 entries.",
        activeCodeLine: 6,
        data: {
          matrix: [
            [0, 15750, null, null],
            [null, 0, 2625, null],
            [null, null, 0, 750],
            [null, null, null, 0],
          ],
          highlight: [1, 2],
        },
      },
      {
        explanation: "Compute larger chains; final m[1][4] = 9375.",
        activeCodeLine: 7,
        data: {
          matrix: [
            [0, 15750, 7875, 9375],
            [null, 0, 2625, 4375],
            [null, null, 0, 750],
            [null, null, null, 0],
          ],
          highlight: [0, 3],
        },
      },
    ],
  },
  lcs: {
    title: "Longest Common Subsequence (DP)",
    accent: "bg-accent-green",
    kind: "dp-table",
    code: [
      "dp[i][j] = LCS length of X[1..i], Y[1..j]",
      "initialize row 0 and col 0 with 0",
      "for i in 1..m:",
      "  for j in 1..n:",
      "    if X[i-1] == Y[j-1]: dp[i][j] = 1 + dp[i-1][j-1]",
      "    else dp[i][j] = max(dp[i-1][j], dp[i][j-1])",
    ],
    steps: [
      {
        explanation: "Initialize boundaries with 0.",
        activeCodeLine: 2,
        data: {
          matrix: [
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
            [0, 0, 0, 0],
          ],
          highlight: [0, 0],
        },
      },
      {
        explanation: "Character matches increase diagonal value.",
        activeCodeLine: 5,
        data: {
          matrix: [
            [0, 0, 0, 0],
            [0, 1, 1, 1],
            [0, 1, 1, 1],
            [0, 1, 2, 2],
          ],
          highlight: [3, 2],
        },
      },
      {
        explanation: "Final cell contains LCS length = 2.",
        activeCodeLine: 6,
        data: {
          matrix: [
            [0, 0, 0, 0],
            [0, 1, 1, 1],
            [0, 1, 1, 1],
            [0, 1, 2, 2],
          ],
          highlight: [3, 3],
        },
      },
    ],
  },
};

function codeLineClass(isActive: boolean): string {
  return isActive
    ? "bg-primary border-l-4 border-black font-bold"
    : "border-l-4 border-transparent hover:bg-surface-alt";
}

function renderFractional(step: VisualStep) {
  const items = (step.data.items as Array<{
    id: string;
    w: number;
    v: number;
    r: number;
    take: number;
  }>) ?? [];

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const percent = Math.round(item.take * 100);
        return (
          <div key={item.id} className="border-brutal-thin bg-white p-3">
            <div className="flex justify-between text-xs font-black uppercase mb-2">
              <span>{item.id}</span>
              <span>
                w:{item.w} v:{item.v} r:{item.r}
              </span>
            </div>
            <div className="h-5 border-brutal-thin bg-surface-alt overflow-hidden">
              <div
                className="h-full bg-accent-blue transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
            <div className="text-[11px] font-bold mt-1">Taken: {percent}%</div>
          </div>
        );
      })}
      <div className="text-xs font-black uppercase">
        Remaining Capacity: {String(step.data.remaining ?? step.data.capacity)}
      </div>
      {typeof step.data.totalValue === "number" && (
        <div className="text-sm font-black uppercase">Total Value: {String(step.data.totalValue)}</div>
      )}
    </div>
  );
}

function renderJobs(step: VisualStep) {
  const slots = (step.data.slots as Array<string | null>) ?? [];
  const profit = (step.data.profit as number | undefined) ?? 0;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2">
        {slots.map((slot, idx) => (
          <div key={idx} className="border-brutal bg-white p-3 text-center shadow-brutal-sm">
            <div className="text-[11px] font-black uppercase text-text-muted">Slot {idx + 1}</div>
            <div className="text-sm font-black mt-1">{slot ?? "-"}</div>
          </div>
        ))}
      </div>
      <div className="text-sm font-black uppercase">Profit: {profit}</div>
    </div>
  );
}

function renderHuffman(step: VisualStep) {
  const forest = (step.data.forest as number[]) ?? [];
  const merge = (step.data.merge as [number, number] | undefined) ?? null;
  const combined = step.data.combined as number | undefined;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {forest.map((f, idx) => (
          <div key={`${f}-${idx}`} className="px-3 py-2 border-brutal bg-white shadow-brutal-sm text-sm font-black">
            {f}
          </div>
        ))}
      </div>
      {merge && (
        <div className="border-brutal bg-primary p-3 font-black text-sm">
          Merge {merge[0]} + {merge[1]} = {combined}
        </div>
      )}
    </div>
  );
}

function renderDPTable(step: VisualStep) {
  const matrix = (step.data.matrix as Array<Array<number | null>>) ?? [];
  const highlight = (step.data.highlight as [number, number] | undefined) ?? [-1, -1];

  return (
    <div className="overflow-auto border-brutal bg-white shadow-brutal p-2">
      <div className="inline-block min-w-full">
        {matrix.map((row, r) => (
          <div key={r} className="flex">
            {row.map((cell, c) => {
              const isActive = highlight[0] === r && highlight[1] === c;
              return (
                <div
                  key={`${r}-${c}`}
                  className={`w-14 h-12 border-brutal-thin flex items-center justify-center text-xs font-black ${
                    isActive ? "bg-primary" : "bg-white"
                  }`}
                >
                  {cell === null ? "-" : String(cell)}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

function renderTSP(step: VisualStep) {
  const cities = (step.data.cities as string[]) ?? [];
  const path = (step.data.path as number[]) ?? [];
  const cost = (step.data.cost as number | undefined) ?? 0;

  return (
    <div className="space-y-4">
      <div className="border-brutal bg-white p-4 shadow-brutal">
        <div className="text-xs font-black uppercase mb-2">Current Tour</div>
        <div className="text-sm font-black wrap-break-word">
          {path.map((idx) => cities[idx]).join(" -> ")}
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {cities.map((city) => (
          <div key={city} className="border-brutal-thin bg-surface px-3 py-2 text-center font-black text-sm">
            {city}
          </div>
        ))}
      </div>
      <div className="text-sm font-black uppercase">Cost: {cost}</div>
    </div>
  );
}

function renderStep(config: AlgoConfig, step: VisualStep) {
  switch (config.kind) {
    case "fractional":
      return renderFractional(step);
    case "job":
      return renderJobs(step);
    case "huffman":
      return renderHuffman(step);
    case "dp-table":
      return renderDPTable(step);
    case "tsp":
      return renderTSP(step);
    default:
      return null;
  }
}

export function GreedyDPVisualizer({
  isOpen,
  onClose,
  algorithm,
}: GreedyDPVisualizerProps) {
  const isGreedy = ["fractional-knapsack", "job-sequencing", "huffman-coding"].includes(algorithm);
  const [isSettingUp, setIsSettingUp] = useState(false);
  const [dynamicConfig, setDynamicConfig] = useState<AlgoConfig | null>(null);

  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(900);
  const [isMobileCodeOpen, setIsMobileCodeOpen] = useState(false);
  const [isTTSActive, setIsTTSActive] = useState(false);
  const { speak, stop } = useTTS();

  useEffect(() => {
    if (isOpen) {
      setIsSettingUp(true);
      setDynamicConfig(null);
      setCurrentStepIdx(0);
      setIsPlaying(false);
      setIsMobileCodeOpen(false);
    }
  }, [algorithm, isOpen]);

  const config = dynamicConfig || CONFIGS[algorithm];

  const currentStep = config.steps[currentStepIdx] ?? config.steps[0];
  const progress = useMemo(
    () => ((currentStepIdx + 1) / config.steps.length) * 100,
    [currentStepIdx, config.steps.length]
  );

  useEffect(() => {
    if (!isOpen || !isPlaying || isSettingUp) return;

    if (isTTSActive) {
      speak(currentStep?.explanation || "", {
        onEnd: () => {
          if (isPlaying && isTTSActive) {
            setCurrentStepIdx((prev) => {
              if (prev >= config.steps.length - 1) {
                setIsPlaying(false);
                return prev;
              }
              return prev + 1;
            });
          }
        }
      });
      return () => {
        if (isTTSActive) stop();
      };
    } else {
      const id = window.setInterval(() => {
        setCurrentStepIdx((prev) => {
          if (prev >= config.steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
      return () => window.clearInterval(id);
    }
  }, [isOpen, isPlaying, speed, config.steps.length, isTTSActive, currentStep?.explanation, speak, stop, isSettingUp]);

  const handleClose = () => {
    setIsPlaying(false);
    setIsMobileCodeOpen(false);
    onClose();
  };

  if (!isOpen) return null;

  if (isSettingUp) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-x-0 bottom-0 top-24 z-70 flex items-start justify-center p-4 bg-black/50 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className="w-full max-w-2xl mt-10 lg:mt-20"
          >
            {isGreedy ? (
              <GreedySetupForms 
                algorithm={algorithm}
                defaultConfig={CONFIGS[algorithm]}
                onStart={(newConfig) => {
                  setDynamicConfig(newConfig);
                  setIsSettingUp(false);
                  setCurrentStepIdx(0);
                  setIsPlaying(false);
                }}
                onCancel={handleClose}
              />
            ) : (
              <DPSetupForms 
                algorithm={algorithm}
                defaultConfig={CONFIGS[algorithm]}
                onStart={(newConfig) => {
                  setDynamicConfig(newConfig);
                  setIsSettingUp(false);
                  setCurrentStepIdx(0);
                  setIsPlaying(false);
                }}
                onCancel={handleClose}
              />
            )}
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  const playbackControls = (
    <>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black uppercase tracking-wider">Speed:</span>
          {SPEEDS.map((option) => (
            <button
              key={option.value}
              disabled={isTTSActive}
              onClick={() => setSpeed(option.value)}
              className={`px-2 py-1 text-xs font-black border-brutal-thin transition-all disabled:opacity-50 ${
                speed === option.value
                  ? "bg-primary shadow-brutal-sm"
                  : "bg-white hover:bg-surface-alt"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <div className="flex-1" />

        <button
          onClick={() => setIsTTSActive(!isTTSActive)}
          className={`px-3 py-1 flex items-center gap-2 text-xs font-black border-brutal-thin transition-all ${
            isTTSActive ? "bg-accent-yellow shadow-brutal-sm" : "bg-white hover:bg-surface-alt"
          }`}
          title="Toggle Text to Speech"
        >
          {isTTSActive ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          TTS
        </button>
      </div>

      <div className="flex items-center justify-center gap-2">
        <button
          onClick={() => {
            setCurrentStepIdx(0);
            setIsPlaying(false);
          }}
          className="p-3 border-brutal bg-white hover:bg-surface-alt shadow-brutal-sm"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            setCurrentStepIdx((prev) => Math.max(0, prev - 1));
            setIsPlaying(false);
          }}
          className="p-3 border-brutal bg-white hover:bg-surface-alt shadow-brutal-sm"
          title="Previous"
        >
          <SkipBack className="w-4 h-4" />
        </button>
        <button
          onClick={() => setIsPlaying((prev) => !prev)}
          className="p-4 border-brutal bg-primary hover:bg-primary-hover shadow-brutal"
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </button>
        <button
          onClick={() => {
            setCurrentStepIdx((prev) => Math.min(config.steps.length - 1, prev + 1));
            setIsPlaying(false);
          }}
          className="p-3 border-brutal bg-white hover:bg-surface-alt shadow-brutal-sm"
          title="Next"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs font-mono font-black">
        <span>{currentStepIdx + 1}</span>
        <div className="flex-1 h-3 border-brutal-thin bg-white overflow-hidden">
          <div className="h-full bg-accent-green transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <span>{config.steps.length}</span>
      </div>
    </>
  );

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-x-0 bottom-0 top-24 z-70 flex items-start lg:items-center justify-center p-4 bg-black/50"
      >
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          exit={{ scale: 0.95, y: 20 }}
          className="relative w-full h-full max-w-7xl max-h-[90vh] bg-background border-brutal shadow-brutal-xl flex flex-col overflow-hidden"
        >
          <header className={`flex items-center justify-between px-6 py-3 border-b-brutal ${config.accent}`}>
            <h2 className="text-xl font-black uppercase tracking-wider">{config.title}</h2>
            <button
              onClick={handleClose}
              className="p-2 border-brutal bg-secondary text-white hover:bg-red-500 shadow-brutal-sm"
            >
              <X className="w-5 h-5" />
            </button>
          </header>

          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            <div className="flex-1 relative bg-background min-h-0 overflow-y-auto p-4 sm:p-6 pb-40 lg:pb-6">
              {!isMobileCodeOpen && renderStep(config, currentStep)}

              {!isMobileCodeOpen && (
                <div className="mt-4 border-brutal bg-white px-5 py-3 shadow-brutal-sm">
                  <p className="text-sm font-bold text-center">{currentStep.explanation}</p>
                </div>
              )}

              <div className="absolute bottom-0 left-0 right-0 p-3 border-t-brutal bg-white/95 backdrop-blur-sm lg:hidden">
                <button
                  onClick={() => setIsMobileCodeOpen((prev) => !prev)}
                  className="w-full mb-3 py-2 text-xs font-black uppercase tracking-wide border-brutal bg-surface shadow-brutal-sm flex items-center justify-center gap-2"
                >
                  {isMobileCodeOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
                  {isMobileCodeOpen ? "Show Visualization" : "Show Code"}
                </button>
                {!isMobileCodeOpen && playbackControls}
              </div>
            </div>

            <div
              className={`${
                isMobileCodeOpen ? "flex" : "hidden"
              } lg:flex w-full lg:w-105 flex-col border-t-brutal lg:border-t-0 lg:border-l-brutal bg-surface max-h-[68%] lg:max-h-none overflow-y-auto`}
            >
              <button
                onClick={() => setIsMobileCodeOpen(false)}
                className="lg:hidden mx-4 mt-4 py-2 text-xs font-black uppercase tracking-wide border-brutal bg-white shadow-brutal-sm flex items-center justify-center gap-2"
              >
                <ChevronDown className="w-4 h-4" />
                Back To Visualization
              </button>
              <div className="flex-1 overflow-y-auto p-4">
                <div className="w-full font-mono text-sm border-brutal bg-white shadow-brutal overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 border-b-brutal bg-primary">
                    <span className="text-xs font-black uppercase tracking-widest">{algorithm}.cpp</span>
                  </div>

                  <div className="p-2 overflow-x-auto">
                    {config.code.map((line, index) => {
                      const isActive = index + 1 === currentStep.activeCodeLine;
                      return (
                        <div key={index} className={`flex items-center px-2 py-0.5 ${codeLineClass(isActive)}`}>
                          <span className="w-7 text-right text-text-muted mr-4 select-none shrink-0 text-xs">
                            {index + 1}
                          </span>
                          <pre className={`whitespace-pre ${isActive ? "text-black" : "text-text-secondary"}`}>
                            {line}
                          </pre>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="hidden lg:block p-4 border-t-brutal bg-white">{playbackControls}</div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
