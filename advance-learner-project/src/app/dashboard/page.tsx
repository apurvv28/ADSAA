"use client";

import { useState } from "react";
import {
  Search,
  Trees,
  Network,
  Waypoints,
  Target,
  Route,
  Database,
  Layers,
  ArrowUpDown,
  Merge,
  Package,
  CalendarClock,
  Binary,
  Briefcase,
  GitBranch,
  ListOrdered,
  AlignEndHorizontal,
  Hash,
} from "lucide-react";
import { Card } from "@/components/ui/Card";
import { AVLVisualizer } from "@/components/visualizer/AVLVisualizer";
import { RBTVisualizer } from "@/components/visualizer/RBTVisualizer";
import { BTreeVisualizer } from "@/components/visualizer/BTreeVisualizer";
import { BPlusTreeVisualizer } from "@/components/visualizer/BPlusTreeVisualizer";
import { SortVisualizer } from "@/components/visualizer/SortVisualizer";
import { GreedyDPVisualizer } from "@/components/visualizer/GreedyDPVisualizer";
import { GraphVisualizer } from "@/components/visualizer/GraphVisualizer";
import { HeapVisualizer } from "@/components/visualizer/HeapVisualizer";
import { HashingVisualizer } from "@/components/visualizer/HashingVisualizer";

type AlgorithmCategory = "tree" | "graph" | "algorithm" | "greedy" | "dp" | "heap" | "hashing";

interface AlgorithmCard {
  id: string;
  title: string;
  category: AlgorithmCategory;
  description: string;
  icon: React.ReactNode;
  accentColor: string;
}

