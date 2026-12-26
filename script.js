// ATEFLAW — تفاعلات الموقع
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const OFFICE_WHATSAPP = '201019393666';
const OFFICE_EMAIL = 'moateflaw@gmail.com';

/* أرقام عربية-هندية: لا أرقام لاتينية في نصوص الواجهة */
const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
const toArabic = value => String(value).replace(/[0-9]/g, d => AR_DIGITS[+d]);

/* 1. شريط تقدم القراءة + ظل الهيدر + تتبع القسم النشط */
const header = $('#header');
const progressEl = $('#progress');
const navLinks = $$('#site-menu a');
const trackedSections = navLinks
  .map(a => {
    const href = a.getAttribute('href') || '';
    if (!href.startsWith('#')) return null; // روابط الأقسام في صفحات أخرى
    const target = $(href);
    return target ? { link: a, target } : null;
  })
  .filter(Boolean);

function onScroll() {
  const h = document.documentElement;
  const maxScroll = h.scrollHeight - h.clientHeight;
  const pct = maxScroll > 0 ? (h.scrollTop / maxScroll) * 100 : 0;
  if (progressEl) progressEl.style.width = pct + '%';
  if (header) header.classList.toggle('scrolled', h.scrollTop > 16);

  const marker = scrollY + 150;
  /* القسم النشط هو أقرب قسم بدأ فعلاً، بترتيب الصفحة لا بترتيب القائمة */
  let activeItem = null;
  for (const item of trackedSections) {
    if (item.target.offsetTop <= marker && (!activeItem || item.target.offsetTop >= activeItem.target.offsetTop)) {
      activeItem = item;
    }
  }
  if (!activeItem) activeItem = trackedSections[0];
  /* في الصفحات الداخلية لا توجد أقسام متتبعة: نترك التحديد المكتوب في الصفحة كما هو */
  const trackedLinks = new Set(trackedSections.map(item => item.link));
  navLinks.forEach(a => {
    if (!trackedLinks.has(a)) return;
    const isCurrent = !!(activeItem && a === activeItem.link);
    a.classList.toggle('active', isCurrent);
    if (isCurrent) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* 2. قائمة الموبايل */
const burger = $('#burger');
const siteMenu = $('#site-menu');
function setMenuOpen(open) {
  if (!burger || !siteMenu) return;
  siteMenu.classList.toggle('open', open);
  burger.setAttribute('aria-expanded', String(open));
}
if (burger && siteMenu) {
  burger.addEventListener('click', () => {
    setMenuOpen(!siteMenu.classList.contains('open'));
  });
  navLinks.forEach(a => a.addEventListener('click', () => setMenuOpen(false)));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && siteMenu.classList.contains('open')) {
      setMenuOpen(false);
      burger.focus();
    }
  });
  document.addEventListener('click', e => {
    if (siteMenu.classList.contains('open') && !siteMenu.contains(e.target) && !burger.contains(e.target)) {
      setMenuOpen(false);
    }
  });
}

/* 3. ظهور العناصر أسفل الشاشة مع التمرير */
const reveals = $$('.reveal');
if ('IntersectionObserver' in window && !reduceMotion) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.04, rootMargin: '0px 0px 80px 0px' });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('in'));
}

/* 4. عدّاد الخبرة */
const counters = $$('[data-count]');
if ('IntersectionObserver' in window && !reduceMotion) {
  const cio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const end = Number(el.dataset.count) || 16;
      const t0 = performance.now();
      (function tick(t) {
        const k = Math.min((t - t0) / 1000, 1);
        el.textContent = toArabic(Math.round(end * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
        else el.textContent = toArabic(end);
      })(t0);
      cio.unobserve(el);
    });
  }, { threshold: 0.4 });
  counters.forEach(el => cio.observe(el));
}

/* 5. عرض جميع الخدمات الإضافية */
const toggleServicesBtn = $('#toggleAllServices');
const moreServices = $('#moreServices');
if (toggleServicesBtn && moreServices) {
  toggleServicesBtn.addEventListener('click', () => {
    const isHidden = moreServices.hidden;
    moreServices.hidden = !isHidden;
    toggleServicesBtn.setAttribute('aria-expanded', String(isHidden));
    toggleServicesBtn.textContent = isHidden ? 'إخفاء الخدمات الإضافية ↑' : '← عرض جميع الخدمات';
  });
}

