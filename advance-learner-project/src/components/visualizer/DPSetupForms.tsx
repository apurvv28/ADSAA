import React, { useState } from "react";
import { X, Plus, Play } from "lucide-react";
import { GreedyDPAlgorithm, AlgoConfig } from "./GreedyDPVisualizer";
import {
  KNAPSACK_01_CODE,
  generateKnapsack01Steps,
  OPTIMAL_BST_CODE,
  generateOptimalBstSteps,
  TSP_CODE,
  generateTSPSteps,
  MATRIX_CHAIN_CODE,
  generateMatrixChainSteps,
  LCS_CODE,
  generateLCSSteps,
} from "./dpHelpers";

interface SetupProps {
  algorithm: GreedyDPAlgorithm;
  onStart: (config: AlgoConfig) => void;
  onCancel: () => void;
  defaultConfig: AlgoConfig;
}

export function DPSetupForms({ algorithm, onStart, onCancel, defaultConfig }: SetupProps) {
  if (algorithm === "knapsack-01") return <Knapsack01Setup onStart={onStart} onCancel={onCancel} defaultConfig={defaultConfig} />;
  if (algorithm === "optimal-bst") return <OptimalBstSetup onStart={onStart} onCancel={onCancel} defaultConfig={defaultConfig} />;
  if (algorithm === "tsp-dp") return <TspSetup onStart={onStart} onCancel={onCancel} defaultConfig={defaultConfig} />;
  if (algorithm === "matrix-chain") return <MatrixChainSetup onStart={onStart} onCancel={onCancel} defaultConfig={defaultConfig} />;
  if (algorithm === "lcs") return <LcsSetup onStart={onStart} onCancel={onCancel} defaultConfig={defaultConfig} />;

  return null;
}

