import { create } from 'zustand';

export type NodeState = {
  id: string;
  value: number;
  x: number;
  y: number;
  state: 'default' | 'highlighted' | 'swapping' | 'inserted' | 'rotating';
  meta?: { rbColor?: 'RED' | 'BLACK' };
};

export type EdgeState = {
  from: string;
  to: string;
  weight?: number;
  state: 'default' | 'highlighted' | 'relaxing' | 'active';
};

/** Bounding box for a single B-Tree / B+ Tree node (group of keys). */
export type GroupRect = {
  id: string;
  x: number;      // left edge of the bounding box
  y: number;      // vertical center of the group
  width: number;
  isLeaf: boolean;
};

export type VisualizerStep = {
  nodes: NodeState[];
  edges: EdgeState[];
  groups?: GroupRect[];
  activeCodeLine: number | null;
  explanation: string;
  data?: any; // To store graph-specific data (distances, visitedNodes, etc.)
};

interface VisualizerStore {
  steps: VisualizerStep[];
  currentStepIndex: number;
  isPlaying: boolean;
  playbackSpeed: number;
  isTTSActive: boolean;

  setSteps: (steps: VisualizerStep[]) => void;
  nextStep: () => void;
  prevStep: () => void;
  setStepIndex: (index: number, keepPlaying?: boolean) => void;
  togglePlay: () => void;
  setPlaybackSpeed: (speed: number) => void;
  toggleTTS: () => void;
  setPlaying: (playing: boolean) => void;
  reset: () => void;
}

export const useVisualizerStore = create<VisualizerStore>((set, get) => ({
  steps: [],
  currentStepIndex: 0,
  isPlaying: false,
  playbackSpeed: 1000,
  isTTSActive: false,

  setSteps: (steps) => set({ steps, currentStepIndex: 0, isPlaying: false }),

  nextStep: () => {
    const { currentStepIndex, steps } = get();
    if (currentStepIndex < steps.length - 1) {
      set({ currentStepIndex: currentStepIndex + 1 });
    } else {
      set({ isPlaying: false });
    }
  },

  prevStep: () => {
    const { currentStepIndex } = get();
    if (currentStepIndex > 0) {
      set({ currentStepIndex: currentStepIndex - 1, isPlaying: false });
    }
  },

  setStepIndex: (index, keepPlaying = false) => set({ currentStepIndex: index, isPlaying: keepPlaying ? get().isPlaying : false }),

  togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),

  setPlaybackSpeed: (speed) => set({ playbackSpeed: speed }),

  toggleTTS: () => set((s) => ({ isTTSActive: !s.isTTSActive })),

  setPlaying: (playing: boolean) => set({ isPlaying: playing }),

  reset: () => set({ currentStepIndex: 0, isPlaying: false }),
}));
