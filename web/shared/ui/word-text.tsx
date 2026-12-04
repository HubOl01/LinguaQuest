"use client";

import { createContext, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import dictionary from "@/content/dictionary.json";
import { addDictionaryEntry, usePersonalDictionary } from "@/stores/personal-dictionary";

const phrases = {
  "on the other side": "на другой стороне",
  "setting out": "отправляться в путь",
  "far below": "далеко внизу",
  "at dawn": "на рассвете",
  "used to": "раньше, прежде",
  "take turns": "делать по очереди",
  "leave a message": "оставить сообщение",
};
const entries = new Map<string, { ipa?: string; ru: string }>(Object.entries(dictionary));
for (const [phrase, ru] of Object.entries(phrases)) entries.set(phrase, { ru });

const terms = new RegExp(
  `(?:${Object.keys(phrases).join("|")})(?![a-z]|['’-][a-z])|[a-z]+(?:['’-][a-z]+)*`, "gi",
);
const sentences = new Intl.Segmenter("en", { granularity: "sentence" });
type Selection = { text: string; sentence: string; anchor: HTMLButtonElement };
const Lookup = createContext<(selection: Selection) => void>(() => {});

export function WordReader({ children }: { children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [failed, setFailed] = useState(false);
  const savedEntries = usePersonalDictionary();
  const term = selection?.text.toLowerCase() ?? "";
  const entry = entries.get(term);
  const saved = savedEntries?.some(item => item.term === term);

  useLayoutEffect(() => {
    const box = dialog.current;
    if (!box || !selection) return;
    box.showModal();
    const rect = selection.anchor.getBoundingClientRect();
    const { offsetWidth: width, offsetHeight: height } = box;
    box.style.left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12)) + "px";
    const top = rect.bottom + height + 20 <= window.innerHeight ? rect.bottom + 8 : rect.top - height - 8;
    box.style.top = Math.max(12, Math.min(top, window.innerHeight - height - 12)) + "px";
  }, [selection]);

  function open(next: Selection) {
    setFailed(false);
    setSelection(next);
  }

  return <Lookup.Provider value={open}>
    {children}
    <dialog className="word-dialog" ref={dialog} aria-labelledby="lookup-title"
      onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}
      onClose={() => selection?.anchor.focus({ preventScroll: true })}>
      <div>
        <button className="lookup-close" aria-label="Закрыть перевод" onClick={() => dialog.current?.close()}>×</button>
        <strong id="lookup-title" lang="en">{selection?.text}</strong>
        {entry?.ipa && <p className="ipa">/{entry.ipa}/</p>}
        <p>{entry?.ru ?? "Перевод недоступен."}</p>
        {entry && selection && <>
          <button type="button" className="lookup-save" aria-disabled={saved}
            onClick={() => {
              if (!saved) setFailed(!addDictionaryEntry({ term, translation: entry.ru, sentence: selection.sentence }));
            }}>
            {saved ? "В словаре ✓" : "В мой словарь"}
          </button>
          <span className="lookup-status" role="status" data-error={failed}>
            {failed ? "Браузер не смог сохранить карточку." : saved ? "Карточка сохранена." : ""}
          </span>
        </>}
      </div>
    </dialog>
  </Lookup.Provider>;
}

export function WordText({ text, knownOnly = false }: { text: string; knownOnly?: boolean }) {
  const open = useContext(Lookup);
  const parts: ReactNode[] = [];
  let end = 0;
  for (const { 0: part, index } of text.matchAll(terms)) {
    parts.push(text.slice(end, index));
    parts.push(!knownOnly || entries.has(part.toLowerCase()) ? (
      <button type="button" className="novel-word" key={index} aria-haspopup="dialog"
        onClick={event => open({
          text: part,
          sentence: sentences.segment(text).containing(index)?.segment.trim() ?? text,
          anchor: event.currentTarget,
        })}>{part}</button>
    ) : part);
    end = index + part.length;
  }
  return <span lang="en">{parts}{text.slice(end)}</span>;
}
