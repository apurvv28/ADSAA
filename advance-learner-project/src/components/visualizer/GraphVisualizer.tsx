"use client";
import React, { useState, useEffect, useMemo } from "react";
import { GraphSetupForms } from "./GraphSetupForms";
import { GraphNode3D, GraphEdge3D } from "./GraphComponents3D";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Suspense } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  GraphAlgorithm,
  GraphDataset,
  GraphVisualStep,
  DIJKSTRA_CODE, generateDijkstraSteps,
  BELLMAN_FORD_CODE, generateBellmanFordSteps,
  FLOYD_WARSHALL_CODE, generateFloydWarshallSteps,
  PRIM_CODE, generatePrimSteps,
  KRUSKAL_CODE, generateKruskalSteps,
  ASTAR_CODE, generateAStarSteps,
  BFS_CODE, generateBFSSteps,
  DFS_CODE, generateDFSSteps
} from "./graphHelpers";
import { useTTS } from "@/hooks/useTTS";
import { Modal } from "@/components/ui/Modal";
import { useVisualizerStore } from "@/store/useVisualizerStore";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  algorithm: GraphAlgorithm;
}

const ALGO_CODE_MAP: Record<GraphAlgorithm, string[]> = {
  "dijkstra": DIJKSTRA_CODE,
  "bellman-ford": BELLMAN_FORD_CODE,
  "floyd-warshall": FLOYD_WARSHALL_CODE,
  "astar": ASTAR_CODE,
  "prim": PRIM_CODE,
  "kruskal": KRUSKAL_CODE,
  "bfs": BFS_CODE,
  "dfs": DFS_CODE,
};

