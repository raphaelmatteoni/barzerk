import type { Enemy } from "./types";

interface EnemyTemplate {
  name: string;
  color: string;
  minLevel: number;
}

const TEMPLATES: EnemyTemplate[] = [
  { name: "Slime",    color: "#4ade80", minLevel: 1  },
  { name: "Goblin",   color: "#a855f7", minLevel: 1  },
  { name: "Orc",      color: "#92400e", minLevel: 6  },
  { name: "Skeleton", color: "#e2e8f0", minLevel: 6  },
  { name: "Demon",    color: "#ef4444", minLevel: 16 },
  { name: "Dragon",   color: "#eab308", minLevel: 16 },
];

let spawnCounter = 0;

export function spawnEnemy(heroLevel: number): Enemy {
  const eligible = TEMPLATES.filter((t) => t.minLevel <= heroLevel);
  const template = eligible[Math.floor(Math.random() * eligible.length)];

  spawnCounter++;

  const maxHp = Math.floor(80 * Math.pow(heroLevel, 1.2));
  const attack = Math.floor(8 * Math.pow(heroLevel, 1.1));
  const xpReward = Math.floor(50 * Math.pow(heroLevel, 1.3));
  const goldReward = Math.floor(10 * heroLevel);

  return {
    id: `${template.name.toLowerCase()}_${spawnCounter}`,
    name: template.name,
    level: heroLevel,
    maxHp,
    currentHp: maxHp,
    xpReward,
    goldReward,
    color: template.color,
  };
}
