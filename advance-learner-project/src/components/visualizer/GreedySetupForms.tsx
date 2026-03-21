import React, { useState } from "react";
import { X, Plus, Play } from "lucide-react";
import { GreedyDPAlgorithm, AlgoConfig } from "./GreedyDPVisualizer";
import {
  FRACTIONAL_KNAPSACK_CODE,
  generateFractionalKnapsackSteps,
  JOB_SEQUENCING_CODE,
  generateJobSequencingSteps,
  HUFFMAN_CODING_CODE,
  generateHuffmanCodingSteps,
} from "./greedyHelpers";

interface SetupProps {
  algorithm: GreedyDPAlgorithm;
  onStart: (config: AlgoConfig) => void;
  onCancel: () => void;
  defaultConfig: AlgoConfig;
}

export function GreedySetupForms({ algorithm, onStart, onCancel, defaultConfig }: SetupProps) {
  if (algorithm === "fractional-knapsack") {
    return <FractionalKnapsackSetup onStart={onStart} onCancel={onCancel} defaultConfig={defaultConfig} />;
  }
  if (algorithm === "job-sequencing") {
    return <JobSequencingSetup onStart={onStart} onCancel={onCancel} defaultConfig={defaultConfig} />;
  }
  if (algorithm === "huffman-coding") {
    return <HuffmanCodingSetup onStart={onStart} onCancel={onCancel} defaultConfig={defaultConfig} />;
  }

  // Fallback for DP algorithms or others not implemented yet
  return (
    <div className="flex flex-col items-center justify-center p-8 text-center h-full">
      <h2 className="text-2xl font-black mb-4 uppercase">No custom setup required</h2>
      <p className="mb-8">This algorithm uses a pre-defined configuration for visualization.</p>
      <button
        onClick={() => onStart(defaultConfig)}
        className="px-6 py-3 bg-primary border-brutal shadow-brutal font-black uppercase tracking-wider flex items-center gap-2 hover:-translate-y-1 hover:shadow-brutal-lg transition-all"
      >
        <Play className="w-5 h-5 fill-current" /> Continue to Visualization
      </button>
    </div>
  );
}

function FractionalKnapsackSetup({ onStart, onCancel, defaultConfig }: Omit<SetupProps, "algorithm">) {
  const [capacity, setCapacity] = useState(50);
  const [items, setItems] = useState([
    { id: "A", w: 10, v: 60 },
    { id: "B", w: 20, v: 100 },
    { id: "C", w: 30, v: 120 },
  ]);

  const handleStart = () => {
    const config: AlgoConfig = {
      ...defaultConfig,
      code: FRACTIONAL_KNAPSACK_CODE,
      steps: generateFractionalKnapsackSteps(capacity, items),
    };
    onStart(config);
  };

  const addItem = () => {
    const nextId = String.fromCharCode((items[items.length - 1]?.id.charCodeAt(0) || 64) + 1);
    setItems([...items, { id: nextId, w: 10, v: 50 }]);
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
        <h2 className="text-2xl font-black uppercase">Setup Fractional Knapsack</h2>
        <button onClick={onCancel} className="p-2 border-brutal bg-secondary text-white hover:bg-red-500"><X className="w-5 h-5"/></button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-black uppercase mb-2">Knapsack Capacity</label>
        <input 
          type="number" min="1" value={capacity} 
          onChange={(e) => setCapacity(Number(e.target.value) || 1)}
          className="w-full p-3 border-brutal focus:outline-none focus:ring-2 focus:ring-primary font-mono"
        />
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
                  className="w-1/2 p-2 border-brutal-thin font-mono text-sm placeholder:text-gray-400"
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
        <Play className="w-5 h-5 fill-current"/> Generate Visualization
      </button>
    </div>
  );
}