export function GraphVisualizer({ isOpen, onClose, algorithm }: Props) {
  const [data, setData] = useState<GraphDataset | null>(null);
  const { 
    steps, 
    currentStepIndex, 
    isPlaying, 
    playbackSpeed, 
    isTTSActive,
    setSteps,
    setPlaying,
    reset: resetStore,
    setStepIndex
  } = useVisualizerStore();
  
  const { speak, stop } = useTTS();

  useEffect(() => {
    const currentStep = steps[currentStepIndex];
    if (!currentStep) return;

    if (isTTSActive) {
      const explanation = currentStep.explanation || "Step explanation unavailable";
      speak(explanation, {
        onEnd: () => {
          if (isPlaying && isTTSActive) {
            if (currentStepIndex < steps.length - 1) {
              setStepIndex(currentStepIndex + 1, true);
            } else {
              setPlaying(false);
            }
          }
        }
      });
      return () => stop();
    } else {
      const delay = 1500 / (1000 / playbackSpeed);
      const timer = setTimeout(() => {
        if (currentStepIndex < steps.length - 1) {
          setStepIndex(currentStepIndex + 1, true);
        } else {
          setPlaying(false);
        }
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [isOpen, isPlaying, currentStepIndex, steps, isTTSActive, speak, stop, playbackSpeed, setStepIndex, setPlaying]);

  const handleStart = (dataset: GraphDataset) => {
    setData(dataset);
    let generatedSteps: GraphVisualStep[] = [];
    switch (algorithm) {
      case "dijkstra": generatedSteps = generateDijkstraSteps(dataset); break;
      case "bellman-ford": generatedSteps = generateBellmanFordSteps(dataset); break;
      case "floyd-warshall": generatedSteps = generateFloydWarshallSteps(dataset); break;
      case "astar": generatedSteps = generateAStarSteps(dataset); break;
      case "prim": generatedSteps = generatePrimSteps(dataset); break;
      case "kruskal": generatedSteps = generateKruskalSteps(dataset); break;
      case "bfs": generatedSteps = generateBFSSteps(dataset); break;
      case "dfs": generatedSteps = generateDFSSteps(dataset); break;
    }
    
    // Adapt GraphVisualStep to VisualizerStep for the store
    const storeSteps = generatedSteps.map(s => ({
      nodes: [], // 3D nodes handled separately via data + step.data.highlightNodes
      edges: [], // 3D edges handled separately via data + step.data.highlightEdges
      explanation: s.explanation,
      activeCodeLine: s.activeCodeLine,
      data: s.data
    }));
    
    setSteps(storeSteps as any);
    setPlaying(true);
  };

  const handleClose = () => {
    setData(null);
    resetStore();
    onClose();
  };

  if (!isOpen) return null;

  const currentStep = steps[currentStepIndex] as any;
  const code = ALGO_CODE_MAP[algorithm];

  if (!data) {
    return (
      <AnimatePresence>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-70 flex items-start justify-center p-2 sm:p-4 bg-black/60 overflow-y-auto"
        >
          <motion.div
            initial={{ scale: 0.95, y: 20 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 20 }}
            className="w-full max-w-2xl mt-4 sm:mt-10"
          >
            <GraphSetupForms algorithm={algorithm} onStart={handleStart} onCancel={onClose} />
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

  const VisualizerComponent = (
    <div className="w-full h-full relative" style={{ minHeight: "60vh" }}>
      <Canvas
        camera={{ position: [0, 0, 18], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        style={{ background: "#FFFEF0", width: "100%", height: "100%" }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={1.2} />
          <directionalLight position={[5, 10, 5]} intensity={0.8} />
          <group position={[0, -8, -1]}>
            <gridHelper args={[40, 20, "#000000", "#E0E0D0"]} rotation={[Math.PI / 2, 0, 0]} />
          </group>

          {data.edges.map((e, i) => {
            const uNode = data.nodes.find(n => n.id === e.u);
            const vNode = data.nodes.find(n => n.id === e.v);
            if (!uNode || !vNode) return null;
            const eId1 = `${e.u}-${e.v}`;
            const eId2 = `${e.v}-${e.u}`;
            let isHighlighted = false, isMST = false;
            if (currentStep) {
              isHighlighted = currentStep.data.highlightEdges.includes(eId1) || currentStep.data.highlightEdges.includes(eId2);
              isMST = currentStep.data.mstEdges?.includes(eId1) || currentStep.data.mstEdges?.includes(eId2) || false;
            }
            let edgeColor = "#333";
            if (isHighlighted) edgeColor = "#FFE500";
            else if (isMST) edgeColor = "#00CC66";
            else if (currentStep?.data.visitedNodes?.includes(e.u) && currentStep?.data.visitedNodes?.includes(e.v)) edgeColor = "#aaa";
            return (
              <GraphEdge3D
                key={`${e.u}-${e.v}-${i}`}
                start={[uNode.x, uNode.y, uNode.z]}
                end={[vNode.x, vNode.y, vNode.z]}
                label={e.w !== 1 ? e.w.toString() : ""}
                directed={data.directed}
                color={edgeColor}
              />
            );
          })}

          {data.nodes.map(n => {
            let isHighlighted = false, isVisited = false, distanceLabel = "";
            if (currentStep) {
              isHighlighted = currentStep.data.highlightNodes.includes(n.id);
              isVisited = currentStep.data.visitedNodes?.includes(n.id) || false;
              const dist = currentStep.data.distances?.[n.id];
              if (dist !== undefined) distanceLabel = dist === Infinity || dist === "∞" ? "∞" : dist.toString();
            }
            const color = isHighlighted ? "#FFE500" : isVisited ? "#00CC66" : "#ffffff";
            return (
              <GraphNode3D
                key={n.id}
                id={n.id}
                position={[n.x, n.y, n.z]}
                label={distanceLabel ? `${n.id}\n(${distanceLabel})` : n.id}
                color={color}
              />
            );
          })}

          <OrbitControls enableRotate={false} enablePan enableZoom minDistance={3} maxDistance={40} />
        </Suspense>
      </Canvas>

      {/* Floyd Warshall Matrix / Queue Info Overlay if needed */}
      {currentStep?.data.matrix && currentStep?.data.nodeList && (
        <div className="absolute top-4 right-4 z-10 bg-white/90 border-brutal p-2 shadow-brutal max-w-xs max-h-60 overflow-auto">
          <table className="text-[10px] text-center border-collapse">
            <thead>
              <tr className="bg-surface">
                <th className="p-0.5 border-r border-b border-black" />
                {currentStep.data.nodeList.map((nd: string) => (
                  <th key={nd} className="p-0.5 border-r border-b border-black font-black">{nd}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {currentStep.data.matrix.map((row: any[], i: number) => (
                <tr key={i}>
                  <td className="p-0.5 border-r border-b border-black font-black bg-surface">
                    {currentStep.data.nodeList![i]}
                  </td>
                  {row.map((val, j) => (
                    <td key={j} className="p-0.5 border-r border-b border-black font-mono">{val}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      
      {currentStep?.data.queue && currentStep.data.queue.length > 0 && (
        <div className="absolute top-4 right-4 z-10 bg-slate-800 text-white border-brutal px-3 py-1 text-xs font-mono shadow-brutal">
          Queue: [{currentStep.data.queue.join(", ")}]
        </div>
      )}
    </div>
  );

  const CodeComponent = (
    <div className="flex-1 overflow-y-auto font-mono text-xs">
      {code.map((line, index) => {
        const isActive = index + 1 === (currentStep?.activeCodeLine || 0);
        return (
          <div
            key={index}
            className={`flex items-start px-2 py-0.5 transition-colors ${
              isActive ? "bg-primary border-l-4 border-black font-bold" : "border-l-4 border-transparent hover:bg-surface-alt"
            }`}
          >
            <span className="w-5 text-right text-text-muted mr-3 select-none shrink-0 text-[10px] leading-5">{index + 1}</span>
            <pre className={`whitespace-pre-wrap leading-5 ${isActive ? "text-black" : "text-text-secondary"}`}>{line}</pre>
          </div>
        );
      })}
    </div>
  );

  return (
    <Modal
      isOpen
      onClose={handleClose}
      title={`${algorithm.replace(/-/g, " ")} visualizer`}
      VisualizerComponent={VisualizerComponent}
      CodeComponent={CodeComponent}
    />
  );
}
