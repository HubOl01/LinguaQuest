import story from "@/content/quests/campaign.json";

export const campaignTitle = "Седьмой колокол Элдервуда";
export const campaignDuration = "30–60 мин";

type ChallengePrompt = { prompt: string; hint: string };
export type ChoiceChallenge = ChallengePrompt & { answers: string[]; correct: number };
export type AssemblyChallenge = ChallengePrompt & { words: string[]; phrase: string };
export type WrittenChallenge = ChallengePrompt & { sentence: string; accepted: string[] };
export type ListeningChallenge = ChoiceChallenge & { transcript: string };
export type CampaignChallenge = ChoiceChallenge | AssemblyChallenge | WrittenChallenge;

type CampaignChapter = Omit<typeof story[number], "challenge" | "listening"> & {
  challenge: CampaignChallenge;
  listening?: ListeningChallenge;
};

export const campaign: CampaignChapter[] = story;

export type CampaignState = {
  chapter: number;
  step: "opening" | "story" | "challenge" | "listening" | "choice" | "result" | "epilogue";
  choices: Record<string, string>;
  endings: CampaignEndingId[];
  completedChapters: number;
};

export const campaignStart: CampaignState = { chapter: 0, step: "opening", choices: {}, endings: [], completedChapters: 0 };

export function clearedCampaignChapters({ chapter, step }: Pick<CampaignState, "chapter" | "step">) {
  return chapter + (step === "result" || step === "epilogue" ? 1 : 0);
}

export function readCampaign(raw: string | null): CampaignState | null {
  try {
    const data = JSON.parse(raw ?? "null");
    if (data?.version !== 1 || !Number.isInteger(data.chapter)) return null;
    const chapter = campaign[data.chapter];
    if (!chapter || !data.choices || typeof data.choices !== "object"
      || !["opening", "story", "challenge", "listening", "choice", "result", "epilogue"].includes(data.step)) return null;
    if (data.step === "listening" && !chapter.listening) return null;
    if (data.step === "epilogue" && data.chapter !== campaign.length - 1) return null;

    const through = clearedCampaignChapters(data);
    const choices: Record<string, string> = {};
    for (const scene of campaign.slice(0, through)) {
      const choice = scene.choices.find(item => item.id === data.choices[scene.id]);
      if (!choice) return null;
      choices[scene.id] = choice.id;
    }
    const storedEndings: unknown[] = Array.isArray(data.endings) ? data.endings : [];
    if (data.step === "epilogue") storedEndings.push(campaignEnding(choices).id);
    const endings = campaignEndings.filter(ending => storedEndings.includes(ending.id)).map(ending => ending.id);
    const recorded = Number.isInteger(data.completedChapters) && data.completedChapters <= campaign.length
      ? data.completedChapters : 0;
    // Older saves kept only the current run and the endings earned on previous runs.
    const completedChapters = endings.length ? campaign.length : Math.max(through, recorded);
    return { chapter: data.chapter, step: data.step, choices, endings, completedChapters };
  } catch {
    return null;
  }
}

const sharedEnding = {
  id: "shared" as const,
  title: "Два берега, один свет",
  paragraphs: [
    "The seventh note begins so softly that nobody at the landing moves. Then the lamps on both shores come into view. You see the boat, the old steps and the small line of houses behind them. The boy holds up the spoon. His grandmother lifts a hand from the other side. They have spent the whole night learning to say where they are, and there is nothing to say when they finally see each other.",
    "At the tower, Tikker leaves the model beside the book, where a child can turn the wheel. The market's witnesses come to read their names. People from both shores take turns checking the landings. At first they meet every evening. By winter they know which questions can be answered in a letter and which ones still need a walk down to the water.",
    "You leave your own letter in the empty cup at the inn. On the back you write down the names of the two crews. Next time you come to the valley, a girl will be waiting at the gate with a box of trees. She will ask whether the road is open, and the guard will turn the book around so she can read yesterday's answer for herself.",
  ],
};

const gradualEnding = {
  id: "gradual" as const,
  title: "Свет до следующего берега",
  paragraphs: [
    "The bell makes a sound you can feel through the stones. The first stretch of water clears, but the road beyond the second landing is still hidden. Mira calls to the boatman and asks him to stop where everyone can see his lamp. While he waits, the two crews name the places they have checked. They open only the water they can answer for.",
    "The city can use the bell tonight. To keep it open each night, it needs a record that the far shore can check and a repair that other hands can repeat. The two crews write down the first crossing together. Mabel offers her table for a second meeting, and Tikker agrees to bring his tools. The people who spent the night waiting do not have to start over in the morning.",
    "On the landing the boy lifts the wooden spoon for his grandmother to see. She takes it when the boat comes in and asks him how much salt he brought. He shows her the broken bag. They walk up the path with one hand each under it. You stay at the water long enough to see the light go with them.",
  ],
};

const localEnding = {
  id: "local" as const,
  title: "Одна лодка на рассвете",
  paragraphs: [
    "The seventh bell answers a single lamp. Both crews watch the first boat cross. When it reaches the stones, the boy gives his grandmother her spoon and tells her who kept him warm. He names the inn, the boatman and the guard at the city gate. His grandmother knows some of the names and asks him to tell the rest of the story again.",
    "The road stays closed beyond the next landing. The two crews post the time of the next crossing on both sides. Anyone who wants to go will have a person to ask and a light to look for. Mira uses a clean page to record the first arrival. She leaves room below it for the people coming after.",
    "You find Pix on a dry stone, trying to warm his bent wing. He asks what you will do now. There is a place for you in the next boat, but the crew on this side could use another pair of hands before noon. You put your coat beside the lamp and watch the boat come back across the water.",
  ],
};

export const campaignEndings = [sharedEnding, gradualEnding, localEnding];
type CampaignEndingId = typeof campaignEndings[number]["id"];

export function campaignEnding(choices: CampaignState["choices"]) {
  if (choices.dawn === "crossing") return localEnding;
  const witnesses = choices.market === "names" || choices.inn === "witness";
  return witnesses && choices.machine === "model" ? sharedEnding : gradualEnding;
}
