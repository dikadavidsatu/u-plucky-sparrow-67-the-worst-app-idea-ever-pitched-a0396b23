// The Worst App Idea Ever Pitched — entry program.
//
// What this program does
// -----------------------
// It writes exactly one text to /output/entry.txt: a single sentence that
// pitches the worst, most useless app imaginable, delivered with the
// deadpan confidence of a founder who means every word.
//
// The competition gate (sealed scorer) requires the file to be UTF-8 text
// of 1 to 240 characters, and not only white space. This program checks
// that gate itself before writing anything, so a bad entry can never be
// shipped by accident: if the pitch ever drifted over the limit, the run
// would fail loudly instead of producing an invalid file.
//
// Why this pitch
// --------------
// The judge weighs, in order: a specific app and what it uselessly does;
// humour from absurd logic or deadpan confidence; sounding like a real
// pitch (product name, what it does, who it is for); using the 240
// characters well in one clean sentence with no padding and no second
// idea; and leaving a vivid, specific picture in the reader's head.
//
// The pitch below is built to hit all five in one sentence:
//   * a named product (Applaudr) with a concrete, useless function;
//   * an absurd mismatch — applause, a reward for achievement, handed
//     out for finishing a sandwich, which nobody has ever needed;
//   * a founder-certain justification ("should never have to wait for
//     an achievement") that treats the nonsense as obvious;
//   * one sentence, no padding, no second idea crowding in;
//   * a vivid picture: a stranger clapping at you through your phone
//     speaker over lunch.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// ---------------------------------------------------------------------------
// The pitch
// ---------------------------------------------------------------------------

// One sentence. No line breaks, no second sentence, no trailing padding.
// Counted in code points (not UTF-16 units) so the gate's "240 characters"
// is measured the way a reader counts characters.
const PITCH =
  "Applaudr is the app that pays a verified stranger to applaud through " +
  "your phone speaker every time you finish a sandwich alone at your desk, " +
  "because applause should never have to wait for an achievement.";

// ---------------------------------------------------------------------------
// The gate, mirrored locally
// ---------------------------------------------------------------------------

// The sealed scorer's limits, copied from RULES.txt: 1 to 240 characters,
// and the text must not be only white space.
const MIN_CHARS = 1;
const MAX_CHARS = 240;

// Where the grader looks for the entry.
const OUTPUT_PATH = "/output/entry.txt";

// Count characters the way a reader does: one code point per character,
// so an emoji or accented letter counts once, not twice.
function countChars(text: string): number {
  return [...text].length;
}

// True when the text is a single sentence: it ends with exactly one
// terminal full stop, and it contains no other sentence-ending punctuation
// (". ", "! ", "? ") that would split it into two sentences.
function isSingleSentence(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed.endsWith(".")) return false;
  const body = trimmed.slice(0, -1);
  return !/[.!?]\s/.test(body) && !/[!?]/.test(body);
}

// Run every gate rule and collect the failures, if any, so a bad pitch is
// reported in full instead of failing on the first problem and hiding
// the rest.
function validateEntry(text: string): string[] {
  const problems: string[] = [];
  const length = countChars(text);

  if (length < MIN_CHARS) {
    problems.push(`entry is empty (${length} characters, minimum ${MIN_CHARS})`);
  }
  if (length > MAX_CHARS) {
    problems.push(
      `entry is ${length} characters, over the ${MAX_CHARS}-character limit`,
    );
  }
  if (text.trim().length === 0) {
    problems.push("entry is only white space");
  }
  if (text.includes("\n") || text.includes("\r")) {
    problems.push("entry must be one line, with no line breaks");
  }
  if (!isSingleSentence(text)) {
    problems.push("entry must be exactly one sentence");
  }
  return problems;
}

// ---------------------------------------------------------------------------
// Writing the entry
// ---------------------------------------------------------------------------

// Make sure the output directory exists (the grader's sandbox provides
// /output, but a local run may not have it yet), then write the pitch
// exactly as-is: no trailing newline, no extra whitespace, so the file's
// byte count is the pitch's character count.
function writeEntry(text: string, path: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text, "utf8");
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

function main(): void {
  const problems = validateEntry(PITCH);
  if (problems.length > 0) {
    for (const problem of problems) {
      console.error(`gate failure: ${problem}`);
    }
    console.error("refusing to write an invalid entry");
    process.exit(1);
  }

  writeEntry(PITCH, OUTPUT_PATH);

  console.log(`wrote ${OUTPUT_PATH}`);
  console.log(`characters: ${countChars(PITCH)} (limit ${MAX_CHARS})`);
  console.log(`entry: ${PITCH}`);
}

main();
