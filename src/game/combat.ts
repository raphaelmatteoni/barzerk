import type { Hero, Enemy } from "./types";

export function calcHeroDamage(hero: Hero, enemy: Enemy): number {
  return Math.max(1, hero.stats.attack - Math.floor(enemy.level * 0.5));
}

export function calcEnemyDamage(enemy: Enemy, hero: Hero): number {
  return Math.max(1, Math.floor(enemy.level * 8 * Math.pow(enemy.level, 0.1)) - hero.stats.defense);
}
