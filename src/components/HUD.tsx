import { useGameStore } from "../store/gameStore";

export function HUD() {
  const hero = useGameStore((s) => s.hero);
  const gold = useGameStore((s) => s.gold);
  const totalKills = useGameStore((s) => s.totalKills);
  const xpPct = (hero.xp / hero.xpToNextLevel) * 100;

  return (
    <div className="flex flex-col gap-1 flex-1 min-w-0">
      <div className="flex items-center gap-2">
        <span className="font-bangers text-yellow-400 text-base leading-none">
          Lv.{hero.level}
        </span>
        <span className="text-gray-300 font-inter text-[10px] font-medium uppercase tracking-wide">
          Warrior
        </span>
        <span className="ml-auto text-yellow-300 font-bangers text-sm leading-none">
          {gold}g
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-purple-400 font-inter text-[9px] shrink-0">XP</span>
        <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-purple-500 rounded-full transition-all duration-300"
            style={{ width: `${xpPct}%` }}
          />
        </div>
        <span className="text-gray-500 font-inter text-[9px] shrink-0">
          {hero.xp}/{hero.xpToNextLevel}
        </span>
      </div>

      <div className="text-gray-600 font-inter text-[9px]">
        {totalKills} kills
      </div>
    </div>
  );
}
