import { accessSync, readFileSync } from "node:fs";

const read = name => JSON.parse(readFileSync(new URL("../content/" + name, import.meta.url), "utf8"));
const dictionary = read("dictionary.json");
const missing = new Set();

for (const [slug, chapters] of Object.entries(read("quests/chapters.json"))) {
  for (const [index, chapter] of chapters.entries()) {
    const checkImage = name => accessSync(new URL(`../public/scenes/${slug}/${name}.webp`, import.meta.url));
    checkImage(`chapter-${index + 1}`);
    const paths = chapter.paths;
    if (paths.length < 2 || ["id", "label", "ending"].some(key => new Set(paths.map(p => p[key])).size !== paths.length)) {
      throw new Error("Expected distinct paths in " + chapter.title);
    }
    const lines = [chapter.title, chapter.opening, chapter.speaker, chapter.line];
    for (const path of paths) {
      checkImage(path.id);
      lines.push(path.label, path.reply, path.ending);
      if (index < chapters.length - 1) lines.push(path.continuation);
    }
    for (const text of lines) {
      if (!text?.trim()) throw new Error("Missing story text in " + chapter.title);
      for (const word of text.toLowerCase().match(/[a-z]+(?:['’-][a-z]+)*/g) ?? []) {
        if (!dictionary[word]?.ru || !dictionary[word]?.ipa) missing.add(word);
      }
    }
  }
}
if (missing.size) throw new Error("Missing translations or IPA: " + [...missing].join(", "));
