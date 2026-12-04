"use client";

import { useSyncExternalStore } from "react";

export type DictionaryEntry = {
  term: string;
  translation: string;
  sentence: string;
  remembered: boolean;
};

const key = "lq:dictionary:v1";
const event = "dictionary-change";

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

function decode(raw: string | null): DictionaryEntry[] {
  try {
    const data: unknown = JSON.parse(raw ?? "null");
    if (!Array.isArray(data)) return [];
    return data.filter((entry): entry is DictionaryEntry =>
      typeof entry?.term === "string" && typeof entry.translation === "string" &&
      typeof entry.sentence === "string" && typeof entry.remembered === "boolean");
  } catch {
    return [];
  }
}

export function usePersonalDictionary() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined);
  return raw === undefined ? undefined : decode(raw);
}

function updateDictionary(update: (entries: DictionaryEntry[]) => DictionaryEntry[]) {
  try {
    const entries = decode(localStorage.getItem(key));
    const next = update(entries);
    if (next !== entries) {
      localStorage.setItem(key, JSON.stringify(next));
      window.dispatchEvent(new Event(event));
    }
    return true;
  } catch {
    return false;
  }
}

export function addDictionaryEntry(entry: Omit<DictionaryEntry, "remembered">) {
  return updateDictionary(entries =>
    entries.some(item => item.term === entry.term)
      ? entries
      : [{ ...entry, remembered: false }, ...entries]);
}

export function reviewDictionaryEntry(term: string, remembered: boolean) {
  return updateDictionary(entries => entries.map(entry =>
    entry.term === term ? { ...entry, remembered } : entry));
}