function JobSequencingSetup({ onStart, onCancel, defaultConfig }: Omit<SetupProps, "algorithm">) {
  const [maxDeadline, setMaxDeadline] = useState(3);
  const [jobs, setJobs] = useState([
    { id: "J1", d: 2, p: 100 },
    { id: "J2", d: 1, p: 19 },
    { id: "J3", d: 2, p: 27 },
    { id: "J4", d: 1, p: 25 },
    { id: "J5", d: 3, p: 15 },
  ]);

  const handleStart = () => {
    // Determine overall max deadline to size the slots array
    const actualMaxDeadline = Math.max(maxDeadline, ...jobs.map((j) => j.d));
    const config: AlgoConfig = {
      ...defaultConfig,
      code: JOB_SEQUENCING_CODE,
      steps: generateJobSequencingSteps(jobs, actualMaxDeadline),
    };
    onStart(config);
  };

  const addJob = () => {
    const nextNum = jobs.length + 1;
    setJobs([...jobs, { id: `J${nextNum}`, d: 1, p: 50 }]);
  };

  const updateJob = (index: number, field: "d" | "p", value: number) => {
    const newJobs = [...jobs];
    newJobs[index][field] = value;
    setJobs(newJobs);
  };

  const removeJob = (index: number) => {
    setJobs(jobs.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white border-brutal shadow-brutal overflow-y-auto max-h-[85vh]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black uppercase">Setup Job Sequencing</h2>
        <button onClick={onCancel} className="p-2 border-brutal bg-secondary text-white hover:bg-red-500"><X className="w-5 h-5"/></button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-black uppercase mb-2">Max Deadline Limit</label>
        <input 
          type="number" min="1" value={maxDeadline} 
          onChange={(e) => setMaxDeadline(Number(e.target.value) || 1)}
          className="w-full p-3 border-brutal focus:outline-none focus:ring-2 focus:ring-primary font-mono"
        />
        <p className="text-xs text-text-muted mt-1">If any job has a larger deadline, the slots array will expand automatically.</p>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-black uppercase">Jobs (Deadline, Profit)</label>
          <button onClick={addJob} className="px-3 py-1 bg-accent-blue border-brutal text-xs font-black uppercase flex items-center gap-1">
            <Plus className="w-3 h-3"/> Add Job
          </button>
        </div>
        
        <div className="space-y-3">
          {jobs.map((job, index) => (
            <div key={index} className="flex gap-3 items-center p-3 bg-surface border-brutal-thin">
              <span className="font-black w-8 text-center">{job.id}</span>
              <div className="flex-1 flex gap-2">
                <input 
                  type="number" min="1" value={job.d} 
                  onChange={(e) => updateJob(index, "d", Number(e.target.value) || 1)}
                  className="w-1/2 p-2 border-brutal-thin font-mono text-sm"
                  title="Deadline" aria-label="Deadline"
                />
                <input 
                  type="number" min="1" value={job.p} 
                  onChange={(e) => updateJob(index, "p", Number(e.target.value) || 1)}
                  className="w-1/2 p-2 border-brutal-thin font-mono text-sm"
                  title="Profit" aria-label="Profit"
                />
              </div>
              <button 
                onClick={() => removeJob(index)} 
                disabled={jobs.length <= 1}
                className="p-2 bg-red-100 text-red-600 border-brutal-thin hover:bg-red-200 disabled:opacity-50"
              >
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

function HuffmanCodingSetup({ onStart, onCancel, defaultConfig }: Omit<SetupProps, "algorithm">) {
  const [freqs, setFreqs] = useState([
    { char: "a", freq: 5 },
    { char: "b", freq: 9 },
    { char: "c", freq: 12 },
    { char: "d", freq: 13 },
    { char: "e", freq: 16 },
    { char: "f", freq: 45 },
  ]);

  const handleStart = () => {
    const config: AlgoConfig = {
      ...defaultConfig,
      code: HUFFMAN_CODING_CODE,
      steps: generateHuffmanCodingSteps(freqs),
    };
    onStart(config);
  };

  const addNode = () => {
    const nextChar = String.fromCharCode((freqs[freqs.length - 1]?.char.charCodeAt(0) || 96) + 1);
    setFreqs([...freqs, { char: nextChar, freq: 10 }]);
  };

  const updateNode = (index: number, field: "char" | "freq", value: string | number) => {
    const newFreqs = [...freqs];
    (newFreqs[index][field] as string | number) = value;
    setFreqs(newFreqs);
  };

  const removeNode = (index: number) => {
    setFreqs(freqs.filter((_, i) => i !== index));
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white border-brutal shadow-brutal overflow-y-auto max-h-[85vh]">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black uppercase">Setup Huffman Coding</h2>
        <button onClick={onCancel} className="p-2 border-brutal bg-secondary text-white hover:bg-red-500"><X className="w-5 h-5"/></button>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <label className="block text-sm font-black uppercase">Characters & Frequencies</label>
          <button onClick={addNode} className="px-3 py-1 bg-accent-orange border-brutal text-xs font-black uppercase flex items-center gap-1">
            <Plus className="w-3 h-3"/> Add Node
          </button>
        </div>
        
        <div className="space-y-3">
          {freqs.map((node, index) => (
            <div key={index} className="flex gap-3 items-center p-3 bg-surface border-brutal-thin">
              <div className="flex-1 flex gap-2">
                <input 
                  type="text" maxLength={3} value={node.char} 
                  onChange={(e) => updateNode(index, "char", e.target.value)}
                  className="w-1/3 p-2 border-brutal-thin font-mono text-sm text-center"
                  title="Character" aria-label="Character"
                />
                <input 
                  type="number" min="1" value={node.freq} 
                  onChange={(e) => updateNode(index, "freq", Number(e.target.value) || 1)}
                  className="w-2/3 p-2 border-brutal-thin font-mono text-sm"
                  title="Frequency" aria-label="Frequency"
                />
              </div>
              <button 
                onClick={() => removeNode(index)} 
                disabled={freqs.length <= 2}
                className="p-2 bg-red-100 text-red-600 border-brutal-thin hover:bg-red-200 disabled:opacity-50"
              >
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
