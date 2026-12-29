/**
 * ateflaw.com — download counter.
 *
 * /dl/meead and /dl/agenda count one click in Workers KV, then redirect to the
 * APK of the current stable release on GitHub. /dl/stats returns the totals.
 * Every other request is served from the site's static assets.
 */

const APPS = {
  meead: {
    repo: 'Egyptian-Legal-Deadlines-Calculator',
    fallback: 'https://github.com/matef-hub/Egyptian-Legal-Deadlines-Calculator/releases/download/v1.1.6/meead-1.1.6.apk',
  },
  agenda: {
    repo: 'agenda',
    fallback: 'https://github.com/matef-hub/agenda/releases/download/v1.3.1/agenda-1.3.1.apk',
  },
};

// Clicks from these are not counted: a person clicking the button is.
const BOTS = /bot|crawl|spider|slurp|preview|facebookexternalhit|python-requests|curl|wget|headless/i;
const TARGET_TTL = 300; // seconds the current APK address stays cached

async function currentApk(app, ctx) {
  const { repo, fallback } = APPS[app];
  const cache = caches.default;
  const cacheKey = new Request(`https://ateflaw.com/__dl-target/${app}`, { method: 'GET' });
  const cached = await cache.match(cacheKey);
  if (cached) return cached.text();

  let url = fallback;
  try {
    const res = await fetch(`https://raw.githubusercontent.com/matef-hub/${repo}/ateflaw-download/download.json`, {
      cf: { cacheTtl: TARGET_TTL, cacheEverything: true },
    });
    if (res.ok) {
      const { tag, name } = await res.json();
      if (typeof tag === 'string' && typeof name === 'string'
        && /^v?\d+\.\d+\.\d+$/.test(tag) && name.startsWith(`${app}-`)) {
        url = `https://github.com/matef-hub/${repo}/releases/download/${tag}/${name}`;
      }
    }
  } catch (error) {
    // Keep the pinned fallback link.
  }

  ctx.waitUntil(cache.put(cacheKey, new Response(url, {
    headers: { 'cache-control': `max-age=${TARGET_TTL}` },
  })));
  return url;
}

function parse(raw) {
  if (!raw) return { count: 0, last: null };
  try {
    const entry = JSON.parse(raw);
    return { count: Number(entry.count) || 0, last: entry.last || null };
  } catch (error) {
    return { count: Number(raw) || 0, last: null };
  }
}

async function count(env, app) {
  const key = `clicks:${app}`;
  const entry = parse(await env.DL.get(key));
  entry.count += 1;
  entry.last = new Date().toISOString();
  await env.DL.put(key, JSON.stringify(entry));
}

const json = (body, status = 200) => new Response(`${JSON.stringify(body, null, 2)}\n`, {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-robots-tag': 'noindex',
  },
});

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);

    if (pathname === '/dl/stats') {
      const out = {};
      for (const app of Object.keys(APPS)) out[app] = parse(await env.DL.get(`clicks:${app}`));
      return json(out);
    }

    const match = /^\/dl\/([a-z]+)\/?$/.exec(pathname);
    if (!match) return env.ASSETS.fetch(request);

    const app = match[1];
    if (!APPS[app]) return json({ error: 'unknown app' }, 404);

    const userAgent = request.headers.get('user-agent') || '';
    if (request.method === 'GET' && !BOTS.test(userAgent)) {
      ctx.waitUntil(count(env, app).catch(() => {}));
    }

    return new Response(null, {
      status: 302,
      headers: {
        location: await currentApk(app, ctx),
        'cache-control': 'no-store',
        'x-robots-tag': 'noindex',
      },
    });
  },
};
