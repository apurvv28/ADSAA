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
import {
  generateMergeSortSteps,
  generateQuickSortSteps,
  MERGE_SORT_CODE,
  QUICK_SORT_CODE,
  SortStep,
} from "@/lib/algorithms/sorting";

type SortAlgorithm = "quick" | "merge";

interface SortVisualizerProps {
  isOpen: boolean;
  onClose: () => void;
  algorithm: SortAlgorithm;
}

const CONFIG = {
  quick: {
    title: "Quick Sort",
    accent: "bg-accent-orange",
    code: QUICK_SORT_CODE,
    defaults: "29, 10, 14, 37, 13, 8",
    presets: [
      { label: "Random", values: [29, 10, 14, 37, 13, 8] },
      { label: "Nearly Sorted", values: [4, 6, 8, 7, 9, 11, 10] },
      { label: "Reverse", values: [12, 10, 8, 6, 4, 2] },
    ],
    complexity: "Average: O(n log n), Worst: O(n^2), Space: O(log n)",
  },
  merge: {
    title: "Merge Sort",
    accent: "bg-accent-blue",
    code: MERGE_SORT_CODE,
    defaults: "38, 27, 43, 3, 9, 82, 10",
    presets: [
      { label: "Classic", values: [38, 27, 43, 3, 9, 82, 10] },
      { label: "Small", values: [5, 2, 4, 1, 3] },
      { label: "Duplicates", values: [7, 3, 7, 2, 9, 2, 5] },
    ],
    complexity: "Best/Average/Worst: O(n log n), Space: O(n)",
  },
} as const;

const SPEEDS = [
  { label: "0.5x", value: 1700 },
  { label: "1x", value: 900 },
  { label: "2x", value: 500 },
  { label: "4x", value: 250 },
];

function parseInput(input: string): number[] {
  return input
    .split(",")
    .map((v) => Number(v.trim()))
    .filter((v) => Number.isFinite(v));
}

function codeLineClass(isActive: boolean): string {
  return isActive
    ? "bg-primary border-l-4 border-black font-bold"
    : "border-l-4 border-transparent hover:bg-surface-alt";
}

export function SortVisualizer({ isOpen, onClose, algorithm }: SortVisualizerProps) {
  const current = CONFIG[algorithm];
  const [inputValue, setInputValue] = useState<string>(current.defaults);
  const [steps, setSteps] = useState<SortStep[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(900);
  const [isMobileCodeOpen, setIsMobileCodeOpen] = useState(false);
  const [isTTSActive, setIsTTSActive] = useState(false);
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

  const runSimulation = (values: readonly number[]) => {
    const valid = values.slice(0, 20);
    if (valid.length === 0) return;

    const nextSteps =
      algorithm === "quick"
        ? generateQuickSortSteps(valid)
        : generateMergeSortSteps(valid);

    setSteps(nextSteps);
    setCurrentStep(0);
    setIsPlaying(false);
  };

  const handleVisualize = () => runSimulation(parseInput(inputValue));

  const handleClose = () => {
    setIsPlaying(false);
    setIsMobileCodeOpen(false);
    onClose();
  };

  const maxValue = Math.max(1, ...(activeStep?.values ?? [1]));
  const yTicks = [100, 75, 50, 25, 0];
  const barsMinWidth = Math.max((activeStep?.values?.length ?? 0) * 56, 320);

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
                Enter up to 20 integers (comma-separated) and run step-by-step animation.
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
                  placeholder="10, 4, 7, 1, 3"
                />
              </div>

              <div>
                <label className="block text-xs font-black uppercase tracking-wider mb-2">
                  Quick Presets
                </label>
                <div className="flex flex-wrap gap-2">
                  {current.presets.map((preset) => (
                    <button
                      key={preset.label}
                      onClick={() => {
                        const value = preset.values.join(", ");
                        setInputValue(value);
                        runSimulation(preset.values);
                      }}
                      className="px-3 py-2 text-xs font-black uppercase border-brutal bg-white hover:bg-primary shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-brutal-thin bg-white p-3 shadow-brutal-sm">
                <p className="text-xs font-black uppercase tracking-wide">Complexity</p>
                <p className="text-sm font-bold text-text-secondary mt-1">{current.complexity}</p>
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
            <h2 className="text-xl font-black uppercase tracking-wider">
              {current.title}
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
              <div
                className={`${
                  isMobileCodeOpen ? "hidden lg:flex" : "flex"
                } h-full flex-col pb-28 lg:pb-0`}
              >
                <div className="border-brutal bg-white shadow-brutal p-3 mb-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-black uppercase tracking-wide mr-1">Legend</span>
                  <span className="px-2 py-1 text-[11px] font-black border-brutal-thin bg-accent-blue">Default</span>
                  <span className="px-2 py-1 text-[11px] font-black border-brutal-thin bg-primary">Active</span>
                  {algorithm === "quick" && (
                    <span className="px-2 py-1 text-[11px] font-black border-brutal-thin bg-secondary text-white">Pivot</span>
                  )}
                  <span className="px-2 py-1 text-[11px] font-black border-brutal-thin bg-accent-green">Sorted</span>
                </div>

                <div className="flex-1 min-h-60 border-brutal bg-white shadow-brutal p-4 overflow-hidden">
                  <div className="h-full flex gap-3">
                    <div className="w-12 h-full relative border-r-brutal">
                      {yTicks.map((tick) => (
                        <div
                          key={tick}
                          className="absolute left-0 right-0 -translate-y-1/2 text-[10px] font-black text-text-muted text-right pr-2"
                          style={{ bottom: `${tick}%` }}
                        >
                          {Math.round((tick / 100) * maxValue)}
                        </div>
                      ))}
                    </div>

                    <div className="flex-1 h-full relative overflow-x-auto overflow-y-hidden">
                      <div className="relative h-full" style={{ minWidth: `${barsMinWidth}px` }}>
                      {yTicks.map((tick) => (
                        <div
                          key={`line-${tick}`}
                          className="absolute left-0 right-0 border-t border-dashed border-black/20"
                          style={{ bottom: `${tick}%` }}
                        />
                      ))}

                      <div className="absolute bottom-0 left-0 right-0 top-0 flex items-end justify-center gap-2 pt-5">
                        {activeStep?.values.map((value, idx) => {
                          const heightPercent = (value / maxValue) * 100;
                          const state = activeStep.states[idx];

                          const colorClass =
                            state === "pivot"
                              ? "bg-secondary text-white"
                              : state === "active"
                              ? "bg-primary"
                              : state === "sorted"
                              ? "bg-accent-green"
                              : "bg-accent-blue";

                          return (
                            <div
                              key={`${idx}-${value}`}
                              className="h-full flex-1 max-w-12 min-w-7 flex flex-col items-center justify-end"
                            >
                              <span className="text-[11px] font-black mb-1">{value}</span>
                              <div
                                className={`w-full border-brutal-thin ${colorClass} transition-all duration-300`}
                                style={{ height: `${Math.max(10, heightPercent)}%` }}
                              />
                              <span className="text-[10px] font-mono text-text-muted mt-1">{idx}</span>
                            </div>
                          );
                        })}
                      </div>
                      </div>
                    </div>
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
                    <ChevronUp className="w-4 h-4" />
                  )}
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
                    <span className="text-xs font-black uppercase tracking-widest">
                      {algorithm}.cpp
                    </span>
                  </div>

                  <div className="p-2 overflow-x-auto">
                    {current.code.map((line, index) => {
                      const isActive = index + 1 === activeStep?.activeCodeLine;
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
