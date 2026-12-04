import { chapterIds, quests } from "./quests";

export const chapterXP = 25;
const totalChapters = quests.reduce((sum, quest) => sum + quest.chapters, 0);
const ranks = [
  { title: "Новичок", chapters: 0 },
  { title: "Путник", chapters: 2 },
  { title: "Проводник", chapters: 5 },
  { title: "Искатель легенд", chapters: 9 },
  { title: "Хранитель историй", chapters: totalChapters },
];

export function progression(completed: string[]) {
  const ids = new Set(completed);
  const counts = quests.map(quest => chapterIds(quest.chapters).filter(n => ids.has(quest.slug + "/" + n)).length);
  const chapters = counts.reduce((sum, n) => sum + n, 0);
  const level = ranks.filter(rank => rank.chapters <= chapters).length;
  const rank = ranks[level - 1];
  const next = ranks[level];
  const achievements = [
    { title: "Первый след", mark: "✧", goal: "Пройди первую главу", value: chapters, target: 1 },
    { title: "Летописец", mark: "❧", goal: "Заверши один квест", value: counts.filter((n, i) => n === quests[i].chapters).length, target: 1 },
    { title: "Картограф", mark: "✥", goal: "Пройди по главе в трёх квестах", value: counts.filter(n => n > 0).length, target: 3 },
    { title: "Полное собрание", mark: "✵", goal: "Пройди все главы квестов", value: chapters, target: totalChapters },
  ].map(item => ({ ...item, value: Math.min(item.value, item.target), unlocked: item.value >= item.target }));
  return { xp: chapters * chapterXP, level, rank, next, achievements };
}
