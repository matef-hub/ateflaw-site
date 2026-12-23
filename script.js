// ATEFLAW — تفاعلات الصفحة الرئيسية
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* شريط تقدم القراءة + ظل الهيدر */
addEventListener('scroll', () => {
  const h = document.documentElement;
  const p = h.scrollTop / (h.scrollHeight - h.clientHeight) * 100;
  $('#progress').style.width = p + '%';
}, { passive: true });

/* قائمة الموبايل */
$('#burger').addEventListener('click', () => $('#nav').classList.toggle('open'));
$$('#nav a').forEach(a => a.addEventListener('click', () => {
  $$('#nav a').forEach(x => x.classList.remove('active'));
  a.classList.add('active');
  $('#nav').classList.remove('open');
}));

/* ظهور العناصر مع التمرير */
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12 });
$$('.reveal').forEach(el => io.observe(el));

/* عدّادات الأرقام — الرقم النهائي مكتوب في الصفحة، والعدّ يرفع إليه فقط،
   حتى يرى الزائر الرقم الصحيح بدون جافاسكريبت أو مع تقليل الحركة */
const AR_DIGITS = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
const toArabic = n => String(n).replace(/\d/g, d => AR_DIGITS[+d]);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const counters = $$('[data-count]');
counters.forEach(el => { el.textContent = toArabic(+el.dataset.count); });
if ('IntersectionObserver' in window && !reduceMotion) {
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, end = +el.dataset.count, t0 = performance.now();
    (function tick(t) {
      const k = Math.min((t - t0) / 1200, 1);
      el.textContent = toArabic(Math.round(end * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(tick);
      else el.textContent = toArabic(end);
    })(t0);
    cio.unobserve(el);
  }), { threshold: .6 });
  counters.forEach(el => cio.observe(el));
}

/* النوافذ */
function openModal(id) { $(id).classList.add('open'); $(id).setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden'; }
function closeModals() { $$('.modal').forEach(m => { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); }); document.body.style.overflow = ''; }
$$('[data-book]').forEach(b => b.addEventListener('click', () => { closeModals(); openModal('#bookModal'); }));
$$('[data-close]').forEach(b => b.addEventListener('click', closeModals));
$$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target === m) closeModals(); }));
addEventListener('keydown', e => { if (e.key === 'Escape') closeModals(); });
/* إغلاق أي نافذة عند التنقل بين الأقسام */
$$('a[href^="#"]').forEach(a => a.addEventListener('click', closeModals));

/* نموذج الحجز — الموقع ثابت بلا خادم: لا يُخزَّن الطلب ولا يُرسَل تلقائيًا.
   الزرّان يجهّزان نص الطلب ويفتحان قناة الإرسال عند الزائر نفسه (البريد أو واتساب)،
   فلا يُوهم أحد بأن المكتب استلم طلبًا لم يصله. */
const OFFICE_WHATSAPP = '201019393666'; /* رقم المكتب بصيغة دولية */
const OFFICE_EMAIL = 'moateflaw@gmail.com';

function composeRequest() {
  const f = new FormData($('#bookForm'));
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

$('#bookForm').addEventListener('submit', e => {
  e.preventDefault();
  const body = composeRequest();
  location.href = 'mailto:' + OFFICE_EMAIL +
    '?subject=' + encodeURIComponent('طلب استشارة قانونية') +
    '&body=' + encodeURIComponent(body);
  const ok = $('#formOk');
  ok.hidden = false;
  ok.textContent = 'فتحنا برنامج البريد ورسالة الطلب جاهزة — أرسلها لتصل إلى المكتب.';
});

$('#waSend').addEventListener('click', () => {
  const msg = composeRequest();
  window.open('https://wa.me/' + OFFICE_WHATSAPP + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
  const ok = $('#formOk');
  ok.hidden = false;
  ok.textContent = 'فتحنا واتساب المكتب والرسالة جاهزة — أرسلها لتصل إلينا.';
});

/* تفاصيل الخدمات */
const SERVICES = {
  companies: ['تأسيس الشركات', ['اختيار الشكل القانوني المناسب لنشاطك', 'صياغة عقد التأسيس والنظام الأساسي', 'القيد بالسجل التجاري واستخراج البطاقة الضريبية', 'الحوكمة واللوائح الداخلية بعد التأسيس', 'الامتثال الدوري وتعديلات عقود الشركات']],
  contracts: ['نظم العقود', ['صياغة العقود التجارية والمدنية والعقارية', 'مراجعة العقود قبل التوقيع وتحديد المخاطر', 'عقود المقاولات والمستخلصات وخطابات الضمان', 'عقود العمل والشراكة والوكالات', 'إدارة دورة حياة العقد وتجديده']],
  disputes: ['النزاعات التجارية', ['دراسة ملف النزاع من أوراقه قبل أي إجراء', 'التمثيل أمام المحاكم الاقتصادية والمدنية', 'التحكيم التجاري وتنفيذ أحكامه', 'منازعات الشركاء والتعويضات', 'التسويات الودية وصياغة اتفاقاتها']],
  governance: ['الحوكمة واللوائح الداخلية', ['لوائح داخلية وسياسات امتثال للشركات', 'تنظيم علاقات الشركاء ومجالس الإدارة', 'سياسات الموارد البشرية والجزاءات', 'إدارة التعارضات والمخاطر القانونية']],
  civil: ['القضايا المدنية', ['منازعات الملكية والحيازة والعقارات', 'دعاوى التعويض والمسؤولية المدنية', 'منازعات الكفالة والمديونيات البنكية', 'الطعون والاستئنافات والتنفيذ']]
};
$$('[data-service]').forEach(b => b.addEventListener('click', () => {
  const [title, items] = SERVICES[b.dataset.service];
  $('#serviceTitle').textContent = title;
  $('#serviceList').innerHTML = items.map(i => `<li>${i}</li>`).join('');
  openModal('#serviceModal');
}));

/* تبويبات Smart Lawyer */
const TABS = {
  files: 'أرشفة منظمة لعقود المقاولات والمستخلصات والوكالات مع سرعة الوصول لأي مستند في لحظات.',
  dates: 'متابعة دقيقة لمواعيد الجلسات والطعون وتجديد التراخيص وخطابات الضمان دون أي تأخير.',
  reports: 'ملخصات دورية شفافة توضح موقف كل قضية أو عقد والخطوة القانونية التالية بوضوح.'
};
$$('.tab').forEach(t => t.addEventListener('click', () => {
  $$('.tab').forEach(x => x.classList.remove('active'));
  t.classList.add('active');
  $('#tabText').textContent = TABS[t.dataset.tab];
}));

/* تصفية المقالات */
$$('.filter').forEach(f => f.addEventListener('click', () => {
  $$('.filter').forEach(x => x.classList.remove('active'));
  f.classList.add('active');
  $$('#articleGrid .card').forEach(c => c.classList.toggle('hide', f.dataset.filter !== 'all' && c.dataset.cat !== f.dataset.filter));
}));
