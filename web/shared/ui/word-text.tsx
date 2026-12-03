"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import dictionary from "@/content/dictionary.json";

const entries: Record<string, { ipa: string; ru: string }> = dictionary;
const Lookup = createContext<(word: string, anchor: HTMLButtonElement) => void>(() => {});

export function WordReader({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [word, setWord] = useState("");
  function open(text: string, anchor: HTMLButtonElement) {
    trigger.current = anchor;
    setWord(text);
    const box = dialog.current;
    if (!box) return;
    box.showModal();
    const rect = anchor.getBoundingClientRect();
    const width = Math.min(280, window.innerWidth - 24);
    box.style.left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12)) + "px";
    box.style.top = (rect.top > 165 ? rect.top - 8 : rect.bottom + 8) + "px";
    box.style.transform = rect.top > 165 ? "translateY(-100%)" : "none";
  }
  const entry = entries[word.toLowerCase()];
  return <Lookup.Provider value={open}>
    {children}
    <dialog className="word-dialog" ref={dialog} aria-labelledby="lookup-title"
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}
      onClose={() => trigger.current?.focus({ preventScroll: true })}>
      <div>
        <button className="lookup-close" aria-label="Закрыть перевод" onClick={() => dialog.current?.close()}>×</button>
        <strong id="lookup-title" lang="en">{word}</strong>
        <p className="ipa">/{entry?.ipa}/</p>
        <p>{entry?.ru}</p>
      </div>
    </dialog>
  </Lookup.Provider>;
}

export function WordText({ text }: { text: string }) {
  const open = useContext(Lookup);
  return <span lang="en">{text.split(/([A-Za-z]+(?:['’-][A-Za-z]+)*)/g).map((part, i) =>
    i % 2 ? <button className="novel-word" key={i} aria-haspopup="dialog"
      onClick={event => open(part, event.currentTarget)}>{part}</button> : part
  )}</span>;
}
