// ATEFLAW — تفاعلات الموقع
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const OFFICE_WA_USERNAME = '201019393666';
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

/* 3. حركة الظهور عند التمرير، مع ضمان ألا يبقى أي محتوى مخفيًا.
   بلا IntersectionObserver، أو مع تقليل الحركة، أو عند أي خطأ: يظهر كل شيء فورًا. */
document.documentElement.classList.add("reveal-ready");

const reveals = $$('.reveal');
const showAllReveals = () => reveals.forEach(el => el.classList.add('in'));

if (reveals.length) {
  if (!('IntersectionObserver' in window) || reduceMotion) {
    showAllReveals();
  } else {
    try {
      const revealIO = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (!e.isIntersecting) return;
          e.target.classList.add('in');
          revealIO.unobserve(e.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      reveals.forEach(el => revealIO.observe(el));

      /* شبكة أمان مستقلة عن المراقب: كل ما وصل إلى الشاشة أو تجاوزها يظهر */
      const sweepReveals = () => {
        const h = window.innerHeight || document.documentElement.clientHeight;
        reveals.forEach(el => {
          if (el.classList.contains('in')) return;
          if (el.getBoundingClientRect().top < h * 0.94) el.classList.add('in');
        });
      };
      let sweepRaf = 0;
      const queueSweep = () => {
        if (sweepRaf) return;
        sweepRaf = requestAnimationFrame(() => { sweepRaf = 0; sweepReveals(); });
      };
      addEventListener('scroll', queueSweep, { passive: true });
      addEventListener('resize', queueSweep);
      addEventListener('load', sweepReveals);
      sweepReveals();
      setTimeout(sweepReveals, 1200);
      /* خطأ برمجي غير متوقع بعد التحميل لا يترك محتوى مخفيًا */
      addEventListener('error', showAllReveals);
    } catch (err) {
      showAllReveals();
    }
  }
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

/* 6. النوافذ الحوارية الأصلية (<dialog>) */
const bookModal = $('#bookModal');
const serviceModal = $('#serviceModal');
const dialogs = $$('dialog.modal');

function closeDialog(dlg) { if (typeof dlg.close==='function') dlg.close(); else dlg.removeAttribute('open'); }
function closeAllDialogs() {
  dialogs.forEach(d => {
    if (d.open) closeDialog(d);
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
if (!('HTMLDialogElement' in window) || !('closedBy' in HTMLDialogElement.prototype)) {
  const isOutside = (e, dlg) => {
    const card = dlg.querySelector('.modal-card') || dlg;
    const r = card.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  dialogs.forEach(dlg => {
    let downOut = false;
    dlg.addEventListener('pointerdown', e => { downOut = isOutside(e, dlg); });
    dlg.addEventListener('pointerup', e => { if (downOut && isOutside(e, dlg)) closeDialog(dlg); });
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
    if (dlg) closeDialog(dlg);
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
    ok.textContent = 'حاول المتصفح فتح رسالة بريد مُعدّة. راجعها وأرسلها بنفسك؛ لم يُحجز موعد بعد.';
  }

  $('#mailSend')?.addEventListener('click', sendByMail);

  /* لا يُفتح البريد أو واتساب إلا بعد اختيار الزائر لطريقة التواصل. */

  $('#waSend')?.addEventListener('click', () => {
    if (!bookForm.reportValidity()) return;
    const msg = composeRequest();
    window.open('https://wa.me/' + OFFICE_WA_USERNAME + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    const ok = $('#formOk');
    ok.hidden = false;
    ok.textContent = 'حاول المتصفح فتح واتساب برسالة مُعدّة. راجعها وأرسلها بنفسك؛ لم يُحجز موعد بعد.';
  });
}

/* 8. تفاصيل الخدمات */
const SERVICES = {
  companies: [
    'تأسيس الشركات وإعادة هيكلتها',
    [
      'تأسيس شركات الأشخاص والأموال وشركات الشخص الواحد.',
      'صياغة عقود التأسيس والأنظمة الأساسية واتفاقيات الشركاء.',
      'تعديل نشاط الشركة وصلاحيات المديرين وزيادة رأس المال أو تخفيضه.',
      'تنظيم دخول شركاء جدد والتنازل عن الحصص والاتفاق على طريقة تقييمها.',
      'إعداد محاضر اجتماعات مجالس الإدارة والجمعيات العامة.',
      'مباشرة إجراءات حل الشركات وتصفيتها.',
    ]
  ],
  contracts: [
    'صياغة ومراجعة العقود',
    [
      'صياغة ومراجعة اتفاقيات عدم الإفصاح (NDA) وتحديد المعلومات السرية ومن يحق له الاطلاع عليها وأوجه استخدامها ومدة الالتزام بالسرية.',
      'صياغة عقود المقاولات ومقاولات الباطن وشروط صرف المستخلصات.',
      'مراجعة عقود التوريد والتوزيع والوكالة التجارية وشروط الحصرية والإنهاء.',
      'إعداد عقود العمل والاستشارات وتقديم الخدمات.',
      'مراجعة خطابات الضمان وشروط الإفراج عن المبالغ المحتجزة.',
      'إعداد ملحق تعديل الأسعار والمواعيد وإخطارات التنفيذ واتفاقات الإنهاء.',
    ]
  ],
  disputes: [
    'المنازعات التجارية والمصرفية',
    [
      'مباشرة المنازعات الناشئة عن عقود التسهيلات الائتمانية والكفالات المصرفية.',
      'المطالبة بقيمة التوريدات والأعمال المنفذة والدفاع في دعاوى المطالبة.',
      'التفاوض على جدولة المديونيات وصياغة اتفاقات التسوية.',
      'مباشرة منازعات الشركاء بشأن الإدارة وتوزيع الأرباح وتقدير قيمة الحصص.',
      'تمثيل الأطراف أمام هيئات التحكيم في المنازعات التجارية ودعاوى التعويض.',
      'استئناف الأحكام التجارية ومتابعة تنفيذها.',
    ]
  ],
  court: [
    'قضايا المحكمة الاقتصادية',
    [
      'بحث اختصاص المحكمة الاقتصادية بنظر النزاع.',
      'إعداد صحف الدعاوى ومذكرات الدفاع في المنازعات المصرفية.',
      'مراجعة كشوف الحساب وبيان المبالغ محل الاعتراض وأسباب الاعتراض عليها.',
      'مباشرة دعاوى التعويض عن أعمال المنافسة غير المشروعة.',
      'الحضور أمام الخبراء وتقديم المستندات والرد على تقارير الخبرة.',
      'إعداد صحف الاستئناف ومتابعة تنفيذ الأحكام.',
    ]
  ],
  labor: [
    'القضايا العمالية',
    [
      'إثبات علاقة العمل وتاريخ بدايتها والأجر المتفق عليه.',
      'المطالبة بالأجور المتأخرة ومقابل ساعات العمل الإضافية.',
      'مباشرة دعاوى المطالبة بالمقابل النقدي لرصيد الإجازات.',
      'رفع دعاوى التعويض عن الفصل التعسفي والدفاع فيها.',
      'بحث النزاع حول الاستقالة أو الانقطاع عن العمل ومراجعة الإنذارات.',
      'متابعة الشكاوى أمام مكاتب العمل والتفاوض على تسوية المستحقات.',
    ]
  ],
  corporate: [
    'الشؤون القانونية للشركات والحوكمة',
    [
      'إعداد لوائح تنظيم العمل والجزاءات ومراجعة أحكام الإجازات وساعات العمل.',
      'إجراء التحقيقات الداخلية وسماع أقوال العاملين والشهود وإعداد محاضر التحقيق.',
      'مراجعة أسباب وإجراءات النقل وتوقيع الجزاءات وإنهاء الخدمة.',
      'تحديد اختصاصات المديرين وحدود التفويض بالتوقيع عن الشركة.',
      'إعداد سياسات تعارض المصالح وسرية المعلومات وحماية بيانات العاملين والعملاء.',
      'تحديث اللوائح والقرارات عند تعديل التشريعات أو تغيير هيكل الشركة.',
    ]
  ],
  civil: [
    'التقاضي والمنازعات المدنية',
    [
      'مباشرة دعاوى الملكية والحيازة والطرد والإخلاء والمطالبة بمقابل الانتفاع.',
      'رفع دعاوى صحة ونفاذ العقود وفسخها وبطلانها والدفاع فيها.',
      'المطالبة بالديون ومباشرة دعاوى براءة الذمة ومنازعات الشيكات.',
      'بحث حدود التزام الكفيل والدفاع عنه في دعاوى المطالبة بالدين.',
      'مباشرة دعاوى التعويض عن الأضرار الناشئة عن الإخلال بالعقد أو الفعل الضار.',
      'استئناف الأحكام المدنية ومباشرة إشكالات التنفيذ ومنازعات الحجز.',
    ]
  ],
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

/* 11. سطر مجالات الممارسة: سحب، عجلة، انزلاق عند الحافة، تنقّل بالأسهم */
(function () {
  const wrap = document.getElementById('areasWrap');
  const rail = document.getElementById('areasRail');
  if (!wrap || !rail) return;

  const rtl = getComputedStyle(rail).direction === 'rtl';
  const fwd = rtl ? -1 : 1;                      /* اتجاه التقدّم داخل السطر */
  const cards = [...rail.querySelectorAll('.area-card')];

  const maxScroll = () => Math.max(0, rail.scrollWidth - rail.clientWidth);
  const pos = () => Math.abs(rail.scrollLeft);
  const atStart = () => pos() <= 2;
  const atEnd = () => pos() >= maxScroll() - 2;

  const edges = () => {
    wrap.classList.toggle('more-start', !atStart());
    wrap.classList.toggle('more-end', !atEnd());
  };
  rail.addEventListener('scroll', () => requestAnimationFrame(edges), { passive: true });
  addEventListener('resize', edges);
  setTimeout(edges, 300);
  edges();

  /* ---------- السحب بالفأرة ---------- */
  let down = false, startX = 0, startScroll = 0, moved = 0;
  rail.addEventListener('pointerdown', e => {
    if (e.pointerType === 'touch') return;
    down = true; moved = 0; startX = e.clientX; startScroll = rail.scrollLeft;
    rail.classList.add('dragging');
    stopDrift();
  });
  rail.addEventListener('pointermove', e => {
    if (!down) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 3) moved = 1;
    rail.scrollLeft = startScroll + (rtl ? 1 : -1) * dx;
  });
  const endDrag = () => {
    if (!down) return;
    down = false;
    rail.classList.remove('dragging');
    snapToNearest();
  };
  rail.addEventListener('pointerup', endDrag);
  rail.addEventListener('pointercancel', endDrag);
  rail.addEventListener('pointerleave', endDrag);
  /* لا تفتح الزر إذا كان الضغط سحبًا */
  rail.addEventListener('click', e => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);

  /* التمرير الحر أثناء العجلة أو الانزلاق، ثم الرجوع للالتصاق بأقرب كارت */
  let idleTimer = 0;
  function freeScroll() {
    rail.classList.add('free');
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      rail.classList.remove('free');
      snapToNearest();
    }, 180);
  }

  /* ---------- العجلة: رأسية فوق السطر تحرّكه أفقيًا، وعند الطرف تتحرك الصفحة ---------- */
  rail.addEventListener('wheel', e => {
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!d) return;
    const forward = d > 0;
    if ((forward && atEnd()) || (!forward && atStart())) return;   /* اترك التمرير للصفحة */
    e.preventDefault();
    freeScroll();
    rail.scrollLeft += fwd * d * 2;
    edges();
  }, { passive: false });

  /* ---------- انزلاق تلقائي عند طرفَي السطر ---------- */
  const EDGE = 0.18;                    /* عرض منطقة الانزلاق من كل طرف */
  let driftDir = 0, driftSpeed = 0, driftRaf = 0;

  function stopDrift() {
    const wasDrifting = !!driftDir;
    driftDir = 0; driftSpeed = 0;
    if (driftRaf) { cancelAnimationFrame(driftRaf); driftRaf = 0; }
    if (wasDrifting) freeScroll();
  }

  function step() {
    driftRaf = 0;
    if (!driftDir) return;
    if (!rail.classList.contains('free')) { rail.classList.add('free'); }
    if ((driftDir > 0 && atEnd()) || (driftDir < 0 && atStart())) { stopDrift(); return; }
    rail.scrollLeft += fwd * driftDir * driftSpeed;
    edges();
    driftRaf = requestAnimationFrame(step);
  }

  function updateDrift(e) {
    if (reduceMotion || down) { stopDrift(); return; }
    const box = rail.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right ||
        e.clientY < box.top || e.clientY > box.bottom) { stopDrift(); return; }
    if (e.target.closest && e.target.closest('a, button, input, select, textarea')) { stopDrift(); return; }

    const t = (e.clientX - box.left) / box.width;        /* 0 عند اليسار، 1 عند اليمين */
    const toStartEdge = rtl ? 1 - t : t;                 /* المسافة إلى بداية السطر */
    const toEndEdge = rtl ? t : 1 - t;                   /* المسافة إلى نهاية السطر */

    if (toEndEdge < EDGE) {
      driftDir = 1;
      driftSpeed = 1.2 + 5.4 * (1 - toEndEdge / EDGE);
    } else if (toStartEdge < EDGE) {
      driftDir = -1;
      driftSpeed = 1.2 + 5.4 * (1 - toStartEdge / EDGE);
    } else {
      stopDrift();                                        /* المنطقة الميتة في الوسط */
      return;
    }
    if (!driftRaf) driftRaf = requestAnimationFrame(step);
  }

  rail.addEventListener('pointermove', updateDrift);
  rail.addEventListener('pointerleave', stopDrift);
  rail.addEventListener('pointerdown', stopDrift);
  addEventListener('blur', stopDrift);
  rail.addEventListener('touchstart', stopDrift, { passive: true });

  /* ---------- الأسهم ---------- */
  const nearestIndex = () => {
    let best = 0, bestD = Infinity;
    const box = rail.getBoundingClientRect();
    cards.forEach((c, i) => {
      const r = c.getBoundingClientRect();
      const d = rtl ? Math.abs(r.right - box.right) : Math.abs(r.left - box.left);
      if (d < bestD) { bestD = d; best = i; }
    });
    return best;
  };
  const goTo = i => {
    const c = cards[Math.max(0, Math.min(cards.length - 1, i))];
    if (!c) return;
    c.scrollIntoView({ block: 'nearest', inline: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
  };
  const snapToNearest = () => goTo(nearestIndex());

  rail.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const step2 = e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : (rtl ? -1 : 1);
      e.preventDefault();
      goTo(nearestIndex() + step2);
    } else if (e.key === 'Home') { e.preventDefault(); goTo(0); }
    else if (e.key === 'End') { e.preventDefault(); goTo(cards.length - 1); }
  });
})();
