import { useGameStore } from "../store/gameStore";

export function HeroSprite() {
  const hero = useGameStore((s) => s.hero);
  const stunned = useGameStore((s) => s.stunTicksRemaining > 0);
  const hpPct = Math.max(0, (hero.currentHp / hero.stats.maxHp) * 100);

  return (
    <div className="flex flex-col items-center gap-1 w-16">
      <div
        className={`w-12 h-14 rounded-md flex items-center justify-center text-white font-bold text-xs transition-opacity ${
          stunned ? "opacity-40" : "opacity-100"
        }`}
        style={{ backgroundColor: "#3b82f6" }}
      >
        <span className="font-bangers text-sm">WAR</span>
      </div>

      <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${hpPct}%`,
            backgroundColor: hpPct > 50 ? "#22c55e" : hpPct > 25 ? "#eab308" : "#ef4444",
          }}
        />
      </div>

      <span className="text-gray-400 font-inter text-[9px]">
        {hero.currentHp}/{hero.stats.maxHp}
      </span>
    </div>
  );
}
