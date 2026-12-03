const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DEFAULTS = require('./default-words.json');
const FILE = path.join(os.homedir(), '.hush', 'words.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch {
    return [...new Set(DEFAULTS)];
  }
}

function save(words) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(words, null, 2) + '\n');
}

function add(word) {
  const words = load();
  const w = word.toLowerCase();
  if (words.includes(w)) return false;
  save([...words, w]);
  return true;
}

function remove(word) {
  const words = load();
  const w = word.toLowerCase();
  if (!words.includes(w)) return false;
  save(words.filter((x) => x !== w));
  return true;
}

function reset() {
  save([...new Set(DEFAULTS)]);
}

module.exports = { load, add, remove, reset, FILE };
