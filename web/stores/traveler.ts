"use client";

import { useSyncExternalStore } from "react";

const key = "lq:traveler:v1";
export const avatars = { Следопыт: "/portraits/ranger.webp", Лиса: "/portraits/fox.webp", Филин: "/portraits/owl.webp", Енот: "/portraits/raccoon.webp" };
type Traveler = { name: string; avatar: keyof typeof avatars; completed: string[]; choices: Record<string, string> };
const initial: Traveler = { name: "Странник", avatar: "Следопыт", completed: [], choices: {} };

function snapshot() {
  try { return localStorage.getItem(key); } catch { return null; }
}

function decode(raw: string | null): Traveler {
  try {
    const value = JSON.parse(raw ?? "null");
    if (typeof value?.name === "string" && Object.hasOwn(avatars, value.avatar)
      && Array.isArray(value.completed) && value.completed.every((id: unknown) => typeof id === "string")) {
      const choices = value.choices && typeof value.choices === "object"
        ? Object.fromEntries(Object.entries(value.choices).filter(([, id]) => typeof id === "string"))
        : {};
      return { ...value, choices };
    }
  } catch { /* Start with a guest profile if the stored record is invalid. */ }
  return initial;
}

function subscribe(update: () => void) {
  window.addEventListener("storage", update);
  window.addEventListener("traveler-change", update);
  return () => {
    window.removeEventListener("storage", update);
    window.removeEventListener("traveler-change", update);
  };
}

export function useTraveler() {
  return decode(useSyncExternalStore(subscribe, snapshot, () => null));
}

export function saveTraveler(change: (current: Traveler) => Traveler) {
  try {
    localStorage.setItem(key, JSON.stringify(change(decode(snapshot()))));
    window.dispatchEvent(new Event("traveler-change"));
    return true;
  } catch { return false; }
}
