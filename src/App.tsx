import { useEffect } from "react";
import { CombatArena } from "./components/CombatArena";
import { useGameStore } from "./store/gameStore";
import { useAuth } from "./hooks/useAuth";
import { useGameLoop } from "./hooks/useGameLoop";

export default function App() {
  useAuth();
  useGameLoop();

  const loadSave = useGameStore((s) => s.loadSave);

  useEffect(() => {
    loadSave();
  }, [loadSave]);

  return (
    <div className="w-full h-full relative">
      <CombatArena />
    </div>
  );
}
