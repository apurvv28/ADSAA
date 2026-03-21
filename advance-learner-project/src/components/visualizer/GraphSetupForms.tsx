import React, { useState } from "react";
import { X, Play } from "lucide-react";
import { GraphAlgorithm, GraphDataset, GraphNodeData, GraphEdgeData } from "./graphHelpers";

interface SetupProps {
  algorithm: GraphAlgorithm;
  onStart: (data: GraphDataset) => void;
  onCancel: () => void;
}

const DEFAULT_EDGES: Record<GraphAlgorithm, string> = {
  "dijkstra": "A B 4\nA C 2\nB C 5\nB D 10\nC D 3\nD E 11",
  "bellman-ford": "A B 4\nA C 4\nB E 2\nC D 3\nD B 1\nD E 2", // Or with negative edges: C D 3\nD B -2
  "floyd-warshall": "A B 3\nA C 8\nA E -4\nB D 1\nB E 7\nC B 4\nC D 2\nD A 2\nD C -5\nE D 6",
  "astar": "A B 2\nA C 4\nB C 1\nB D 7\nC E 3\nD F 1\nE D 2\nE F 5",
  "prim": "A B 2\nA D 6\nB C 3\nB D 8\nB E 5\nC E 7\nD E 9",
  "kruskal": "A B 4\nA C 4\nB C 2\nB D 3\nB E 2\nB F 4\nC D 3\nC F 2\nD E 3\nE F 3",
  "bfs": "A B 1\nA C 1\nB D 1\nB E 1\nC F 1",
  "dfs": "A B 1\nA C 1\nB D 1\nC E 1\nC F 1",
};

