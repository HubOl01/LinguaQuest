"use client";

import { useSyncExternalStore } from "react";
import { campaignEnding, clearedCampaignChapters, readCampaign, type CampaignState } from "@/data/campaign";

const key = "lq:campaign:v1";
const event = "campaign-change";

function snapshot() {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function subscribe(update: () => void) {
  function onStorage(change: StorageEvent) {
    if (change.key === key || change.key === null) update();
  }

  window.addEventListener("storage", onStorage);
  window.addEventListener(event, update);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(event, update);
  };
}

export function useCampaign(): CampaignState | null | undefined {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  return raw === undefined ? undefined : readCampaign(raw);
}

export function saveCampaign(state: CampaignState) {
  try {
    const previous = readCampaign(localStorage.getItem(key));
    const endings = new Set([...(previous?.endings ?? []), ...state.endings]);
    if (state.step === "epilogue") endings.add(campaignEnding(state.choices).id);
    const before = previous?.completedChapters ?? 0;
    const after = Math.max(before, clearedCampaignChapters(state));
    localStorage.setItem(key, JSON.stringify({ ...state, endings: [...endings], completedChapters: after, version: 1 }));
    window.dispatchEvent(new Event(event));
    return { before, after };
  } catch {
    return null;
  }
}
