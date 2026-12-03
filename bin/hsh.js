#!/usr/bin/env node
const { spawn, spawnSync } = require('node:child_process');
const path = require('node:path');
const { makeFilter, filterStream } = require('../src/filter');
const words = require('../src/words');

const ROOT = path.join(__dirname, '..');
const [cmd, ...args] = process.argv.slice(2);

function help() {
  console.log(`hsh

  hsh run <command>
  hsh help
  hsh update
  hsh words add <word>
  hsh words remove <word>
  hsh words default`);
}

function run() {
  if (!args.length) return fail('Usage: hsh run <command>');
  const filter = makeFilter(words.load());
  const child = spawn(args.join(' '), { shell: true, stdio: ['inherit', 'pipe', 'pipe'] });
  child.stdout.pipe(filterStream(filter)).pipe(process.stdout);
  child.stderr.pipe(filterStream(filter)).pipe(process.stderr);
  child.on('error', (err) => fail(err.message));
  child.on('close', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
}

function update() {
  const pull = spawnSync('git', ['-C', ROOT, 'pull'], { stdio: 'inherit' });
  if (pull.status !== 0) return fail('git pull failed, not shutting down.');
  console.log('Shutting down in 5 seconds...');
  setTimeout(() => {
    const [bin, flags] = process.platform === 'win32' ? ['shutdown', ['/s', '/t', '0']] : ['shutdown', ['-h', 'now']];
    spawnSync(bin, flags, { stdio: 'inherit' });
  }, 5000);
}

function wordsCmd() {
  const [sub, word] = args;
  if (sub === 'default') {
    words.reset();
    return console.log('Word list reset to default.');
  }
  if ((sub === 'add' || sub === 'remove') && word) {
    const changed = words[sub](word);
    return console.log(changed ? `${sub === 'add' ? 'Added' : 'Removed'}: ${word}` : `No change: ${word}`);
  }
  fail('Usage: hsh words add|remove <word> | hsh words default');
}

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

const commands = { run, help, update, words: wordsCmd };
(commands[cmd] || help)();
