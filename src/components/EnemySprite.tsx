import { useGameStore } from "../store/gameStore";

export function EnemySprite() {
  const enemy = useGameStore((s) => s.currentEnemy);
  const hpPct = Math.max(0, (enemy.currentHp / enemy.maxHp) * 100);

  return (
    <div className="flex flex-col items-center gap-1 w-16">
      <div
        className="w-12 h-14 rounded-md flex items-center justify-center text-white font-bold text-xs"
        style={{ backgroundColor: enemy.color }}
      >
        <span className="font-bangers text-[10px] text-center leading-tight px-1">
          {enemy.name}
        </span>
      </div>

      <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300 bg-red-500"
          style={{ width: `${hpPct}%` }}
        />
      </div>

      <span className="text-gray-400 font-inter text-[9px]">
        {enemy.currentHp}/{enemy.maxHp}
      </span>
    </div>
  );
}
