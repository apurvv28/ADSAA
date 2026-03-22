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
  ChevronDown,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useTTS } from "@/hooks/useTTS";
import { HashingSimulator, CollisionTechnique, HashingStep } from "@/lib/algorithms/hashing";

interface HashingVisualizerProps {
  isOpen: boolean;
  onClose: () => void;
  technique: CollisionTechnique;
}

const CHAINING_CODE = [
  "void insert(int key) {",
  "  int idx = hash(key);",
  "  table[idx].push_back(key);",
  "}",
  "// ... search & delete"
];

const OPEN_ADDR_CODE = [
  "void insert(int key) {",
  "  int idx = hash(key);",
  "  int i = 0;",
  "  while (table[currIdx] != EMPTY) {",
  "    i++;",
  "    currIdx = probe(idx, i);",
  "  }",
  "  table[currIdx] = key;",
  "}",
];

const CONFIG = {
  chaining: {
    title: "Chaining",
    accent: "bg-primary",
    code: CHAINING_CODE,
  },
  linear: {
    title: "Linear Probing",
    accent: "bg-accent-orange",
    code: OPEN_ADDR_CODE,
  },
  quadratic: {
    title: "Quadratic Probing",
    accent: "bg-accent-green",
    code: OPEN_ADDR_CODE,
  },
  double: {
    title: "Double Hashing",
    accent: "bg-accent-blue",
    code: OPEN_ADDR_CODE,
  },
};

const SPEEDS = [
  { label: "0.5x", value: 1700 },
  { label: "1x", value: 900 },
  { label: "2x", value: 500 },
  { label: "4x", value: 250 },
];