/* 6. النوافذ الحوارية الأصلية (<dialog>) */
const bookModal = $('#bookModal');
const serviceModal = $('#serviceModal');
const dialogs = $$('dialog.modal');

function closeAllDialogs() {
  dialogs.forEach(d => {
    if (d.open) d.close();
  });
}

/* تلاشٍ أسفل منطقة الحقول يظهر فقط عندما يكون هناك المزيد للتمرير */
function syncModalScroll(dlg) {
  if (!dlg) return;
  const scroller = dlg.querySelector('.modal-fields') || dlg.querySelector('.service-list');
  const card = dlg.querySelector('.modal-card');
  if (!scroller || !card) return;
  const more = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight > 2;
  card.classList.toggle('has-more', more);
}

function openDialog(dlg) {
  if (!dlg) return;
  closeAllDialogs();
  if (typeof dlg.showModal === 'function') {
    dlg.showModal();
  } else {
    dlg.setAttribute('open', '');
  }
  const scroller = dlg.querySelector('.modal-fields') || dlg.querySelector('.service-list');
  if (scroller && !scroller.dataset.scrollBound) {
    scroller.dataset.scrollBound = '1';
    scroller.addEventListener('scroll', () => syncModalScroll(dlg), { passive: true });
  }
  syncModalScroll(dlg);
  requestAnimationFrame(() => syncModalScroll(dlg));
}

window.addEventListener('resize', () => dialogs.forEach(d => { if (d.open) syncModalScroll(d); }));

/* fallback للمتصفحات التي لا تدعم closedby="any" */
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dlg) => {
    const card = dlg.querySelector('.modal-card') || dlg;
    const r = card.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  dialogs.forEach(dlg => {
    let downOut = false;
    dlg.addEventListener('pointerdown', e => { downOut = isOutside(e, dlg); });
    dlg.addEventListener('pointerup', e => { if (downOut && isOutside(e, dlg)) dlg.close(); });
  });
}

$$('[data-book]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (btn.dataset.channel === 'whatsapp' && $('#bookType')) {
      $('#bookType').value = 'أونلاين';
    }
    const ok = $('#formOk');
    if (ok) ok.hidden = true;
    openDialog(bookModal);
  });
});

$$('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => {
    const dlg = btn.closest('dialog');
    if (dlg) dlg.close();
  });
});

/* 7. نموذج حجز الاستشارة (بريد أو واتساب) */
const bookForm = $('#bookForm');
function composeRequest() {
  const f = new FormData(bookForm);
  return [
    'طلب استشارة قانونية',
    'الاسم: ' + (f.get('name') || ''),
    'الهاتف: ' + (f.get('phone') || ''),
    'الموضوع: ' + (f.get('topic') || ''),
    'نوع الاستشارة: ' + (f.get('type') || ''),
    'الموعد المفضل: ' + (f.get('when') || ''),
    'الملخص: ' + (f.get('summary') || '')
  ].join('\n');
}

