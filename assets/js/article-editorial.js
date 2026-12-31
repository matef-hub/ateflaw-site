/* Progressive enhancement only: all content and jump links are static HTML. */
(() => {
  const chapters = [...document.querySelectorAll('.article-chapter')];
  const links = [...document.querySelectorAll('.chapter-link')];
  if (!chapters.length || !links.length) return;
  let scheduled = false;
  const toc = document.querySelector('.article-chapters');
  const indicator = document.querySelector('.reading-state');
  const body = document.querySelector('.article-body');
  const immersive = document.querySelector('[data-presentation="immersive"]');
  const meter = immersive && immersive.querySelector('.reading-meter');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const small = matchMedia(immersive ? '(max-width: 999px)' : '(max-width: 760px)');
  if (toc && small.matches) toc.open = false;
  if ('IntersectionObserver' in window && !reduce.matches) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        entry.target.classList.add('editorial-arrive');
        observer.unobserve(entry.target);
      }
    }, {threshold:0.08});
    for (const card of document.querySelectorAll('.article-chapter,.article-insights')) observer.observe(card);
  }

  // Static final value remains available without JS; the animated copy is hidden
  // from assistive technology and the exact value is restored by the last frame.
  if (immersive && 'IntersectionObserver' in window && !reduce.matches) {
    const digitMap = '٠١٢٣٤٥٦٧٨٩';
    const arabic = value => String(value).replace(/[0-9]/g, digit => digitMap[Number(digit)]);
    const counterObserver = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        const node = entry.target;
        counterObserver.unobserve(node);
        const final = Number(node.dataset.countTo);
        if (!Number.isSafeInteger(final) || final < 1 || reduce.matches) continue;
        const staticText = node.textContent;
        const accessible = document.createElement('span');
        accessible.className = 'visually-hidden';
        accessible.textContent = staticText;
        const visual = document.createElement('span');
        visual.setAttribute('aria-hidden', 'true');
        visual.textContent = staticText;
        node.replaceChildren(accessible, visual);
        const started = performance.now();
        function tick(now) {
          if (reduce.matches || !node.isConnected || now - started >= 640) {
            node.textContent = staticText;
            return;
          }
          const progress = Math.max(0, Math.min(1, (now - started) / 640));
          visual.textContent = arabic(Math.max(1, Math.round(final * (1 - Math.pow(1-progress, 2)))));
          requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      }
    }, {threshold:.65});
    for (const node of immersive.querySelectorAll('[data-count-to]')) counterObserver.observe(node);
  }
  function refresh() {
    scheduled = false;
    const threshold = Math.min(180, window.innerHeight * .28);
    if (indicator && body) {
      const rect = body.getBoundingClientRect();
      const read = Math.max(0, Math.min(100, Math.round((threshold - rect.top) / Math.max(1,rect.height) * 100)));
      indicator.textContent = String(read).replace(/[0-9]/g, digit => '٠١٢٣٤٥٦٧٨٩'[Number(digit)]) + '٪ قراءة';
      if (meter) meter.style.setProperty('--article-read', read + '%');
    }
    let active = chapters[0];
    for (const section of chapters) {
      if (section.getBoundingClientRect().top <= threshold) active = section;
      else break;
    }
    for (const link of links) {
      if (link.hash === '#' + active.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  function schedule() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(refresh); }
  }
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  addEventListener('hashchange', schedule);
  refresh();
})();