function Knapsack01Setup({ onStart, onCancel, defaultConfig }: Omit<SetupProps, "algorithm">) {
  const [capacity, setCapacity] = useState(5);
  const [items, setItems] = useState([
    { id: "1", w: 1, v: 1 },
    { id: "2", w: 3, v: 4 },
    { id: "3", w: 4, v: 5 },
  ]);

  const handleStart = () => {
    const config: AlgoConfig = {
      ...defaultConfig,
      code: KNAPSACK_01_CODE,
      steps: generateKnapsack01Steps(capacity, items),
    };
    onStart(config);
  };

  const addItem = () => {
    const nextId = String(items.length + 1);
    setItems([...items, { id: nextId, w: 2, v: 3 }]);
  };

  const updateItem = (index: number, field: "w" | "v", value: number) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white border-brutal shadow-brutal overflow-y-auto max-h-[85vh]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black uppercase">Setup 0/1 Knapsack</h2>
        <button onClick={onCancel} className="p-2 border-brutal bg-secondary text-white hover:bg-red-500"><X className="w-5 h-5"/></button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-black uppercase mb-2">Knapsack Capacity</label>
        <input 
          type="number" min="1" max="15" value={capacity} 
          onChange={(e) => setCapacity(Number(e.target.value) || 1)}
          className="w-full p-3 border-brutal focus:outline-none focus:ring-2 focus:ring-primary font-mono"
        />
        <p className="text-xs text-text-muted mt-1">Keep capacity small (&lt; 15) for better visualization.</p>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-black uppercase">Items (Weight, Value)</label>
          <button onClick={addItem} className="px-3 py-1 bg-accent-green border-brutal text-xs font-black uppercase flex items-center gap-1">
            <Plus className="w-3 h-3"/> Add Item
          </button>
        </div>
        
        <div className="space-y-3">
          {items.map((item, index) => (
            <div key={index} className="flex gap-3 items-center p-3 bg-surface border-brutal-thin">
              <span className="font-black w-8 text-center">{item.id}</span>
              <div className="flex-1 flex gap-2">
                <input 
                  type="number" min="1" value={item.w} 
                  onChange={(e) => updateItem(index, "w", Number(e.target.value) || 1)}
                  className="w-1/2 p-2 border-brutal-thin font-mono text-sm"
                  title="Weight" aria-label="Weight"
                />
                <input 
                  type="number" min="1" value={item.v} 
                  onChange={(e) => updateItem(index, "v", Number(e.target.value) || 1)}
                  className="w-1/2 p-2 border-brutal-thin font-mono text-sm"
                  title="Value" aria-label="Value"
                />
              </div>
              <button 
                onClick={() => removeItem(index)} 
                disabled={items.length <= 1}
                className="p-2 bg-red-100 text-red-600 border-brutal-thin hover:bg-red-200 disabled:opacity-50"
              >
                <X className="w-4 h-4"/>
              </button>
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleStart} className="w-full py-4 bg-primary border-brutal font-black uppercase text-lg hover:-translate-y-1 hover:shadow-brutal transition-transform flex justify-center items-center gap-2">
        <Play className="w-5 h-5 fill-current"/> Generate DP Table
      </button>
    </div>
  );
}

function OptimalBstSetup({ onStart, onCancel, defaultConfig }: Omit<SetupProps, "algorithm">) {
  const [freqs, setFreqs] = useState<number[]>([34, 8, 50]);

  const handleStart = () => {
    const config: AlgoConfig = {
      ...defaultConfig,
      code: OPTIMAL_BST_CODE,
      steps: generateOptimalBstSteps(freqs),
    };
    onStart(config);
  };

  const addFreq = () => setFreqs([...freqs, 10]);
  const updateFreq = (index: number, val: number) => {
    const nf = [...freqs];
    nf[index] = val;
    setFreqs(nf);
  };
  const removeFreq = (index: number) => setFreqs(freqs.filter((_, i) => i !== index));

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white border-brutal shadow-brutal overflow-y-auto max-h-[85vh]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black uppercase">Setup Optimal BST</h2>
        <button onClick={onCancel} className="p-2 border-brutal bg-secondary text-white hover:bg-red-500"><X className="w-5 h-5"/></button>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-black uppercase">Key Frequencies</label>
          <button onClick={addFreq} className="px-3 py-1 bg-accent-purple border-brutal text-xs font-black uppercase flex items-center gap-1">
            <Plus className="w-3 h-3"/> Add Key
          </button>
        </div>
        <p className="text-xs text-text-muted mb-3">Enter the frequencies for sorted keys K1, K2...</p>
        
        <div className="space-y-3">
          {freqs.map((f, i) => (
            <div key={i} className="flex gap-3 items-center p-3 bg-surface border-brutal-thin">
              <span className="font-black w-8 text-center">K{i+1}</span>
              <input 
                type="number" min="1" value={f} 
                onChange={(e) => updateFreq(i, Number(e.target.value) || 1)}
                className="flex-1 p-2 border-brutal-thin font-mono text-sm"
              />
              <button onClick={() => removeFreq(i)} disabled={freqs.length <= 1} className="p-2 bg-red-100 text-red-600 border-brutal-thin hover:bg-red-200 disabled:opacity-50">
                <X className="w-4 h-4"/>
              </button>
            </div>
          ))}
        </div>
      </div>

      <button onClick={handleStart} className="w-full py-4 bg-primary border-brutal font-black uppercase text-lg hover:-translate-y-1 hover:shadow-brutal transition-transform flex justify-center items-center gap-2">
        <Play className="w-5 h-5 fill-current"/> Generate Visualization
      </button>
    </div>
  );
}

function TspSetup({ onStart, onCancel, defaultConfig }: Omit<SetupProps, "algorithm">) {
  const [cities, setCities] = useState(["A", "B", "C", "D"]);
  
  const handleStart = () => {
    // Generate random distances if not strictly inputted - or for simplicity, let's keep hardcoded distances to avoid a giant nxn input matrix
    const n = cities.length;
    const dist = Array.from({ length: n }, () => Array(n).fill(0));
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j) {
          // generate pseudo random distance based on i, j
          dist[i][j] = (i + 1) * 10 + (j + 1) * 5; 
        }
      }
    }

    const config: AlgoConfig = {
      ...defaultConfig,
      code: TSP_CODE,
      steps: generateTSPSteps(dist, cities),
    };
    onStart(config);
  };

  const addCity = () => {
    if (cities.length >= 6) return; // Keep it small for DP
    const nextChar = String.fromCharCode(cities[cities.length - 1].charCodeAt(0) + 1);
    setCities([...cities, nextChar]);
  };
  const removeCity = () => {
    if (cities.length > 3) setCities(cities.slice(0, -1));
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white border-brutal shadow-brutal overflow-y-auto max-h-[85vh]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black uppercase">Setup TSP (DP)</h2>
        <button onClick={onCancel} className="p-2 border-brutal bg-secondary text-white hover:bg-red-500"><X className="w-5 h-5"/></button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-black uppercase mb-2">Number of Cities (Max 6)</label>
        <div className="flex items-center gap-4">
          <span className="text-2xl font-black">{cities.length}</span>
          <div className="flex gap-2">
            <button onClick={removeCity} disabled={cities.length <= 3} className="px-3 py-1 bg-red-200 border-brutal-thin disabled:opacity-50">-</button>
            <button onClick={addCity} disabled={cities.length >= 6} className="px-3 py-1 bg-green-200 border-brutal-thin disabled:opacity-50">+</button>
          </div>
        </div>
        <div className="mt-4 flex gap-2 flex-wrap">
          {cities.map(c => <span key={c} className="px-3 py-1 bg-surface border-brutal-thin font-bold">{c}</span>)}
        </div>
        <p className="text-xs text-text-muted mt-2">Distances will be auto-generated for simplicity.</p>
      </div>

      <button onClick={handleStart} className="w-full py-4 bg-primary border-brutal font-black uppercase text-lg hover:-translate-y-1 hover:shadow-brutal transition-transform flex justify-center items-center gap-2">
        <Play className="w-5 h-5 fill-current"/> Generate Visualization
      </button>
    </div>
  );
}

