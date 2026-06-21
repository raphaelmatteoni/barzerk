import type { HeroClass, HeroStats } from "./types";

export function xpToNextLevel(level: number): number {
  return Math.floor(100 * Math.pow(level, 1.5));
}

export function statsForLevel(heroClass: HeroClass, level: number): HeroStats {
  const base: Record<HeroClass, HeroStats> = {
    warrior: { maxHp: 100, attack: 10, defense: 2, attackSpeed: 1.0 },
  };

  const growth: Record<HeroClass, Omit<HeroStats, "attackSpeed">> = {
    warrior: { maxHp: 20, attack: 3, defense: 1 },
  };

  const b = base[heroClass];
  const g = growth[heroClass];
  const lvl = level - 1;

  return {
    maxHp: b.maxHp + g.maxHp * lvl,
    attack: b.attack + g.attack * lvl,
    defense: b.defense + g.defense * lvl,
    attackSpeed: b.attackSpeed,
  };
}