if (bookForm) {
  /* النموذج لا يُرسل بأي طريقة تقليدية: لا method ولا action، والحدث يُلغى دائمًا. */
  bookForm.addEventListener('submit', e => e.preventDefault());

  function sendByMail() {
    if (!bookForm.reportValidity()) return;
    const body = composeRequest();
    location.href = 'mailto:' + OFFICE_EMAIL +
      '?subject=' + encodeURIComponent('طلب استشارة قانونية') +
      '&body=' + encodeURIComponent(body);
    const ok = $('#formOk');
    ok.hidden = false;
    ok.textContent = 'فتحنا برنامج البريد ورسالة الطلب جاهزة — أرسلها لتصل إلى المكتب.';
  }

  $('#mailSend')?.addEventListener('click', sendByMail);

  /* Enter يعمل كإرسال في الحقول، ولا يعمل داخل مساحة الملخص */
  bookForm.addEventListener('keydown', e => {
    if (e.key !== 'Enter') return;
    const t = e.target;
    if (!t || t.tagName === 'TEXTAREA' || t.tagName === 'BUTTON') return;
    e.preventDefault();
    sendByMail();
  });

  $('#waSend')?.addEventListener('click', () => {
    if (!bookForm.reportValidity()) return;
    const msg = composeRequest();
    window.open('https://wa.me/' + OFFICE_WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    const ok = $('#formOk');
    ok.hidden = false;
    ok.textContent = 'فتحنا واتساب المكتب والرسالة جاهزة — أرسلها لتصل إلينا.';
  });
}

/* 8. تفاصيل الخدمات */
const SERVICES = {
  companies: [
    'تأسيس الشركات',
    [
      'اختيار الشكل القانوني المناسب لنشاطك',
      'صياغة عقد التأسيس والنظام الأساسي',
      'القيد بالسجل التجاري واستخراج البطاقة الضريبية',
      'الحوكمة واللوائح الداخلية بعد التأسيس',
      'الامتثال الدوري وتعديلات عقود الشركات'
    ]
  ],
  contracts: [
    'نظم العقود',
    [
      'صياغة العقود التجارية والمدنية والعقارية',
      'مراجعة العقود قبل التوقيع وتحديد المخاطر',
      'عقود المقاولات والمستخلصات وخطابات الضمان',
      'عقود العمل والشراكة والوكالات',
      'إدارة دورة حياة العقد وتجديده'
    ]
  ],
  disputes: [
    'النزاعات التجارية',
    [
      'دراسة ملف النزاع من أوراقه قبل أي إجراء',
      'التمثيل أمام المحاكم الاقتصادية والمدنية',
      'التحكيم التجاري وتنفيذ أحكامه',
      'منازعات الشركاء والتعويضات',
      'التسويات الودية وصياغة اتفاقاتها'
    ]
  ],
  governance: [
    'الحوكمة واللوائح الداخلية',
    [
      'لوائح داخلية وسياسات امتثال للشركات',
      'تنظيم علاقات الشركاء ومجالس الإدارة',
      'سياسات الموارد البشرية والجزاءات',
      'إدارة التعارضات والمخاطر القانونية'
    ]
  ],
  civil: [
    'القضايا المدنية',
    [
      'منازعات الملكية والحيازة والعقارات',
      'دعاوى التعويض والمسؤولية المدنية',
      'منازعات الكفالة والمديونيات البنكية',
      'الطعون والاستئنافات والتنفيذ'
    ]
  ]
};

$$('[data-service]').forEach(btn => {
  btn.addEventListener('click', () => {
    const entry = SERVICES[btn.dataset.service];
    if (!entry) return;
    const [title, items] = entry;
    $('#serviceTitle').textContent = title;
    $('#serviceList').innerHTML = items.map(i => `<li>${i}</li>`).join('');
    openDialog(serviceModal);
  });
});

/* 9. تبويبات Smart Lawyer ولوحة المعاينة التفاعلية */
const DASH_VIEWS = {
  overview: {
    kpis: ['٢٤', '٦', '١٢', '١٨'],
    cases: [
      ['gold', 'قيد المراجعة', 'قضية مدنية — ١٠٢٤'],
      ['brown', 'جلسة ١٢', 'نزاع تجاري — ٩٨٧'],
      ['green', 'تم الانتهاء', 'صياغة عقد شراكة — ١٨']
    ],
    points: [[10,76],[49,64],[88,72],[127,50],[166,58],[205,40],[244,48],[283,26],[322,18]]
  },
  cases: {
    kpis: ['٢٤', '٩', '٧', '١٤'],
    cases: [
      ['gold', 'مرافعة', 'اقتصادية — ٨٣ لسنة ٣ق'],
      ['brown', 'خبراء', 'تعويض مدني — ١٠٤٢'],
      ['green', 'حكم نهائي', 'التماس إعادة نظر — ٢١٤']
    ],
    points: [[10,80],[49,68],[88,60],[127,54],[166,40],[205,44],[244,30],[283,22],[322,14]]
  },
  dates: {
    kpis: ['١٨', '٦', '٤', '١١'],
    cases: [
      ['gold', 'غدًا ٩ ص', 'جلسة استئناف — ٥١٢'],
      ['brown', 'بعد ٣ أيام', 'ميعاد طعن بالنقض — ٨٨'],
      ['green', 'تم التجديد', 'خطاب ضمان مقاولات — ٣٤']
    ],
    points: [[10,70],[49,74],[88,56],[127,62],[166,42],[205,34],[244,38],[283,20],[322,24]]
  },
  contracts: {
    kpis: ['١٥٨', '٤', '١٢', '١٨'],
    cases: [
      ['gold', 'قيد المراجعة', 'عقد مقاولات عامة — ٣٠٤'],
      ['brown', 'انتظار توقيع', 'ملحق توريد — ١٤٣'],
      ['green', 'معتمد', 'عقد تأسيس شركة — ٦٧']
    ],
    points: [[10,82],[49,70],[88,64],[127,46],[166,50],[205,32],[244,28],[283,18],[322,12]]
  },
  consults: {
    kpis: ['١٨', '٣', '٥', '١٨'],
    cases: [
      ['gold', 'أونلاين', 'استشارة هيكلة شركة — ٩٢'],
      ['brown', 'مراجعة ملف', 'نزاع عمالي — ٧٥'],
      ['green', 'مغلقة', 'مراجعة عقد بيع — ٦٤']
    ],
    points: [[10,74],[49,66],[88,58],[127,52],[166,46],[205,38],[244,32],[283,24],[322,16]]
  },
  settings: {
    kpis: ['٢٤', '٦', '١٢', '١٨'],
    cases: [
      ['green', 'مفعّل', 'تنبيهات المواعيد التلقائية'],
      ['green', 'مفعّل', 'أرشفة مشفرة للمستندات'],
      ['gold', 'تقرير شهري', 'ملخص الإدارة التنفيذية']
    ],
    points: [[10,68],[49,60],[88,56],[127,48],[166,44],[205,36],[244,30],[283,22],[322,14]]
  }
};

function updateDashboardView(key) {
  const data = DASH_VIEWS[key] || DASH_VIEWS.overview;
  $$('[data-kpi]').forEach((el, idx) => {
    if (data.kpis[idx] !== undefined) el.textContent = data.kpis[idx];
  });
  const listEl = $('#dashList');
  if (listEl) {
    listEl.innerHTML = data.cases
      .map(([chipCls, chipLabel, title]) =>
        `<li><b class="chip ${chipCls}">${chipLabel}</b><span class="dash-case-title">${title}</span></li>`
      )
      .join('');
  }
  const line = $('#dashLine');
  const area = $('#dashArea');
  const dots = $('#dashDots');
  if (line && area && dots) {
    const ptsStr = data.points.map(([x, y]) => `${x},${y}`).join(' ');
    line.setAttribute('points', ptsStr);
    area.setAttribute('points', `${ptsStr} 322,88 10,88`);
    dots.innerHTML = data.points
      .map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i === data.points.length - 1 ? 3.4 : 3}"/>`)
      .join('');
  }
}