function MatrixChainSetup({ onStart, onCancel, defaultConfig }: Omit<SetupProps, "algorithm">) {
  const [dims, setDims] = useState<number[]>([10, 20, 30, 40, 30]);

  const handleStart = () => {
    const config: AlgoConfig = {
      ...defaultConfig,
      code: MATRIX_CHAIN_CODE,
      steps: generateMatrixChainSteps(dims),
    };
    onStart(config);
  };

  const strToArr = (str: string) => str.split(",").map(s => Number(s.trim()) || 10);

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white border-brutal shadow-brutal overflow-y-auto max-h-[85vh]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black uppercase">Setup Matrix Chain Order</h2>
        <button onClick={onCancel} className="p-2 border-brutal bg-secondary text-white hover:bg-red-500"><X className="w-5 h-5"/></button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-black uppercase mb-2">Dimensions Array</label>
        <input 
          type="text" value={dims.join(", ")} 
          onChange={(e) => setDims(strToArr(e.target.value))}
          className="w-full p-3 border-brutal focus:outline-none focus:ring-2 focus:ring-primary font-mono"
        />
        <p className="text-xs text-text-muted mt-2">Comma separated integers. E.g. 10, 20, 30 means two matrices: 10x20 and 20x30.</p>
      </div>

      <button onClick={handleStart} className="w-full py-4 bg-primary border-brutal font-black uppercase text-lg hover:-translate-y-1 hover:shadow-brutal transition-transform flex justify-center items-center gap-2">
        <Play className="w-5 h-5 fill-current"/> Generate Visualization
      </button>
    </div>
  );
}

function LcsSetup({ onStart, onCancel, defaultConfig }: Omit<SetupProps, "algorithm">) {
  const [str1, setStr1] = useState("STONE");
  const [str2, setStr2] = useState("LONGEST");

  const handleStart = () => {
    const config: AlgoConfig = {
      ...defaultConfig,
      code: LCS_CODE,
      steps: generateLCSSteps(str1.toUpperCase(), str2.toUpperCase()),
    };
    onStart(config);
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white border-brutal shadow-brutal overflow-y-auto max-h-[85vh]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black uppercase">Setup LCS</h2>
        <button onClick={onCancel} className="p-2 border-brutal bg-secondary text-white hover:bg-red-500"><X className="w-5 h-5"/></button>
      </div>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-black uppercase mb-2">String 1</label>
          <input 
            type="text" maxLength={8} value={str1} 
            onChange={(e) => setStr1(e.target.value)}
            className="w-full p-3 border-brutal focus:outline-none focus:ring-2 focus:ring-primary font-mono uppercase"
          />
        </div>
        <div>
          <label className="block text-sm font-black uppercase mb-2">String 2</label>
          <input 
            type="text" maxLength={8} value={str2} 
            onChange={(e) => setStr2(e.target.value)}
            className="w-full p-3 border-brutal focus:outline-none focus:ring-2 focus:ring-primary font-mono uppercase"
          />
        </div>
        <p className="text-xs text-text-muted mt-2">Max length 8 recommended for visual clarity.</p>
      </div>

      <button onClick={handleStart} className="w-full py-4 bg-primary border-brutal font-black uppercase text-lg hover:-translate-y-1 hover:shadow-brutal transition-transform flex justify-center items-center gap-2">
        <Play className="w-5 h-5 fill-current"/> Generate DP Table
      </button>
    </div>
  );
}
