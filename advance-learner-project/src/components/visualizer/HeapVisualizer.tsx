"use client";

import { useEffect, useState, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Modal } from "@/components/ui/Modal";
import { Engine3D } from "@/components/visualizer/Engine3D";
import { CodePane } from "@/components/visualizer/CodePane";
import { useVisualizerStore } from "@/store/useVisualizerStore";
import { HeapSimulator, HeapType } from "@/lib/algorithms/heap";

const MIN_HEAP_CODE = [
  "void insert(int val) {",
  "  heap.push_back(val);",
  "  int i = heap.size() - 1;",
  "  while (i > 0 && heap[parent(i)] > heap[i]) {",
  "    swap(heap[i], heap[parent(i)]);",
  "    i = parent(i);",
  "  }",
  "}",
  "",
  "int extractMin() {",
  "  int minVal = heap[0];",
  "  heap[0] = heap.back();",
  "  heap.pop_back();",
  "  heapify(0);",
  "  return minVal;",
  "}",
  "",
  "void heapify(int i) {",
  "  int smallest = i;",
  "  int l = left(i), r = right(i);",
  "  if (l < size && heap[l] < heap[smallest]) smallest = l;",
  "  if (r < size && heap[r] < heap[smallest]) smallest = r;",
  "  if (smallest != i) {",
  "    swap(heap[i], heap[smallest]);",
  "    heapify(smallest);",
  "  }",
  "}"
];

const MAX_HEAP_CODE = [
  "void insert(int val) {",
  "  heap.push_back(val);",
  "  int i = heap.size() - 1;",
  "  while (i > 0 && heap[parent(i)] < heap[i]) {",
  "    swap(heap[i], heap[parent(i)]);",
  "    i = parent(i);",
  "  }",
  "}",
  "",
  "int extractMax() {",
  "  int maxVal = heap[0];",
  "  heap[0] = heap.back();",
  "  heap.pop_back();",
  "  heapify(0);",
  "  return maxVal;",
  "}",
  "",
  "void heapify(int i) {",
  "  int largest = i;",
  "  int l = left(i), r = right(i);",
  "  if (l < size && heap[l] > heap[largest]) largest = l;",
  "  if (r < size && heap[r] > heap[largest]) largest = r;",
  "  if (largest != i) {",
  "    swap(heap[i], heap[largest]);",
  "    heapify(largest);",
  "  }",
  "}"
];

const FIB_HEAP_CODE = [
  "void insert(int val) {",
  "  Node* node = new Node(val);",
  "  if (min == NULL) {",
  "    min = node;",
  "  } else {",
  "    addNodeToRootList(node);",
  "    if (node->val < min->val) min = node;",
  "  }",
  "}",
  "",
  "int extractMin() {",
  "  Node* z = min;",
  "  if (z != NULL) {",
  "    for (Node* child : z->children) {",
  "      addNodeToRootList(child);",
  "      child->parent = NULL;",
  "    }",
  "    removeNodeFromRootList(z);",
  "    if (z == z->right) min = NULL;",
  "    else {",
  "      min = z->right;",
  "      consolidate();",
  "    }",
  "  }",
  "  return z->val;",
  "}",
];

const PRESETS = [
  { label: "Basic", values: [10, 20, 5, 30, 2] },
  { label: "Reverse", values: [50, 40, 30, 20, 10] },
  { label: "Mixed", values: [15, 35, 10, 45, 5, 20, 50] },
];

interface HeapVisualizerProps {
  isOpen: boolean;
  onClose: () => void;
  type: HeapType;
}

export function HeapVisualizer({ isOpen, onClose, type }: HeapVisualizerProps) {
  const { setSteps, reset } = useVisualizerStore();
  const [inputValue, setInputValue] = useState("10, 20, 5, 30, 2");
  const [extractCount, setExtractCount] = useState(1);
  const [isVisualizing, setIsVisualizing] = useState(false);

  const getTypeTitle = () => {
    switch (type) {
      case "min": return "Min Heap";
      case "max": return "Max Heap";
      case "fibonacci": return "Fibonacci Heap";
    }
  };

  const getCode = () => {
    switch (type) {
      case "min": return MIN_HEAP_CODE;
      case "max": return MAX_HEAP_CODE;
      case "fibonacci": return FIB_HEAP_CODE;
    }
  };

  const runSimulation = useCallback(
    (values: number[], numExtracts: number) => {
      const sim = new HeapSimulator(type);
      sim.insertSequence(values);
      for (let i = 0; i < numExtracts; i++) {
        sim.extract();
      }
      setSteps(sim.getSteps());
      setIsVisualizing(true);
    },
    [setSteps, type]
  );

  const handleVisualize = () => {
    const values = inputValue
      .split(",")
      .map((v) => parseInt(v.trim()))
      .filter((v) => !isNaN(v));
    if (values.length > 0) runSimulation(values, extractCount);
  };

  const handlePreset = (values: number[]) => {
    setInputValue(values.join(", "));
    runSimulation(values, extractCount);
  };

  const handleClose = () => {
    setIsVisualizing(false);
    reset();
    onClose();
  };

  useEffect(() => {
    if (!isOpen) {
      reset();
    }
  }, [isOpen, reset]);

  if (isVisualizing && isOpen) {
    return (
      <Modal
        isOpen
        onClose={handleClose}
        title={getTypeTitle().toUpperCase()}
        VisualizerComponent={<Engine3D />}
        CodeComponent={<CodePane code={getCode()} />}
      />
    );
  }

  return (
    <AnimatePresence>
      {isOpen && (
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
            className="w-full max-w-lg border-brutal bg-background shadow-brutal-xl"
          >
            <div className={`px-6 py-4 border-b-brutal ${type === 'min' ? 'bg-primary' : type === 'max' ? 'bg-accent-orange' : 'bg-accent-green'}`}>
              <h2 className="text-2xl font-black uppercase tracking-wider">
                {getTypeTitle()}
              </h2>
              <p className="text-sm font-bold mt-1">
                Enter values to build the heap and optionally extract root.
              </p>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider mb-2">
                  Values to Insert (comma-separated)
                </label>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleVisualize()}
                  className="w-full border-brutal px-4 py-3 text-lg font-mono font-bold bg-white shadow-brutal-sm focus:outline-none focus:shadow-brutal transition-all"
                  placeholder="10, 20, 5, 30"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider mb-2">
                  Number of Extractions after Build
                </label>
                <input
                  type="number"
                  min={0}
                  max={10}
                  value={extractCount}
                  onChange={(e) => setExtractCount(parseInt(e.target.value) || 0)}
                  className="w-full border-brutal px-4 py-3 text-lg font-mono font-bold bg-white shadow-brutal-sm focus:outline-none focus:shadow-brutal transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider mb-2">
                  Quick Presets
                </label>
                <div className="flex flex-wrap gap-2">
                  {PRESETS.map((p) => (
                    <button
                      key={p.label}
                      onClick={() => handlePreset(p.values)}
                      className="px-3 py-2 text-xs font-black uppercase border-brutal bg-white hover:bg-primary shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleVisualize}
                  className="flex-1 py-3 text-base font-black uppercase border-brutal bg-accent-green text-black shadow-brutal hover:shadow-brutal-lg active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
                >
                  ▶ VISUALIZE
                </button>
                <button
                  onClick={handleClose}
                  className="px-6 py-3 text-base font-black uppercase border-brutal bg-secondary text-white shadow-brutal active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
                >
                  CANCEL
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
