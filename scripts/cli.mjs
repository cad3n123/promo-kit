#!/usr/bin/env node
// npx github:cad3n123/promo-kit validate public/promo.json
// npx github:cad3n123/promo-kit validate https://example.com/promo.json
// Prints what's wrong (if anything) and exits 1 when it isn't valid.
import { readFile } from "node:fs/promises";
import { promoProblems } from "../src/validate.js";

const [command, target] = process.argv.slice(2);
if (command !== "validate" || !target) {
  console.error("Usage: promo-kit validate <promo.json file or https:// address>");
  process.exit(2);
}

let text;
try {
  text = /^https?:\/\//.test(target) ? await (await fetch(target)).text() : await readFile(target, "utf8");
} catch (err) {
  console.error(`Couldn't read ${target}: ${err.message}`);
  process.exit(1);
}
let promo;
try {
  promo = JSON.parse(text);
} catch {
  console.error(`${target} isn't valid JSON.`);
  process.exit(1);
}
const problems = promoProblems(promo);
if (problems.length) {
  console.error(`${target}:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
console.log(`${target} is a valid promo.json.`);
