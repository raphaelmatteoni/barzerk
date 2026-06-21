import { supabase } from "../lib/supabase";
import { saveLocal, loadLocal } from "../lib/localStore";
import type { GameState } from "../game/types";

type SavePayload = Omit<GameState, "combatLog" | "currentTick" | "stunTicksRemaining">;

function toPayload(state: GameState): SavePayload {
  const { combatLog: _c, currentTick: _t, stunTicksRemaining: _s, ...rest } = state;
  return rest;
}

export async function saveGame(state: GameState): Promise<void> {
  const payload = toPayload(state);

  await saveLocal(payload);

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return;

  await supabase.from("game_saves").upsert(
    { user_id: session.user.id, payload, updated_at: new Date().toISOString() },
    { onConflict: "user_id" }
  );
}

export async function loadGame(): Promise<SavePayload | null> {
  const { data: { session } } = await supabase.auth.getSession();

  if (session) {
    const { data } = await supabase
      .from("game_saves")
      .select("payload")
      .eq("user_id", session.user.id)
      .single();

    if (data?.payload) return data.payload as SavePayload;
  }

  return await loadLocal() as SavePayload | null;
}
