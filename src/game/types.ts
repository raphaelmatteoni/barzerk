export interface HeroStats {
  maxHp: number;
  attack: number;
  defense: number;
  attackSpeed: number;
}

export type HeroClass = "warrior";

export interface Hero {
  class: HeroClass;
  level: number;
  currentHp: number;
  xp: number;
  xpToNextLevel: number;
  stats: HeroStats;
}

export interface Enemy {
  id: string;
  name: string;
  level: number;
  maxHp: number;
  currentHp: number;
  xpReward: number;
  goldReward: number;
  color: string;
}

export interface CombatEvent {
  tick: number;
  type:
    | "hero_attack"
    | "enemy_attack"
    | "enemy_death"
    | "level_up"
    | "gold_drop"
    | "hero_stunned";
  value?: number;
}

export interface GameState {
  hero: Hero;
  currentEnemy: Enemy;
  gold: number;
  totalKills: number;
  combatLog: CombatEvent[];
  stunTicksRemaining: number;
  currentTick: number;
  windowPosition: { x: number; y: number } | null;
  lastSavedAt: string | null;
}
