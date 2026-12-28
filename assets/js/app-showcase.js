(() => {
  'use strict';
  const page = document.querySelector('.showcase');
  if (!page) return;
  const gallery = page.querySelector('.gallery');
  const screens = JSON.parse(gallery.dataset.screens);
  const phones = gallery.querySelectorAll('.phone');
  const arrows = gallery.querySelectorAll('.controls button');
  const dialog = page.querySelector('dialog');
  const counter = gallery.querySelector('.caption b');
  const label = document.createElement('span');
  counter.parentNode.replaceChildren(counter, label);
  const ar = new Intl.NumberFormat('ar-EG');
  let current = 0;

  function step(delta) {
    const count = screens.length;
    current = (current + delta + count) % count;
    phones.forEach((phone, index) => {
      const offset = [-1, 1, 0][index];
      const [src, title] = screens[(current + offset + count) % count];
      const img = phone.querySelector('img');
      img.src = src;
      img.alt = title;
      phone.setAttribute('aria-label', offset ? title : 'تكبير ' + title);
    });
    counter.textContent = ar.format(current + 1) + ' / ' + ar.format(count);
    label.textContent = screens[current][1];
  }

  function zoom() {
    const img = dialog.querySelector('img');
    [img.src, img.alt] = screens[current];
    dialog.showModal();
  }

  phones[0].addEventListener('click', () => step(-1));
  phones[1].addEventListener('click', () => step(1));
  arrows[0].addEventListener('click', () => step(-1));
  arrows[1].addEventListener('click', () => step(1));
  phones[2].addEventListener('click', zoom);
  page.querySelector('[data-zoom]').addEventListener('click', zoom);
  dialog.addEventListener('click', () => dialog.close());
  gallery.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') step(1);
    if (event.key === 'ArrowRight') step(-1);
  });
  step(0);
})();
