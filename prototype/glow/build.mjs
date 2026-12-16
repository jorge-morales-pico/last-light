// The look, on top of the "Wider" rules, so a rule change there reaches both.
// Run:  node prototype/glow/build.mjs
import { readFileSync, writeFileSync } from "node:fs";
const at = (p) => new URL(p, import.meta.url);
const rules = readFileSync(at("../wider/rules.mjs"), "utf8").replace(/^export /gm, "");
const page = readFileSync(at("template.html"), "utf8");
writeFileSync(at("index.html"), page.replace("/*RULES*/", () => rules));
console.log("Built prototype/glow/index.html");
