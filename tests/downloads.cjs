const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const source = fs.readFileSync('assets/js/downloads.js', 'utf8');
const cache = new Map();
async function run(offline, invalid) {
  const nodes = {};
  const document = {
    documentElement: {dataset: {}},
    querySelector: () => true,
    querySelectorAll(selector) {
      const key = selector.split('"')[1];
      return [nodes[key] ||= {}];
    }
  };
  vm.runInNewContext(source, {
    document,
    localStorage: {getItem:key=>cache.get(key), setItem:(k,v)=>cache.set(k,v)},
    async fetch(url) {
      if (offline) throw Error('offline');
      const app = url.includes('/agenda/') ? 'agenda' : 'meead';
      return {ok:true,json:async()=>({
        tag:'v2.3.4', name:invalid?'debug.apk':app+'-2.3.4.apk', size:4718592,
        published:'2026-12-27T23:00:00Z', digest:'sha256:'+'a'.repeat(64)
      })};
    }
  });
  await new Promise(resolve=>setImmediate(resolve));
  for (const app of ['agenda','meead']) {
    assert.equal(nodes[app+'-version'].textContent,'٢٫٣٫٤');
    assert.equal(nodes[app+'-size'].textContent,'٤٫٥٠');
    assert.equal(nodes[app+'-date'].textContent,'٢٨ ديسمبر ٢٠٢٦');
    assert.equal(nodes[app+'-download'].href,'/dl/'+app,'the download link must stay on the counted path');
    assert.equal(document.documentElement.dataset[app+'Release'],offline||invalid?undefined:'v2.3.4');
  }
}
run(false,false).then(()=>run(true,false)).then(()=>run(false,true));
