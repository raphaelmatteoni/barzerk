import { HeroSprite } from "./HeroSprite";
import { EnemySprite } from "./EnemySprite";
import { HUD } from "./HUD";
import { CombatLog } from "./CombatLog";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { useGameStore } from "../store/gameStore";

export function CombatArena() {
  const forceSave = useGameStore((s) => s.forceSave);

  const handleClose = async () => {
    try {
      await forceSave();
    } catch (e) {
      console.error("Save failed on close:", e);
    }
    await getCurrentWindow().close();
  };

  const handleDragStart = async (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    await getCurrentWindow().startDragging();
  };

  return (
    <div
      className="relative w-full h-full select-none"
      style={{ background: "rgba(15, 15, 26, 0.95)" }}
    >
      <div className="w-full h-full flex items-center gap-3 px-3 py-2">
        <HeroSprite />

        {/* Área central é o drag handle */}
        <div
          className="flex flex-col gap-1 flex-1 min-w-0 cursor-grab active:cursor-grabbing"
          onMouseDown={handleDragStart}
        >
          <HUD />
          <CombatLog />
        </div>

        <EnemySprite />
      </div>

      {/* Botão fechar — fora da drag area */}
      <button
        onClick={handleClose}
        className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-gray-700 hover:bg-red-600 text-gray-400 hover:text-white text-[9px] flex items-center justify-center transition-colors z-10"
        title="Fechar"
      >
        ×
      </button>
    </div>
  );
}
