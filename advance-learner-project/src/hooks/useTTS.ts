import { useCallback, useEffect, useRef, useState } from "react";

export interface TTSOptions {
  onEnd?: () => void;
  rate?: number;
  pitch?: number;
}

export function useTTS() {
  const [isSupported, setIsSupported] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const synth = useRef<SpeechSynthesis | null>(null);
  const currentUtterance = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      synth.current = window.speechSynthesis;
      setIsSupported(true);

      const updateVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        setVoices(availableVoices);
      };

      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  }, []);

  const stop = useCallback(() => {
    if (synth.current) {
      synth.current.cancel();
    }
  }, []);

  const speak = useCallback(
    (text: string, options: TTSOptions = {}) => {
      if (!synth.current || !isSupported) return;

      stop();

      const utterance = new SpeechSynthesisUtterance(text);
      currentUtterance.current = utterance;

      // Try to find an Indian English voice
      const indianVoice = voices.find(
        (v) => v.lang.includes("en-IN") || v.name.toLowerCase().includes("india")
      );
      if (indianVoice) {
        utterance.voice = indianVoice;
      }

      utterance.rate = options.rate ?? 1.0;
      utterance.pitch = options.pitch ?? 1.0;

      utterance.onend = () => {
        if (options.onEnd) options.onEnd();
      };

      utterance.onerror = (event: any) => {
        // Don't trigger onEnd if it was an intentional cancel/interruption
        if (event.error === 'interrupted' || event.error === 'canceled') {
          return;
        }
        console.error("TTS Error:", event);
        if (options.onEnd) options.onEnd();
      };

      synth.current.speak(utterance);
    },
    [isSupported, voices, stop]
  );

  return {
    speak,
    stop,
    isSupported,
    voices,
  };
}
