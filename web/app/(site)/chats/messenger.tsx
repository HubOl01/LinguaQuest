"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import styles from "./chats.module.css";

const characters = [
  {
    name: "Лунная Лиса", portrait: "fox", scene: "moonlake-duel", place: "Лунное озеро",
    opening: ["Looking for the lake? I know a shortcut!", "Yes, please! Is it far from here?", "Just a short walk. Follow the stream until you see a big willow tree."],
    replies: ["Meet me under the willow. What can you see across the water?", "Let's walk a little closer. Can you hear the frogs?", "Shall we cross the bridge or follow the bank?"],
  },
  {
    name: "Мира Сова", portrait: "owl", scene: "inventors-tower", place: "Башня изобретателя",
    opening: ["Listen carefully. How many times did the bell ring?", "I heard it ring twice. What does that mean?", "Two rings after sunset? Someone is waiting on the far shore."],
    replies: ["I can see a lantern from my window. What colour is its light?", "Look beside the old clock. Can you read the note?", "Which clue should we follow first?"],
  },
];

function portrait(character: typeof characters[number], size: number) {
  return <Image src={`/portraits/${character.portrait}.webp`} alt="" width={size} height={size} />;
}

export function Messenger() {
  const [selected, setSelected] = useState(0);
  const [threads, setThreads] = useState(() => characters.map(character =>
    character.opening.map((text, index) => ({ text, outgoing: index === 1, time: ["14:20", "14:21", "14:21"][index] }))
  ));
  const [drafts, setDrafts] = useState(() => characters.map(() => ""));
  const history = useRef<HTMLOListElement>(null);
  const character = characters[selected];
  const messages = threads[selected];

  useEffect(() => {
    if (history.current) history.current.scrollTop = history.current.scrollHeight;
  }, [messages]);

  function editDraft(value: string) {
    setDrafts(current => current.map((draft, i) => i === selected ? value : draft));
  }

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = drafts[selected].trim();
    if (!text) return;
    const time = new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
    setThreads(current => current.map((thread, i) => {
      if (i !== selected) return thread;
      const turn = (thread.length - character.opening.length) / 2;
      return [...thread, { text, time, outgoing: true }, { text: character.replies[turn % character.replies.length], time, outgoing: false }];
    }));
    editDraft("");
  }

  return (
    <div className={styles.panel}>
      <aside className={styles.contacts} aria-label="Список диалогов">
        <h2>Диалоги</h2>
        {characters.map((person, i) => (
          <button key={person.name} type="button" aria-pressed={selected === i} onClick={() => setSelected(i)}>
            {portrait(person, 46)}
            <span><strong>{person.name}</strong><small lang="en">{threads[i].at(-1)?.text}</small></span>
          </button>
        ))}
      </aside>
      <section aria-label={character.name} className={styles.thread}>
        <header className={styles.banner} style={{ backgroundImage: `linear-gradient(90deg, #0a201aec 8%, #0a201a40), url(/scenes/${character.scene}.webp)` }}>
          {portrait(character, 58)}
          <div><h2>{character.name}</h2><p>{character.place}</p></div>
        </header>
        <ol ref={history} className={styles.history} aria-label="Сообщения" aria-live="polite">
          {messages.map((message, i) => (
            <li key={character.portrait + i} className={message.outgoing ? styles.outgoing : styles.incoming}>
              <span className={styles.visuallyHidden}>{message.outgoing ? "Ты" : character.name}</span>
              <p>{message.text}</p><time>{message.time}</time>
            </li>
          ))}
        </ol>
        <form className={styles.composer} onSubmit={send}>
          <input aria-label="Сообщение" placeholder="Написать сообщение…" value={drafts[selected]} onChange={event => editDraft(event.target.value)} />
          <button type="submit" aria-label="Отправить сообщение" disabled={!drafts[selected].trim()}>
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="m3 10 17-7-6 18-3-8-8-3Zm8 3 9-10"/></svg>
          </button>
        </form>
      </section>
    </div>
  );
}
