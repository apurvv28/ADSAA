"use client";

import { motion, AnimatePresence } from "framer-motion";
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
import { ReactNode, useState } from "react";
import { useVisualizerStore } from "@/store/useVisualizerStore";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  VisualizerComponent: ReactNode;
  CodeComponent: ReactNode;
}

export function Modal({
  isOpen,
  onClose,
  title,
  VisualizerComponent,
  CodeComponent,
}: ModalProps) {
  const [isMobileCodeOpen, setIsMobileCodeOpen] = useState(false);
  const [mobileVizHeight, setMobileVizHeight] = useState(58);

  const {
    isPlaying,
    togglePlay,
    nextStep,
    prevStep,
    reset,
    steps,
    currentStepIndex,
    playbackSpeed,
    setPlaybackSpeed,
    isTTSActive,
    toggleTTS,
  } = useVisualizerStore();

  const currentExplanation =
    steps[currentStepIndex]?.explanation || "Waiting...";
  const progress =
    steps.length > 0 ? ((currentStepIndex + 1) / steps.length) * 100 : 0;

  const handleClose = () => {
    setIsMobileCodeOpen(false);
    setMobileVizHeight(58);
    onClose();
  };

  const shrinkMobileViz = () => {
    setMobileVizHeight((prev) => Math.max(42, prev - 6));
  };

  const expandMobileViz = () => {
    setMobileVizHeight((prev) => Math.min(78, prev + 6));
  };

  const playbackControls = (
    <>
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black uppercase tracking-wider">Speed:</span>
          {[
            { label: "0.5x", value: 2000 },
            { label: "1x", value: 1000 },
            { label: "2x", value: 500 },
            { label: "4x", value: 250 },
          ].map((s) => (
            <button
              key={s.value}
              disabled={isTTSActive}
              onClick={() => setPlaybackSpeed(s.value)}
              className={`px-2 py-1 text-xs font-black border-brutal-thin transition-all disabled:opacity-50 ${
                playbackSpeed === s.value
                  ? "bg-primary shadow-brutal-sm"
                  : "bg-white hover:bg-surface-alt"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        
        <div className="flex-1" />

        <button
          onClick={toggleTTS}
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
          onClick={reset}
          className="p-3 border-brutal bg-white hover:bg-surface-alt shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
          title="Reset"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
        <button
          onClick={prevStep}
          className="p-3 border-brutal bg-white hover:bg-surface-alt shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
          title="Previous"
        >
          <SkipBack className="w-4 h-4" />
        </button>
        <button
          onClick={togglePlay}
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
          onClick={nextStep}
          className="p-3 border-brutal bg-white hover:bg-surface-alt shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
          title="Next"
        >
          <SkipForward className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-3 text-xs font-mono font-black">
        <span>{currentStepIndex + 1}</span>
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
            className="relative w-full h-full max-w-7xl max-h-[90vh] bg-background border-brutal shadow-brutal-xl flex flex-col overflow-hidden"
          >
            {/* ── Header ── */}
            <header className="flex items-center justify-between px-6 py-3 border-b-brutal bg-primary">
              <h2 className="text-xl font-black uppercase tracking-wider">
                {title}
              </h2>
              <button
                onClick={handleClose}
                className="p-2 border-brutal bg-secondary text-white hover:bg-red-500 shadow-brutal-sm active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </header>

            {/* ── Split layout ── */}
            <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
              {/* Visualizer */}
              <div className="flex-1 relative bg-background min-h-0 overflow-y-auto overflow-x-auto overscroll-contain">
                <div
                  className={`${
                    isMobileCodeOpen ? "hidden lg:block" : "block"
                  } h-full min-h-full pb-44 lg:pb-0`}
                  style={{ minHeight: `${mobileVizHeight}vh` }}
                >
                  {VisualizerComponent}
                </div>

                {/* Floating explanation */}
                <div className="absolute bottom-44 lg:bottom-4 left-1/2 -translate-x-1/2 w-11/12 max-w-xl border-brutal bg-white px-5 py-3 shadow-brutal-sm">
                  <p className="text-sm font-bold text-center">
                    {currentExplanation}
                  </p>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-3 border-t-brutal bg-white/95 backdrop-blur-sm lg:hidden">
                  {!isMobileCodeOpen && (
                    <div className="mb-3 border-brutal bg-white px-2 py-2 shadow-brutal-sm flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-wide">
                        Visualization Area
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={shrinkMobileViz}
                          className="px-2 py-1 text-[10px] font-black uppercase border-brutal-thin bg-surface"
                        >
                          A-
                        </button>
                        <button
                          onClick={expandMobileViz}
                          className="px-2 py-1 text-[10px] font-black uppercase border-brutal-thin bg-primary"
                        >
                          A+
                        </button>
                      </div>
                    </div>
                  )}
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

              {/* Code + Controls */}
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
                  {CodeComponent}
                </div>

                {/* ── Controls ── */}
                <div className="hidden lg:block p-4 border-t-brutal bg-white">
                  {playbackControls}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