export function GraphSetupForms({ algorithm, onStart, onCancel }: SetupProps) {
  const [edgesInput, setEdgesInput] = useState(DEFAULT_EDGES[algorithm]);
  const [startNode, setStartNode] = useState("A");
  const [targetNode, setTargetNode] = useState(
    (algorithm === "astar" || algorithm === "dijkstra" || algorithm === "bellman-ford") ? "D" : ""
  );
  const [heuristicsInput, setHeuristicsInput] = useState(
    algorithm === "astar" ? "A 10\nB 8\nC 5\nD 2\nE 3\nF 0" : ""
  );
  
  // Prim and Kruskal are strictly undirected
  const forceUndirected = algorithm === "prim" || algorithm === "kruskal";
  // BFS/DFS usually run with weight 1, but we parse it normally since weights might exist (and are ignored)
  
  const [directed, setDirected] = useState(forceUndirected ? false : true);
  const [error, setError] = useState("");

  const handleStart = () => {
    try {
      setError("");
      
      const edges: GraphEdgeData[] = [];
      const nodeSet = new Set<string>();
      
      const lines = edgesInput.split("\n").map(l => l.trim()).filter(Boolean);
      for (const line of lines) {
        const parts = line.split(/\s+/);
        if (parts.length < 2) continue;
        const u = parts[0];
        const v = parts[1];
        const w = parts.length >= 3 ? parseFloat(parts[2]) : 1; // Default weight 1
        
        edges.push({ u, v, w });
        nodeSet.add(u);
        nodeSet.add(v);
      }
      
      if (edges.length === 0) {
        throw new Error("Please provide at least one valid edge.");
      }
      
      const hMap: Record<string, number> = {};
      if (algorithm === "astar") {
        const hLines = heuristicsInput.split("\n").map(l => l.trim()).filter(Boolean);
        for (const line of hLines) {
          const parts = line.split(/\s+/);
          if (parts.length >= 2) {
            hMap[parts[0]] = parseFloat(parts[1]);
          }
        }
      }

      // Generate Layout (Circle)
      const nodesArr = Array.from(nodeSet).sort();
      const n = nodesArr.length;
      if (n > 20) throw new Error("Graph too large. Please keep nodes <= 20 for visual clarity.");
      
      if (!nodesArr.includes(startNode) && algorithm !== "floyd-warshall" && algorithm !== "kruskal") {
          // Floyd warshall and kruskal don't strictly need a valid startNode from the input (kruskal just processes all edges, FW processes all pairs)
          throw new Error(`Start node '${startNode}' does not exist in edge definitions.`);
      }

      const nodes: GraphNodeData[] = nodesArr.map((id, i) => {
        const angle = (2 * Math.PI * i) / n;
        const radius = n > 8 ? 8 : 6;
        return {
          id,
          x: Math.cos(angle) * radius,
          y: Math.sin(angle) * radius,
          z: 0,
          hVal: hMap[id] ?? 0
        };
      });

      const dataset: GraphDataset = {
        nodes,
        edges,
        directed: forceUndirected ? false : directed,
        startNode: startNode.trim() || nodesArr[0],
        targetNode: targetNode.trim() || undefined
      };

      onStart(dataset);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto p-4 sm:p-6 bg-white border-brutal shadow-brutal overflow-y-auto max-h-[90vh]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black uppercase">Setup {algorithm.replace("-", " ")}</h2>
        <button onClick={onCancel} className="p-2 border-brutal bg-secondary text-white hover:bg-red-500">
          <X className="w-5 h-5"/>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-100 border-brutal-thin border-red-500 text-red-700 font-bold">
          {error}
        </div>
      )}

      <div className="space-y-6">
        <div>
          <label className="block text-sm font-black uppercase mb-2">
            Edges (u v weight)
          </label>
          <p className="text-xs text-text-muted mb-2">
            One edge per line. Format: <code className="bg-surface px-1">Source Destination Weight</code>. 
            Weight is optional (defaults to 1).
          </p>
          <textarea
            rows={6}
            value={edgesInput}
            onChange={(e) => setEdgesInput(e.target.value)}
            className="w-full p-3 border-brutal focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm whitespace-pre"
            placeholder="A B 5&#10;B C 10"
          />
        </div>

        {algorithm === "astar" && (
          <div>
            <label className="block text-sm font-black uppercase mb-2">
              Heuristics (node h-value)
            </label>
            <p className="text-xs text-text-muted mb-2">
              Estimated cost to reach target. <code className="bg-surface px-1">Node Value</code>
            </p>
            <textarea
              rows={4}
              value={heuristicsInput}
              onChange={(e) => setHeuristicsInput(e.target.value)}
              className="w-full p-3 border-brutal focus:outline-none focus:ring-2 focus:ring-primary font-mono text-sm whitespace-pre"
              placeholder="A 10&#10;B 5"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          {algorithm !== "kruskal" && algorithm !== "floyd-warshall" && (
            <div>
              <label className="block text-sm font-black uppercase mb-2">Start Node</label>
              <input
                type="text"
                value={startNode}
                onChange={(e) => setStartNode(e.target.value)}
                className="w-full p-3 border-brutal focus:outline-none focus:ring-2 focus:ring-primary font-mono uppercase"
              />
            </div>
          )}

          {(algorithm === "astar" || algorithm === "dijkstra" || algorithm === "bellman-ford") && (
            <div>
              <label className="block text-sm font-black uppercase mb-2">Target Node <span className="text-text-muted font-normal normal-case">(highlight shortest path)</span></label>
              <input
                type="text"
                value={targetNode}
                onChange={(e) => setTargetNode(e.target.value.toUpperCase())}
                className="w-full p-3 border-brutal focus:outline-none focus:ring-2 focus:ring-primary font-mono uppercase"
              />
            </div>
          )}
        </div>

        <div>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={forceUndirected ? false : directed}
              onChange={(e) => setDirected(e.target.checked)}
              disabled={forceUndirected}
              className="w-5 h-5 border-brutal focus:ring-primary accent-primary"
            />
            <span className="text-sm font-black uppercase">
              Directed Graph {forceUndirected && "(Disabled for MST algorithms)"}
            </span>
          </label>
        </div>

        <button 
          onClick={handleStart} 
          className="w-full mt-4 py-4 bg-primary border-brutal font-black uppercase text-lg hover:-translate-y-1 hover:shadow-brutal transition-transform flex justify-center items-center gap-2"
        >
          <Play className="w-5 h-5 fill-current"/> Generate Visualization
        </button>
      </div>
    </div>
  );
}
