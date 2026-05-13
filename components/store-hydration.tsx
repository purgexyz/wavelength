"use client";

import { useEffect } from "react";
import { usePlayer } from "@/store/player-store";
import { useFavorites } from "@/store/favorites-store";

/**
 * Triggers Zustand persist rehydration on the client only. Stores use
 * `skipHydration: true` so SSR renders the initial state, then this component
 * loads localStorage data after mount — no hydration mismatch.
 */
export function StoreHydration() {
  useEffect(() => {
    void usePlayer.persist.rehydrate();
    void useFavorites.persist.rehydrate();
  }, []);
  return null;
}
