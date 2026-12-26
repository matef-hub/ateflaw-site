const modes = [...document.querySelectorAll('[data-mode]')];
function setMode(mode){
 modes.forEach(b=>{const on=b.dataset.mode===mode; b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
 document.querySelectorAll('[data-copy]').forEach(p=>p.hidden=p.dataset.copy!==mode);
 document.querySelectorAll('[data-art]').forEach(p=>p.hidden=p.dataset.art!==mode);
 document.querySelector('#home').dataset.heroMode=mode;
 const points = mode==='tech'?['بحث قضائي','مواعيد إجرائية','إدارة الملفات']:['دراسة متأنية لكل ملف','متابعة الإجراءات','مراعاة سرية المهنة'];
 document.querySelectorAll('.hero-points li span').forEach((el,i)=>{if(points[i])el.textContent=points[i]});
 const items=document.querySelectorAll('.trust-item');
 const values=mode==='tech'?[['٤','مشروعات قانونية','من تطوير المكتب'],['البحث القضائي','أحكام','بحث في النصوص والمبادئ'],['إدارة العمل القانوني','ميعاد والجلسات','Smart Lawyer']]:[['١٦+','عامًا من الخبرة','في الممارسة القانونية'],['قضايا مدنية وتجارية','دراسة كل ملف من أوراقه','قبل اتخاذ أي إجراء'],['شركات وعقود','تأسيس وصياغة ومراجعة','وحوكمة وامتثال']];
 items.forEach((item,i)=>{const strong=item.querySelector('strong'), label=item.querySelector('.trust-title'), small=item.querySelector('small');strong.textContent=values[i][0];label.textContent=values[i][1];small.textContent=values[i][2]});

}
modes.forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
function setCase(view){
 document.querySelectorAll('[data-case-view]').forEach(b=>{const on=b.dataset.caseView===view;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
 document.querySelectorAll('[data-case-page]').forEach(p=>p.hidden=p.dataset.casePage!==view);
}
document.querySelectorAll('[data-case-view]').forEach(b=>b.addEventListener('click',()=>setCase(b.dataset.caseView)));
document.querySelectorAll('[data-case-next]').forEach(b=>b.addEventListener('click',()=>{setCase(b.dataset.caseNext);document.querySelector('[data-case-view="'+b.dataset.caseNext+'"]').focus({preventScroll:true});document.querySelector('.case-switch').scrollIntoView({block:'start',behavior:reduceMotion?'instant':'smooth'});}));

/* Local evidence viewer: only the privacy-safe raster excerpts shown in the cards. */
const evDialog=document.querySelector('#evidenceModal');let evTrigger=null;
const zoomBtn=document.querySelector('#evidenceZoom'),zoomBody=evDialog.querySelector('.evidence-modal-body');
function setZoom(isZoom){zoomBody.classList.toggle('zoomed',isZoom);zoomBtn.setAttribute('aria-pressed',String(isZoom));zoomBtn.setAttribute('aria-label',isZoom?'تصغير النص':'تكبير النص');zoomBtn.textContent=isZoom?'−':'＋';}
zoomBtn.addEventListener('click',()=>setZoom(!zoomBody.classList.contains('zoomed')));

document.querySelectorAll('[data-evidence-title]').forEach(button=>button.addEventListener('click',()=>{
 evTrigger=button;setZoom(false);
 const pic=button.querySelector('img');
 document.querySelector('#evidenceModalTitle').textContent=button.dataset.evidenceTitle;
 document.querySelector('#evidenceModalSource').textContent=button.dataset.evidenceSource;
 const zoom=document.querySelector('#evidenceModalImg');zoom.src=pic.src;zoom.alt=pic.alt;
 document.querySelector('#evidenceModalNote').textContent=button.classList.contains('smart-shot')?'لقطة فعلية من المنظومة كما وردت في الموقع الأصلي.':'مقتطف مصوّر من أصل المستند. اقتصر العرض على الجزء المرتبط بالمسألة القانونية، دون الأسماء والتوقيعات والبيانات الشخصية.';
 if(typeof evDialog.showModal==='function')evDialog.showModal();else evDialog.setAttribute('open','');evDialog.scrollTop=0;
}));
document.querySelector('#evidenceClose').addEventListener('click',()=>evDialog.close());
evDialog.addEventListener('click',e=>{if(e.target===evDialog)evDialog.close()});
evDialog.addEventListener('close',()=>{const picture=document.querySelector('#evidenceModalImg');picture.removeAttribute('src');if(evTrigger)evTrigger.focus({preventScroll:true});});
function setSmart(view){document.querySelectorAll('[data-smart-view]').forEach(b=>{const on=b.dataset.smartView===view;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});document.querySelector('#smartReal').hidden=view!=='real';document.querySelector('#smartDemo').hidden=view!=='demo';}
document.querySelectorAll('[data-smart-view]').forEach(b=>b.addEventListener('click',()=>setSmart(b.dataset.smartView)));
document.querySelectorAll('#smart .tab').forEach(b=>b.addEventListener('click',()=>setSmart('demo')));
