// Puts the rules and the sound into the page, so it opens by double-clicking.
// Run:  node prototype/crown/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const inline = (p) => read(p).replace(/^export /gm, "");
writeFileSync(new URL("index.html", import.meta.url),
  read("template.html").replace("/*RULES*/", () => inline("rules.mjs")).replace("/*SOUND*/", () => `const {makeSound}=(()=>{\n${inline("sound.mjs")}\nreturn {makeSound}})();`));
console.log("Built prototype/crown/index.html");
