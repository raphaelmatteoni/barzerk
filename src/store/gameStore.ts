import { create } from "zustand";
import type { GameState, CombatEvent } from "../game/types";
import { statsForLevel, xpToNextLevel } from "../game/leveling";
import { spawnEnemy } from "../game/enemies";
import { calcHeroDamage, calcEnemyDamage } from "../game/combat";
import { saveGame, loadGame } from "./persistenceSlice";

const MAX_LOG = 20;
const STUN_TICKS = 3;
const SAVE_INTERVAL = 60;

function createInitialState(): GameState {
  const stats = statsForLevel("warrior", 1);
  const hero = {
    class: "warrior" as const,
    level: 1,
    currentHp: stats.maxHp,
    xp: 0,
    xpToNextLevel: xpToNextLevel(1),
    stats,
  };
  return {
    hero,
    currentEnemy: spawnEnemy(1),
    gold: 0,
    totalKills: 0,
    combatLog: [],
    stunTicksRemaining: 0,
    currentTick: 0,
    windowPosition: null,
    lastSavedAt: null,
  };
}

interface GameStore extends GameState {
  tick: () => void;
  loadSave: () => Promise<void>;
  forceSave: () => Promise<void>;
  setWindowPosition: (x: number, y: number) => void;
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialState(),

  setWindowPosition: (x, y) => set({ windowPosition: { x, y } }),

  loadSave: async () => {
    const saved = await loadGame();
    if (!saved) return;
    const state = get();
    set({
      ...state,
      ...(saved as Partial<GameState>),
      combatLog: [],
      currentTick: 0,
      stunTicksRemaining: 0,
    });
  },

  forceSave: async () => {
    const state = get();
    await saveGame(state);
    set({ lastSavedAt: new Date().toISOString() });
  },

  tick: () => {
    const state = get();
    const nextTick = state.currentTick + 1;
    const log: CombatEvent[] = [...state.combatLog];

    const addLog = (event: CombatEvent) => {
      log.push(event);
      if (log.length > MAX_LOG) log.shift();
    };

    if (state.stunTicksRemaining > 0) {
      set({ currentTick: nextTick, stunTicksRemaining: state.stunTicksRemaining - 1, combatLog: log });
      if (nextTick % SAVE_INTERVAL === 0) get().forceSave();
      return;
    }

    let hero = { ...state.hero };
    let enemy = { ...state.currentEnemy };
    let gold = state.gold;
    let totalKills = state.totalKills;
    let stunTicksRemaining = 0;

    // Even tick: hero attacks
    if (nextTick % 2 === 0) {
      const dmg = calcHeroDamage(hero, enemy);
      enemy = { ...enemy, currentHp: enemy.currentHp - dmg };
      addLog({ tick: nextTick, type: "hero_attack", value: dmg });

      if (enemy.currentHp <= 0) {
        addLog({ tick: nextTick, type: "enemy_death" });
        addLog({ tick: nextTick, type: "gold_drop", value: enemy.goldReward });

        gold += enemy.goldReward;
        totalKills += 1;

        let xp = hero.xp + enemy.xpReward;
        let level = hero.level;
        let xpToNext = hero.xpToNextLevel;
        let stats = hero.stats;

        while (xp >= xpToNext) {
          xp -= xpToNext;
          level += 1;
          stats = statsForLevel(hero.class, level);
          xpToNext = xpToNextLevel(level);
          addLog({ tick: nextTick, type: "level_up", value: level });
        }

        hero = { ...hero, level, xp, xpToNextLevel: xpToNext, stats, currentHp: Math.min(hero.currentHp, stats.maxHp) };
        enemy = spawnEnemy(hero.level);
      }
    } else {
      // Odd tick: enemy attacks
      const dmg = calcEnemyDamage(enemy, hero);
      hero = { ...hero, currentHp: hero.currentHp - dmg };
      addLog({ tick: nextTick, type: "enemy_attack", value: dmg });

      if (hero.currentHp <= 0) {
        const restored = Math.floor(hero.stats.maxHp * 0.3);
        hero = { ...hero, currentHp: restored };
        stunTicksRemaining = STUN_TICKS;
        addLog({ tick: nextTick, type: "hero_stunned" });
      }
    }

    const nextState: Partial<GameStore> = {
      hero,
      currentEnemy: enemy,
      gold,
      totalKills,
      combatLog: log,
      stunTicksRemaining,
      currentTick: nextTick,
    };

    set(nextState);

    if (nextTick % SAVE_INTERVAL === 0) get().forceSave();
  },
}));
