"use client";

import { useSyncExternalStore } from "react";
import { formatBogotaDate } from "@/lib/booking/time";

const TODAY_REFRESH_MS = 60_000;

let cachedToday = "";

function subscribe(onStoreChange: () => void): () => void {
  const intervalId = window.setInterval(onStoreChange, TODAY_REFRESH_MS);
  document.addEventListener("visibilitychange", onStoreChange);
  return () => {
    window.clearInterval(intervalId);
    document.removeEventListener("visibilitychange", onStoreChange);
  };
}

function getTodaySnapshot(): string {
  const nextToday = formatBogotaDate(new Date());
  if (nextToday !== cachedToday) cachedToday = nextToday;
  return cachedToday;
}

function getServerTodaySnapshot(): null {
  return null;
}

export function useBogotaToday(): string | null {
  return useSyncExternalStore(
    subscribe,
    getTodaySnapshot,
    getServerTodaySnapshot,
  );
}