const algorithms: AlgorithmCard[] = [
  {
    id: "avl",
    title: "AVL Tree",
    category: "tree",
    description:
      "Self-balancing BST where heights of child subtrees differ by at most one. Watch rotations happen in real-time.",
    icon: <Trees className="w-5 h-5" />,
    accentColor: "#FFE500",
  },
  {
    id: "rbt",
    title: "Red Black Tree",
    category: "tree",
    description:
      "Self-balancing BST with color-based rebalancing. Insert & delete with rotations and recoloring.",
    icon: <Network className="w-5 h-5" />,
    accentColor: "#FF6B6B",
  },
  {
    id: "btree",
    title: "B-Tree",
    category: "tree",
    description:
      "Self-balancing multi-way search tree, ideal for disk-based storage. Splits and merges on insert & delete.",
    icon: <Database className="w-5 h-5" />,
    accentColor: "#FF9F1C",
  },
  {
    id: "bplustree",
    title: "B+ Tree",
    category: "tree",
    description:
      "B-Tree variant with all values in leaves linked together. Efficient range queries with leaf chain.",
    icon: <Layers className="w-5 h-5" />,
    accentColor: "#9B5DE5",
  },
  {
    id: "dijkstra",
    title: "Dijkstra's Algorithm",
    category: "graph",
    description:
      "Finds shortest paths between nodes in a weighted graph with non-negative edge costs.",
    icon: <Route className="w-5 h-5" />,
    accentColor: "#4D9FFF",
  },
  {
    id: "astar",
    title: "A* Search",
    category: "graph",
    description:
      "Graph traversal and path search using heuristics for optimal pathfinding.",
    icon: <Target className="w-5 h-5" />,
    accentColor: "#00CC66",
  },
  {
    id: "kruskal",
    title: "Kruskal's Algorithm",
    category: "graph",
    description:
      "Minimum spanning tree algorithm finding least-weight edges connecting all vertices.",
    icon: <Waypoints className="w-5 h-5" />,
    accentColor: "#FF9F1C",
  },
  {
    id: "bellman-ford",
    title: "Bellman Ford Algorithm",
    category: "graph",
    description: "Computes shortest paths from a single source vertex to all other vertices, handling negative weights.",
    icon: <Route className="w-5 h-5" />,
    accentColor: "#9B5DE5",
  },
  {
    id: "floyd-warshall",
    title: "Floyd Warshall Algorithm",
    category: "graph",
    description: "Finds shortest paths between all pairs of vertices in a weighted graph.",
    icon: <Network className="w-5 h-5" />,
    accentColor: "#FF6B6B",
  },
  {
    id: "prim",
    title: "Prim's Algorithm",
    category: "graph",
    description: "Finds a minimum spanning tree for a weighted undirected graph.",
    icon: <Waypoints className="w-5 h-5" />,
    accentColor: "#00CC66",
  },
  {
    id: "bfs",
    title: "Breadth-First Search",
    category: "graph",
    description: "Explores nodes level by level using a Queue.",
    icon: <Database className="w-5 h-5" />,
    accentColor: "#4D9FFF",
  },
  {
    id: "dfs",
    title: "Depth-First Search",
    category: "graph",
    description: "Explores as far as possible along each branch before backtracking using a Stack.",
    icon: <Layers className="w-5 h-5" />,
    accentColor: "#FFE500",
  },
  {
    id: "quicksort",
    title: "Quick Sort",
    category: "algorithm",
    description:
      "Interactive partition-based sorting visualization with pivot tracking and swaps.",
    icon: <ArrowUpDown className="w-5 h-5" />,
    accentColor: "#FF9F1C",
  },
  {
    id: "mergesort",
    title: "Merge Sort",
    category: "algorithm",
    description:
      "Interactive split-and-merge visualization with recursion and merge steps.",
    icon: <Merge className="w-5 h-5" />,
    accentColor: "#4D9FFF",
  },
  {
    id: "fractional-knapsack",
    title: "Fractional Knapsack",
    category: "greedy",
    description:
      "Greedy selection by value/weight ratio with full and partial item picks.",
    icon: <Package className="w-5 h-5" />,
    accentColor: "#FF9F1C",
  },
  {
    id: "job-sequencing",
    title: "Job Sequencing With Deadlines",
    category: "greedy",
    description:
      "Schedule jobs into latest valid slots to maximize total profit.",
    icon: <CalendarClock className="w-5 h-5" />,
    accentColor: "#FFE500",
  },
  {
    id: "huffman-coding",
    title: "Huffman Coding",
    category: "greedy",
    description:
      "Build optimal prefix code by repeatedly merging the lowest frequencies.",
    icon: <Binary className="w-5 h-5" />,
    accentColor: "#FF6B6B",
  },
  {
    id: "knapsack-01",
    title: "0/1 Knapsack",
    category: "dp",
    description:
      "Dynamic programming table visualization for include/exclude decisions.",
    icon: <Briefcase className="w-5 h-5" />,
    accentColor: "#00CC66",
  },
  {
    id: "optimal-bst",
    title: "Optimal Binary Search Tree",
    category: "dp",
    description:
      "DP cost matrix minimizing expected search cost of a binary search tree.",
    icon: <Network className="w-5 h-5" />,
    accentColor: "#9B5DE5",
  },
  {
    id: "tsp-dp",
    title: "Travelling Salesperson Problem",
    category: "dp",
    description:
      "State-compressed DP path progression for visiting all cities and returning.",
    icon: <Route className="w-5 h-5" />,
    accentColor: "#4D9FFF",
  },
  {
    id: "matrix-chain",
    title: "Matrix Chain Multiplication",
    category: "dp",
    description:
      "DP table showing optimal parenthesization and multiplication cost.",
    icon: <GitBranch className="w-5 h-5" />,
    accentColor: "#FF9F1C",
  },
  {
    id: "lcs",
    title: "Longest Common Subsequence",
    category: "dp",
    description:
      "DP grid construction for longest subsequence shared by two strings.",
    icon: <ListOrdered className="w-5 h-5" />,
    accentColor: "#00CC66",
  },
  {
    id: "minheap",
    title: "Min Heap",
    category: "heap",
    description: "Binary tree where parent is always smaller than children. Visualizes inserts and extract-min.",
    icon: <AlignEndHorizontal className="w-5 h-5" />,
    accentColor: "#FFE500",
  },
  {
    id: "maxheap",
    title: "Max Heap",
    category: "heap",
    description: "Binary tree where parent is always larger than children. Visualizes inserts and extract-max.",
    icon: <AlignEndHorizontal className="w-5 h-5" />,
    accentColor: "#FF6B6B",
  },
  {
    id: "fibheap",
    title: "Fibonacci Heap",
    category: "heap",
    description: "Forest of min-heap ordered trees. Visualizes lazy inserts, and consolidate on extract-min.",
    icon: <AlignEndHorizontal className="w-5 h-5" />,
    accentColor: "#9B5DE5",
  },
  {
    id: "chaining",
    title: "Chaining",
    category: "hashing",
    description: "Resolves collisions using linked lists at each slot.",
    icon: <Hash className="w-5 h-5" />,
    accentColor: "#4D9FFF",
  },
  {
    id: "linear_probing",
    title: "Linear Probing",
    category: "hashing",
    description: "Resolves collisions by sequentially checking the next slots.",
    icon: <Hash className="w-5 h-5" />,
    accentColor: "#FF9F1C",
  },
  {
    id: "quadratic_probing",
    title: "Quadratic Probing",
    category: "hashing",
    description: "Resolves collisions by checking slots at quadratic intervals.",
    icon: <Hash className="w-5 h-5" />,
    accentColor: "#00CC66",
  },
  {
    id: "double_hashing",
    title: "Double Hashing",
    category: "hashing",
    description: "Resolves collisions using a secondary hash function for step size.",
    icon: <Hash className="w-5 h-5" />,
    accentColor: "#9B5DE5",
  },
];

