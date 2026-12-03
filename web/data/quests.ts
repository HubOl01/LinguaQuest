export const quests = [
  {
    slug: "elderwood-awakening",
    title: "Пробуждение в Элдервуде",
    level: "A1",
    chapters: 3,
    description: "Светлячок Пикс помогает страннику найти дорогу из леса. Знакомство начинается с первых фраз на английском.",
  },
  {
    slug: "oak-market",
    title: "Ярмарка у Старого Дуба",
    level: "A1–A2",
    chapters: 3,
    description: "Купи фонарь и яблочные пироги в дорогу. На ярмарке пригодятся вежливые просьбы и умение спрашивать цену.",
  },
  {
    slug: "griffin-inn",
    title: "Таверна «У Грифона»",
    level: "A2",
    chapters: 3,
    description: "Закажи ужин и расспроси филина Ориона о дороге в город за рекой.",
  },
  {
    slug: "city-beyond-mist",
    title: "Город за Туманом",
    level: "B1",
    chapters: 2,
    description: "Объясни стражу, зачем пришёл, сними комнату и заполни первые документы в новом городе.",
  },
  {
    slug: "inventors-tower",
    title: "Башня Изобретателей",
    level: "B1",
    chapters: 2,
    description: "Пройди собеседование в гильдию и объясни еноту Тикеру, почему механизм ещё не готов.",
  },
  {
    slug: "moonlake-duel",
    title: "Дуэль у Лунного озера",
    level: "A2–B1",
    chapters: 1,
    description: "Встреться со своей тенью у Лунного озера и реши, как ответить на её появление.",
  },
];

export const firstQuest = quests[0];

export function findQuest(slug: string) {
  return quests.find((quest) => quest.slug === slug);
}

export function chapterIds(chapters: number) {
  return Array.from({ length: chapters }, (_, index) => String(index + 1));
}