const dashNavItems = $$('.dash-nav-item');
dashNavItems.forEach(item => {
  item.addEventListener('click', () => {
    dashNavItems.forEach(x => x.classList.remove('active'));
    item.classList.add('active');
    updateDashboardView(item.dataset.dash);
  });
});

const tabButtons = $$('[role="tab"]');
const tabPanels = $$('[role="tabpanel"]');
const TAB_TO_DASH = { files: 'contracts', dates: 'dates', reports: 'overview' };

function activateTab(tab, moveFocus = false) {
  tabButtons.forEach(t => {
    const selected = t === tab;
    t.setAttribute('aria-selected', String(selected));
    t.tabIndex = selected ? 0 : -1;
  });
  tabPanels.forEach(p => {
    p.hidden = p.getAttribute('aria-labelledby') !== tab.id;
  });
  const dashKey = TAB_TO_DASH[tab.dataset.tab] || 'overview';
  dashNavItems.forEach(x => x.classList.toggle('active', x.dataset.dash === dashKey));
  updateDashboardView(dashKey);
  if (moveFocus) tab.focus();
}

tabButtons.forEach((tab, idx) => {
  tab.addEventListener('click', () => activateTab(tab));
  tab.addEventListener('keydown', e => {
    let nextIdx = -1;
    // في RTL: السهم الأيمن يرجع للتبويب السابق (بداية التبويبات) والأيسر يتقدم
    if (e.key === 'ArrowLeft') nextIdx = (idx + 1) % tabButtons.length;
    else if (e.key === 'ArrowRight') nextIdx = (idx - 1 + tabButtons.length) % tabButtons.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = tabButtons.length - 1;
    if (nextIdx >= 0) {
      e.preventDefault();
      activateTab(tabButtons[nextIdx], true);
    }
  });
});

/* 10. تصفية المقالات */
const filters = $$('.filter');
const articleCards = $$('#articleGrid .article-card');
filters.forEach(f => {
  f.addEventListener('click', () => {
    filters.forEach(x => {
      const active = x === f;
      x.classList.toggle('active', active);
      x.setAttribute('aria-pressed', String(active));
    });
    const cat = f.dataset.filter;
    articleCards.forEach(c => {
      c.hidden = cat !== 'all' && c.dataset.cat !== cat;
    });
  });
});
