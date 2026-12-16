// Puts the rules into the page, so both always match.
// Run:  node prototype/real-time/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const rules = readFileSync(at("rules.mjs"), "utf8").replace(/^export /gm, "");
const page = readFileSync(at("template.html"), "utf8");
writeFileSync(at("index.html"), page.replace("/*RULES*/", () => rules));
console.log("Built prototype/real-time/index.html");