export function HashingVisualizer({ isOpen, onClose, technique }: HashingVisualizerProps) {
  const current = CONFIG[technique];
  const [inputValue, setInputValue] = useState<string>("10, 20, 15, 7, 27");
  const [tableSize, setTableSize] = useState<number>(10);
  const [steps, setSteps] = useState<HashingStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(900);
  const [isTTSActive, setIsTTSActive] = useState(false);
  const [isMobileCodeOpen, setIsMobileCodeOpen] = useState(false);
  const { speak, stop } = useTTS();

  const step = steps[currentStep];
  const activeStep = step ?? steps[0];
  const progress = useMemo(() => {
    if (steps.length === 0) return 0;
    return ((currentStep + 1) / steps.length) * 100;
  }, [currentStep, steps.length]);

  useEffect(() => {
    if (!isOpen || !isPlaying || steps.length === 0) return;

    if (isTTSActive) {
      speak(activeStep?.explanation || "", {
        onEnd: () => {
          if (isPlaying && isTTSActive) {
            setCurrentStep((prev) => {
              if (prev >= steps.length - 1) {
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
      const timer = window.setInterval(() => {
        setCurrentStep((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, speed);
      return () => window.clearInterval(timer);
    }
  }, [isOpen, isPlaying, speed, steps.length, isTTSActive, activeStep?.explanation, speak, stop]);

  const runSimulation = (values: readonly number[], size: number) => {
    const sim = new HashingSimulator(technique, size);
    sim.runOperations(values.map(v => ({ type: "insert", value: v })));
    setSteps(sim.getSteps());
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const handleVisualize = () => {
    const values = inputValue
      .split(",")
      .map((v) => Number(v.trim()))
      .filter((v) => Number.isFinite(v));
    if (values.length > 0) runSimulation(values, tableSize);
  };

  const handleClose = () => {
    setIsPlaying(false);
    setIsMobileCodeOpen(false);
    onClose();
  };

  function codeLineClass(isActive: boolean): string {
    return isActive
      ? "bg-primary border-l-4 border-black font-bold"
      : "border-l-4 border-transparent hover:bg-surface-alt";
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
            setCurrentStep(0);
            setIsPlaying(false);
          }}
          className="p-3 border-brutal bg-white hover:bg-surface-alt shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={() => {
            setCurrentStep((prev) => Math.max(0, prev - 1));
            setIsPlaying(false);
          }}
          className="p-3 border-brutal bg-white hover:bg-surface-alt shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
          title="Previous"
        >
          <SkipBack className="w-4 h-4" />
        </button>
        <button
          onClick={() => setIsPlaying((prev) => !prev)}
          className="p-4 border-brutal bg-primary hover:bg-primary-hover shadow-brutal active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
          title={isPlaying ? "Pause" : "Play"}
        >
          {isPlaying ? (
            <Pause className="w-5 h-5" />
          ) : (
            <Play className="w-5 h-5 ml-0.5" />
          )}
        </button>
        <button
          onClick={() => {
            setCurrentStep((prev) => Math.min(steps.length - 1, prev + 1));
            setIsPlaying(false);
          }}
          className="p-3 border-brutal bg-white hover:bg-surface-alt shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
          title="Next"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs font-mono font-black">
        <span>{currentStep + 1}</span>
        <div className="flex-1 h-3 border-brutal-thin bg-white overflow-hidden">
          <div
            className="h-full bg-accent-green transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span>{steps.length}</span>
      </div>
    </>
  );

  if (!isOpen) return null;

  if (steps.length === 0) {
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
            className="w-full max-w-xl border-brutal bg-background shadow-brutal-xl"
          >
            <div className={`px-6 py-4 border-b-brutal ${current.accent}`}>
              <h2 className="text-2xl font-black uppercase tracking-wider">
                {current.title} Visualizer
              </h2>
              <p className="text-sm font-bold mt-1">
                Enter values to insert into the hash table.
              </p>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-xs font-black uppercase tracking-wider mb-2">
                  Input Values
                </label>
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleVisualize()}
                  className="w-full border-brutal px-4 py-3 text-lg font-mono font-bold bg-white shadow-brutal-sm focus:outline-none focus:shadow-brutal transition-all"
                  placeholder="10, 20, 15, 7"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider mb-2">
                  Table Size (M)
                </label>
                <input
                  type="number"
                  min="2"
                  max="50"
                  value={tableSize}
                  onChange={(e) => setTableSize(Number(e.target.value) || 10)}
                  className="w-full border-brutal px-4 py-3 text-lg font-mono font-bold bg-white shadow-brutal-sm focus:outline-none focus:shadow-brutal transition-all"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  onClick={handleVisualize}
                  className="flex-1 py-3 text-base font-black uppercase border-brutal bg-accent-green text-black shadow-brutal hover:shadow-brutal-lg active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
                >
                  Visualize
                </button>
                <button
                  onClick={handleClose}
                  className="px-6 py-3 text-base font-black uppercase border-brutal bg-secondary text-white shadow-brutal active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    );
  }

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
          <header className={`flex items-center justify-between px-6 py-3 border-b-brutal ${current.accent}`}>
            <h2 className="text-xl font-black uppercase tracking-wider flex items-center gap-4">
              {current.title}
              {activeStep?.hashCalc && (
                <span className="text-sm bg-white/50 px-3 py-1 border-brutal-thin">
                  {activeStep.hashCalc}
                </span>
              )}
            </h2>
            <button
              onClick={handleClose}
              className="p-2 border-brutal bg-secondary text-white hover:bg-red-500 shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </header>

          <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
            <div className="flex-1 p-6 bg-background flex flex-col relative min-h-0 overflow-y-auto overscroll-contain">
              <div className="flex-1 min-h-60 border-brutal bg-white shadow-brutal p-6 overflow-hidden flex flex-col items-center">
                <div className="w-full max-w-4xl flex flex-col gap-2">
                  {activeStep?.table.map((slot) => {
                    let bgClass = "bg-white";
                    if (slot.state === "active") bgClass = "bg-primary";
                    if (slot.state === "found") bgClass = "bg-accent-green";
                    if (slot.state === "deleted") bgClass = "bg-red-200";

                    return (
                      <div key={slot.index} className="flex items-center gap-4">
                        <div className="w-12 text-right font-mono font-black text-text-muted">
                          [{slot.index}]
                        </div>
                        <div className={`p-3 min-w-[3rem] min-h-[3rem] flex items-center justify-center border-brutal ${bgClass} transition-colors duration-300`}>
                          {slot.values.length === 0 ? "" : (
                            technique === "chaining" ? (
                              <div className="flex items-center gap-3">
                                {slot.values.map((v, i) => (
                                  <div key={i} className="flex items-center">
                                    <div className="px-3 py-1 bg-surface-alt border-brutal-thin font-bold">{v}</div>
                                    {i < slot.values.length - 1 && <div className="w-4 h-0.5 bg-black" />}
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span className="font-bold">
                                {slot.values[0] === -1 ? "DEL" : slot.values[0]}
                              </span>
                            )
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4 border-brutal bg-white px-5 py-3 shadow-brutal-sm">
                <p className="text-sm font-bold text-center">
                  {activeStep?.explanation}
                </p>
              </div>
            </div>

            <div className="absolute bottom-0 left-0 right-0 p-3 border-t-brutal bg-white/95 backdrop-blur-sm lg:hidden">
              <button
                onClick={() => setIsMobileCodeOpen((prev) => !prev)}
                className="w-full mb-3 py-2 text-xs font-black uppercase tracking-wide border-brutal bg-surface shadow-brutal-sm flex items-center justify-center gap-2"
              >
                {isMobileCodeOpen ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4 rotate-180" />
                )}
                {isMobileCodeOpen ? "Show Visualization" : "Show Code"}
              </button>
              {!isMobileCodeOpen && playbackControls}
            </div>

            <div
              className={`${
                isMobileCodeOpen ? "flex" : "hidden"
              } lg:flex w-full lg:w-96 flex-col border-t-brutal lg:border-t-0 lg:border-l-brutal bg-surface max-h-[68%] lg:max-h-none overflow-y-auto`}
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
                    <span className="text-xs font-black uppercase tracking-widest">
                      {technique}.cpp
                    </span>
                  </div>

                  <div className="p-2 overflow-x-auto">
                    {current.code.map((line, index) => {
                      // Adjust indexing per simulator output matching!
                      let isActive = false;
                      const cLine = activeStep?.activeCodeLine;
                      if (technique === "chaining") {
                        if (cLine === 1 && index === 1) isActive = true;
                        if (cLine === 2 && index === 2) isActive = true;
                      } else {
                        if (cLine === 1 && index === 1) isActive = true;
                        if (cLine === 3 && index === 3) isActive = true;
                        if (cLine === 5 && index === 5) isActive = true;
                        if (cLine === 6 && index === 7) isActive = true;
                      }

                      return (
                        <div
                          key={index}
                          className={`flex items-center px-2 py-0.5 transition-colors duration-100 ${codeLineClass(isActive)}`}
                        >
                          <span className="w-7 text-right text-text-muted mr-4 select-none shrink-0 text-xs">
                            {index + 1}
                          </span>
                          <pre
                            className={`whitespace-pre ${
                              isActive ? "text-black" : "text-text-secondary"
                            }`}
                          >
                            {line}
                          </pre>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="hidden lg:block p-4 border-t-brutal bg-white">
                {playbackControls}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
