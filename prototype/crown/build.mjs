// Puts the rules, the sound, the saving, the fonts and the design values into the page, so it opens by double-clicking.
// Run:  node prototype/crown/build.mjs        Add a file name to build a copy beside it.
import { readFileSync, writeFileSync } from "node:fs";
const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const font = (file, family, weight) => `@font-face{font-family:"${family}";font-weight:${weight};font-display:block;src:url(data:font/woff;base64,${readFileSync(new URL(`fonts/${file}.woff`, import.meta.url)).toString("base64")}) format("woff")}`;
const fonts = () => [font("last-light-stencil", "Last Light Stencil", 400), font("alegreya-sans-500", "Alegreya Sans", 500), font("alegreya-sans-700", "Alegreya Sans", 700)].join("\n");
const inline = (p) => read(p).replace(/^export /gm, "");
const out = process.argv[2] ?? "index.html";
writeFileSync(new URL(out, import.meta.url),
  read("template.html").replace("/*FONTS*/", fonts).replace("/*TOKENS*/", () => read("../../src/ui/tokens.css")).replace("/*RULES*/", () => inline("rules.mjs")).replace("/*SOUND*/", () => `const {makeSound}=(()=>{\n${inline("sound.mjs")}\nreturn {makeSound}})();`).replace("/*SAVE*/", () => `const {packGalaxy,unpackGalaxy,upgradeGalaxy,packRun,unpackRun}=(()=>{\n${inline("save.mjs")}\nreturn {packGalaxy,unpackGalaxy,upgradeGalaxy,packRun,unpackRun}})();`));
console.log(`Built prototype/crown/${out}`);
