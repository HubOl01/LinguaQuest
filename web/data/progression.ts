import { campaign } from "./campaign";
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

export function progression(completed: string[], campaignChapters: number) {
  const ids = new Set(completed);
  const counts = quests.map(quest => chapterIds(quest.chapters).filter(n => ids.has(quest.slug + "/" + n)).length);
  const questChapters = counts.reduce((sum, n) => sum + n, 0);
  const chapters = questChapters + campaignChapters;
  const level = ranks.filter(rank => rank.chapters <= chapters).length;
  const rank = ranks[level - 1];
  const next = ranks[level];
  const achievements = [
    { title: "Первый след", mark: "✧", goal: "Пройди первую главу", value: chapters, target: 1 },
    { title: "Летописец", mark: "❧", goal: "Заверши один квест", value: counts.filter((n, i) => n === quests[i].chapters).length, target: 1 },
    { title: "Картограф", mark: "✥", goal: "Пройди по главе в трёх квестах", value: counts.filter(n => n > 0).length, target: 3 },
    { title: "Полное собрание", mark: "✵", goal: "Пройди все главы квестов", value: questChapters, target: totalChapters },
    { title: "Седьмой колокол", mark: "♢", goal: "Пройди все главы кампании", value: campaignChapters, target: campaign.length },
  ].map(item => ({ ...item, value: Math.min(item.value, item.target), unlocked: item.value >= item.target }));
  return { xp: chapters * chapterXP, level, rank, next, achievements };
}

export function chapterReward(before: ReturnType<typeof progression>, after: ReturnType<typeof progression>) {
  const rewards = ["Глава пройдена"];
  if (after.xp > before.xp) rewards.push(`+${after.xp - before.xp} XP`);
  if (after.level > before.level) rewards.push(`Уровень ${after.level} · ${after.rank.title}`);
  for (const [index, achievement] of after.achievements.entries()) {
    if (achievement.unlocked && !before.achievements[index].unlocked) {
      rewards.push(`Достижение «${achievement.title}»`);
    }
  }
  return rewards.join(" · ");
}
