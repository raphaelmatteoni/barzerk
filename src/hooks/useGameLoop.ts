import { useEffect, useRef } from "react";
import { useGameStore } from "../store/gameStore";

const TICK_MS = 1000;

export function useGameLoop() {
  const tick = useGameStore((s) => s.tick);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    intervalRef.current = setInterval(tick, TICK_MS);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [tick]);
}
