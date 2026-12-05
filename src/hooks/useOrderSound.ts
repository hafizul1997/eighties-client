
"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export const useOrderSound = () => {
  const audioContextRef = useRef<AudioContext | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Enable sound after user interaction
  const enableSound = useCallback(async () => {
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as typeof window & {
          webkitAudioContext?: typeof AudioContext;
        }).webkitAudioContext;

      if (!AudioContextClass) return;

      if (!audioContextRef.current) {
        audioContextRef.current = new AudioContextClass();
      }

      if (audioContextRef.current.state === "suspended") {
        await audioContextRef.current.resume();
      }

      setSoundEnabled(true);
    } catch (error) {
      console.error("Unable to enable notification sound:", error);
    }
  }, []);

  // Play notification sound
  const playNotificationSound = useCallback(() => {
    const audioContext = audioContextRef.current;

    if (!audioContext || !soundEnabled) return;

    const playTone = (frequency: number, startTime: number) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;

      gain.gain.setValueAtTime(0.0001, startTime);
      gain.gain.exponentialRampToValueAtTime(
        0.25,
        startTime + 0.03
      );
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        startTime + 0.35
      );

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.start(startTime);
      oscillator.stop(startTime + 0.36);
    };

    const now = audioContext.currentTime;

    playTone(880, now);
    playTone(1174, now + 0.18);
  }, [soundEnabled]);

  useEffect(() => {
    return () => {
      void audioContextRef.current?.close();
      audioContextRef.current = null;
    };
  }, []);

  return {
    soundEnabled,
    enableSound,
    playNotificationSound,
  };
};