export default function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const filtered = algorithms.filter((a) =>
    a.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Search */}
        <div className="flex justify-center mb-12">
          <div className="relative w-full max-w-2xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted w-5 h-5 pointer-events-none" />
            <input
              type="text"
              placeholder="SEARCH ALGORITHMS..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border-brutal bg-white py-4 pl-12 pr-6 text-text-primary font-bold placeholder:text-text-muted placeholder:font-black placeholder:uppercase placeholder:tracking-wider shadow-brutal focus:outline-none focus:shadow-brutal-lg transition-all"
            />
          </div>
        </div>

        {/* Trees */}
        <section className="mb-12">
          <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="w-4 h-8 bg-primary border-brutal inline-block" />
            Trees
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered
              .filter((a) => a.category === "tree")
              .map((algo) => (
                <Card
                  key={algo.id}
                  title={algo.title}
                  description={algo.description}
                  icon={algo.icon}
                  accentColor={algo.accentColor}
                  onClick={() => setActiveModal(algo.id)}
                />
              ))}
          </div>
        </section>

        {/* Graphs */}
        <section className="mb-12">
          <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="w-4 h-8 bg-accent-blue border-brutal inline-block" />
            Graph Algorithms
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered
              .filter((a) => a.category === "graph")
              .map((algo) => (
                <Card
                  key={algo.id}
                  title={algo.title}
                  description={algo.description}
                  icon={algo.icon}
                  accentColor={algo.accentColor}
                  onClick={() => setActiveModal(algo.id)}
                />
              ))}
          </div>
        </section>

        {/* Heaps */}
        <section className="mb-12">
          <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="w-4 h-8 bg-accent-orange border-brutal inline-block" />
            Heaps
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered
              .filter((a) => a.category === "heap")
              .map((algo) => (
                <Card
                  key={algo.id}
                  title={algo.title}
                  description={algo.description}
                  icon={algo.icon}
                  accentColor={algo.accentColor}
                  onClick={() => setActiveModal(algo.id)}
                />
              ))}
          </div>
        </section>

        {/* Hashing */}
        <section className="mb-12">
          <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="w-4 h-8 bg-primary border-brutal inline-block" />
            Hashing
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered
              .filter((a) => a.category === "hashing")
              .map((algo) => (
                <Card
                  key={algo.id}
                  title={algo.title}
                  description={algo.description}
                  icon={algo.icon}
                  accentColor={algo.accentColor}
                  onClick={() => setActiveModal(algo.id)}
                />
              ))}
          </div>
        </section>

        {/* Algorithms */}
        <section className="mb-12">
          <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="w-4 h-8 bg-accent-orange border-brutal inline-block" />
            Algorithms
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered
              .filter((a) => a.category === "algorithm")
              .map((algo) => (
                <Card
                  key={algo.id}
                  title={algo.title}
                  description={algo.description}
                  icon={algo.icon}
                  accentColor={algo.accentColor}
                  onClick={() => setActiveModal(algo.id)}
                />
              ))}
          </div>
        </section>

        {/* Greedy */}
        <section className="mb-12">
          <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="w-4 h-8 bg-secondary border-brutal inline-block" />
            Greedy Algorithms
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered
              .filter((a) => a.category === "greedy")
              .map((algo) => (
                <Card
                  key={algo.id}
                  title={algo.title}
                  description={algo.description}
                  icon={algo.icon}
                  accentColor={algo.accentColor}
                  onClick={() => setActiveModal(algo.id)}
                />
              ))}
          </div>
        </section>

        {/* Dynamic Programming */}
        <section className="mb-12">
          <h2 className="text-2xl font-black uppercase mb-6 flex items-center gap-3">
            <span className="w-4 h-8 bg-accent-green border-brutal inline-block" />
            Dynamic Programming
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {filtered
              .filter((a) => a.category === "dp")
              .map((algo) => (
                <Card
                  key={algo.id}
                  title={algo.title}
                  description={algo.description}
                  icon={algo.icon}
                  accentColor={algo.accentColor}
                  onClick={() => setActiveModal(algo.id)}
                />
              ))}
          </div>
        </section>
      </div>

      {/* Modals */}
      <AVLVisualizer
        isOpen={activeModal === "avl"}
        onClose={() => setActiveModal(null)}
      />
      <RBTVisualizer
        isOpen={activeModal === "rbt"}
        onClose={() => setActiveModal(null)}
      />
      <BTreeVisualizer
        isOpen={activeModal === "btree"}
        onClose={() => setActiveModal(null)}
      />
      <BPlusTreeVisualizer
        isOpen={activeModal === "bplustree"}
        onClose={() => setActiveModal(null)}
      />
      <SortVisualizer
        isOpen={activeModal === "quicksort"}
        onClose={() => setActiveModal(null)}
        algorithm="quick"
      />
      <SortVisualizer
        isOpen={activeModal === "mergesort"}
        onClose={() => setActiveModal(null)}
        algorithm="merge"
      />
      {activeModal === "fractional-knapsack" && (
        <GreedyDPVisualizer
          isOpen
          onClose={() => setActiveModal(null)}
          algorithm="fractional-knapsack"
        />
      )}
      {activeModal === "job-sequencing" && (
        <GreedyDPVisualizer
          isOpen
          onClose={() => setActiveModal(null)}
          algorithm="job-sequencing"
        />
      )}
      {activeModal === "huffman-coding" && (
        <GreedyDPVisualizer
          isOpen
          onClose={() => setActiveModal(null)}
          algorithm="huffman-coding"
        />
      )}
      {activeModal === "knapsack-01" && (
        <GreedyDPVisualizer
          isOpen
          onClose={() => setActiveModal(null)}
          algorithm="knapsack-01"
        />
      )}
      {activeModal === "optimal-bst" && (
        <GreedyDPVisualizer
          isOpen
          onClose={() => setActiveModal(null)}
          algorithm="optimal-bst"
        />
      )}
      {activeModal === "tsp-dp" && (
        <GreedyDPVisualizer
          isOpen
          onClose={() => setActiveModal(null)}
          algorithm="tsp-dp"
        />
      )}
      {activeModal === "matrix-chain" && (
        <GreedyDPVisualizer
          isOpen
          onClose={() => setActiveModal(null)}
          algorithm="matrix-chain"
        />
      )}
      {activeModal === "lcs" && (
        <GreedyDPVisualizer
          isOpen
          onClose={() => setActiveModal(null)}
          algorithm="lcs"
        />
      )}
      {["dijkstra", "bellman-ford", "floyd-warshall", "astar", "prim", "kruskal", "bfs", "dfs"].includes(activeModal || "") && (
        <GraphVisualizer
          isOpen={true}
          onClose={() => setActiveModal(null)}
          algorithm={activeModal as any}
        />
      )}

      {/* Heap Modals */}
      <HeapVisualizer
        isOpen={activeModal === "minheap"}
        onClose={() => setActiveModal(null)}
        type="min"
      />
      <HeapVisualizer
        isOpen={activeModal === "maxheap"}
        onClose={() => setActiveModal(null)}
        type="max"
      />
      <HeapVisualizer
        isOpen={activeModal === "fibheap"}
        onClose={() => setActiveModal(null)}
        type="fibonacci"
      />
      
      {/* Hashing Modals */}
      <HashingVisualizer
        isOpen={activeModal === "chaining"}
        onClose={() => setActiveModal(null)}
        technique="chaining"
      />
      <HashingVisualizer
        isOpen={activeModal === "linear_probing"}
        onClose={() => setActiveModal(null)}
        technique="linear"
      />
      <HashingVisualizer
        isOpen={activeModal === "quadratic_probing"}
        onClose={() => setActiveModal(null)}
        technique="quadratic"
      />
      <HashingVisualizer
        isOpen={activeModal === "double_hashing"}
        onClose={() => setActiveModal(null)}
        technique="double"
      />
    </>
  );
}
