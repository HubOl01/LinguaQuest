import stories from "@/content/quests/chapters.json";

export type StoryPath = {
  id: string;
  label: string;
  reply: string;
  ending: string;
  continuation?: string;
};

export type Chapter = {
  title: string;
  opening: string;
  speaker: string;
  line: string;
  paths: StoryPath[];
};

export const chapters: Record<string, Chapter[]> = stories;
