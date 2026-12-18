// The Cold-Email Subject Line Formula — make.fun program/v1.
// One reusable fill-in formula plus one filled example, under 40
// words total: a name, one specific detail the sender actually
// saw, one small fix, and a day. Specificity is the whole pitch —
// a busy stranger opens proof, not praise. Deterministic output.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const ENTRY = [
  'Formula: [Name], saw [specific detail] — [one small fix] by [day]?',
  'Example: Maya, saw checkout drop 31% at payment — one fix by Friday?',
].join('\n');

function fail(message: string): never {
  console.error(`gate fail: ${message}`);
  process.exit(1);
}

function checkEntry(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 280) fail(`entry is ${chars} characters, gate is 1..280`);
  if (text.trim().length === 0) fail('entry must not be blank');
  if (/[\u0000-\u001f\u007f]/.test(text.replaceAll('\n', ''))) {
    fail('entry contains control characters');
  }
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words >= 40) fail(`entry is ${words} words, brief wants under 40`);
  const lines = text.split('\n');
  if (lines.length !== 2) fail(`entry must be formula + example, got ${lines.length} lines`);
  // Four fill-in slots, in order, each one obvious to reuse.
  const slots = ['[Name]', '[specific detail]', '[one small fix]', '[day]'];
  let at = -1;
  for (const slot of slots) {
    const found = lines[0].indexOf(slot);
    if (found < 0) fail(`formula is missing slot: ${slot}`);
    if (found <= at) fail(`formula slot out of order: ${slot}`);
    at = found;
  }
  // The filled example follows the formula exactly: name, saw +
  // concrete detail with a number, one fix, a named day, question.
  if (!lines[1].startsWith('Example: Maya, saw ')) fail('example must open with name + saw');
  if (!/31%/.test(lines[1])) fail('example detail must carry a concrete number');
  if (!lines[1].includes(' — one fix by Friday?')) fail('example must end fix + day + ?');
  if (/\[|\]/.test(lines[1])) fail('example must be filled, no brackets left');
  return chars;
}

mkdirSync(OUTPUT_DIR, { recursive: true });
const outPath = join(OUTPUT_DIR, 'entry.txt');
writeFileSync(outPath, ENTRY + '\n', 'utf8');

const written = readFileSync(outPath, 'utf8');
if (!written.endsWith('\n')) fail('entry.txt must end with a newline');
const text = written.slice(0, -1);
const chars = checkEntry(text);
console.log(`entry.txt written: ${chars}/280 characters`);
console.log(text);
