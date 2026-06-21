import { useGameStore } from "../store/gameStore";
import type { CombatEvent } from "../game/types";

function formatEvent(e: CombatEvent): { text: string; color: string } {
  switch (e.type) {
    case "hero_attack":   return { text: `⚔ Hit ${e.value}`,      color: "text-blue-400" };
    case "enemy_attack":  return { text: `💥 Took ${e.value}`,    color: "text-red-400" };
    case "enemy_death":   return { text: `💀 Enemy slain!`,        color: "text-green-400" };
    case "gold_drop":     return { text: `+${e.value}g`,           color: "text-yellow-400" };
    case "level_up":      return { text: `✨ Level ${e.value}!`,   color: "text-purple-300" };
    case "hero_stunned":  return { text: `😵 Stunned...`,          color: "text-gray-400" };
    default:              return { text: "",                        color: "" };
  }
}

export function CombatLog() {
  const log = useGameStore((s) => s.combatLog);
  const last = log.slice(-4).reverse();

  return (
    <div className="flex flex-col gap-0.5 w-24 shrink-0">
      {last.map((e, i) => {
        const { text, color } = formatEvent(e);
        return (
          <span
            key={`${e.tick}-${e.type}-${i}`}
            className={`font-inter text-[9px] leading-tight ${color} ${i === 0 ? "opacity-100" : "opacity-50"}`}
          >
            {text}
          </span>
        );
      })}
    </div>
  );
}
