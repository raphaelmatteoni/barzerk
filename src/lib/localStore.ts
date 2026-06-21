import { Store } from "@tauri-apps/plugin-store";
import type { GameState } from "../game/types";

const store = new Store("barzerk-save.json");

export async function saveLocal(state: Partial<GameState>): Promise<void> {
  await store.set("gameState", state);
  await store.save();
}

export async function loadLocal(): Promise<Partial<GameState> | null> {
  const data = await store.get<Partial<GameState>>("gameState");
  return data ?? null;
}
