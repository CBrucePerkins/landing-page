// npm run i18n:check
//
// Checks the site's text files (messages/<locale>.json):
//  - every message is valid ICU syntax;
//  - every language has exactly English's keys, with the same placeholders
//    and tags;
//  - no message has an apostrophe straight before a placeholder ('{name}'),
//    which ICU reads as an escape.
// Exits with 1 when something is wrong.
import fs from "node:fs";
import path from "node:path";
import { IntlMessageFormat } from "intl-messageformat";

const dir = path.join(process.cwd(), "messages");
const problems = [];
const flatten = (node, prefix = "", out = new Map()) => {
  for (const [k, v] of Object.entries(node)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (typeof v === "string") out.set(key, v);
    else flatten(v, key, out);
  }
  return out;
};
const shape = (ast, out = new Set()) => {
  for (const el of ast) {
    if (el.type === 0 || el.type === 7) continue;
    if (el.type === 8) {
      out.add(`<${el.value}>`);
      shape(el.children, out);
      continue;
    }
    out.add(el.value);
    if (el.options) for (const opt of Object.values(el.options)) shape(opt.value, out);
  }
  return out;
};
const parse = (lang, key, message) => {
  if (/'\{/.test(message)) problems.push(`${lang}: ${key}: apostrophe before a placeholder`);
  try {
    return [...shape(new IntlMessageFormat(message, lang).getAst())].sort().join(", ");
  } catch (e) {
    problems.push(`${lang}: ${key}: not a valid message (${e.message})`);
    return null;
  }
};

const load = (lang) => flatten(JSON.parse(fs.readFileSync(path.join(dir, `${lang}.json`), "utf8")));
const english = load("en");
const shapes = new Map([...english].map(([k, m]) => [k, parse("en", k, m)]));
for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "en.json")) {
  const lang = file.slice(0, -5);
  const other = load(lang);
  for (const [key, message] of other) {
    if (!english.has(key)) {
      problems.push(`${lang}: ${key}: not in English`);
      continue;
    }
    const got = parse(lang, key, message);
    const want = shapes.get(key);
    if (got !== null && want !== null && got !== want) problems.push(`${lang}: ${key}: placeholders ${got || "none"}, English has ${want || "none"}`);
    if (lang !== "en" && message === english.get(key) && /[a-z]{4}/.test(message) && !/^[{<]/.test(message)) {
      // Same as English: fine for names and short terms, worth a look for sentences.
      if (message.split(" ").length > 3) console.log(`${lang}: ${key}: same as English`);
    }
  }
  for (const key of english.keys()) if (!other.has(key)) problems.push(`${lang}: ${key}: missing`);
}
console.log(`English: ${english.size} messages.`);
if (problems.length) {
  console.log(`\n${problems.length} problem${problems.length === 1 ? "" : "s"}:`);
  for (const p of problems) console.log(`  ${p}`);
  process.exit(1);
}
console.log("No problems.");
