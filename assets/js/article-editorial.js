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

  // A legal number is never an animation intermediate. Animate emphasis,
  // while the exact Arabic-Indic numeral remains visible and readable.
  if (immersive && 'IntersectionObserver' in window && !reduce.matches) {
    const metricObserver = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        metricObserver.unobserve(entry.target);
        if (!reduce.matches) entry.target.classList.add('metric-emphasis');
      }
    }, {threshold:.65});
    for (const node of immersive.querySelectorAll('[data-count-to]')) metricObserver.observe(node);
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
