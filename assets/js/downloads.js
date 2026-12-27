(() => {
  'use strict';
  const apps = { agenda: 'agenda', meead: 'Egyptian-Legal-Deadlines-Calculator' };
  const ar = n => String(n).replace(/[0-9.]/g, ch => ch === '.' ? '٫' : '٠١٢٣٤٥٦٧٨٩'[ch]);
  const months = 'يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' ');

  function render(app, repo, {tag, published, name, size, digest}) {
    if (!/^v?\d+\.\d+\.\d+$/.test(tag) || !Number.isSafeInteger(size) || size <= 0) return false;
    const version = tag.replace(/^v/, '');
    const apk = new RegExp('^' + app + '[-_]v?' + version.replaceAll('.', '\\.') + '(?:[-_]release)?\\.apk$', 'i');
    if (!apk.test(name) || (app === 'agenda' && !/^sha256:[a-f0-9]{64}$/.test(digest))) return false;
    const stamp = new Date(published);
    if (!Number.isFinite(stamp.getTime())) return false;
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Africa/Cairo', day: 'numeric', month: 'numeric', year: 'numeric'
    }).formatToParts(stamp);
    const part = key => Number(parts.find(p => p.type === key).value);
    const base = 'https://github.com/matef-hub/' + repo + '/releases/';
    const mb = size / 1048576;
    const values = {
      version: ar(version), size: ar(mb.toFixed(mb < 10 ? 2 : 1)),
      date: ar(part('day')) + ' ' + months[part('month') - 1] + ' ' + ar(part('year')),
      download: base + 'download/' + tag + '/' + name,
      release: base + 'tag/' + tag, sha256: (digest || '').slice(7)
    };
    for (const [key, value] of Object.entries(values)) {
      document.querySelectorAll('[data-apk="' + app + '-' + key + '"]').forEach(node => {
        if (key === 'download' || key === 'release') node.href = value;
        else node.textContent = value;
      });
    }
    return true;
  }

  async function update(app, repo) {
    if (!document.querySelector('[data-apk="' + app + '-version"], [data-apk="' + app + '-download"]')) return;
    const key = 'ateflaw-apk-' + app;
    try {
      const saved = localStorage.getItem(key);
      if (saved) render(app, repo, JSON.parse(saved));
    } catch { /* Static HTML is always available. */ }
    try {
      const url = 'https://raw.githubusercontent.com/matef-hub/' + repo +
        '/ateflaw-download/download.json?t=' + Date.now();
      const response = await fetch(url, {cache: 'no-store', referrerPolicy: 'no-referrer', credentials: 'omit'});
      if (!response.ok) return;
      const data = await response.json();
      if (render(app, repo, data)) {
        document.documentElement.dataset[app + "Release"] = data.tag;
        localStorage.setItem(key, JSON.stringify(data));
      }
    } catch { /* Keep the last working link on network or storage errors. */ }
  }
  for (const [app, repo] of Object.entries(apps)) update(app, repo);
})();
