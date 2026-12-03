const { Transform } = require('node:stream');
const { StringDecoder } = require('node:string_decoder');

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function makeFilter(words) {
  const list = [...new Set(words.map((w) => w.trim()).filter(Boolean))];
  if (!list.length) return (text) => text;
  list.sort((a, b) => b.length - a.length);
  // Whole words only (Unicode letters/digits), plus one trailing space so "de kat" becomes "kat".
  const re = new RegExp(`(?<![\\p{L}\\p{N}_'-])(?:${list.map(escape).join('|')})(?![\\p{L}\\p{N}_'-])[ \\t]?`, 'giu');
  return (text) => text.replace(re, '');
}

// Line-buffered so words are never split across chunks; idle partial lines (prompts, progress) flush after 100ms.
function filterStream(filter) {
  const decoder = new StringDecoder('utf8');
  let buf = '';
  let timer = null;
  const stream = new Transform({
    transform(chunk, _enc, done) {
      buf += decoder.write(chunk);
      const cut = buf.lastIndexOf('\n') + 1;
      if (cut) {
        this.push(filter(buf.slice(0, cut)));
        buf = buf.slice(cut);
      }
      clearTimeout(timer);
      if (buf) timer = setTimeout(() => { this.push(filter(buf)); buf = ''; }, 100);
      done();
    },
    flush(done) {
      clearTimeout(timer);
      buf += decoder.end();
      if (buf) this.push(filter(buf));
      done();
    },
  });
  return stream;
}

module.exports = { makeFilter, filterStream };
