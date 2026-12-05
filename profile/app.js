(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var root=document.documentElement;
var WA_USER='moat666';
var EMAIL='moateflaw@gmail.com';
var WORDS={ar:['مطوّر حلول قانونية.'],en:['legal-solutions developer.']};
var MSG={ar:'السلام عليكم أستاذ محمد، اطلعت على صفحتك وأريد التواصل بخصوص:',en:'Hello Mr. Mohamed, I saw your profile page and would like to get in touch about:'};
var RING={ar:'ممارسة قانونية · الإسكندرية · ',en:'LEGAL PRACTICE · ALEXANDRIA · '};
var SUB={ar:'سنة ممارسة',en:'YEARS'};
var lang=localStorage.getItem('lang')||'ar';
var kw=document.getElementById('kword'),timer;
function typeLoop(){
  clearTimeout(timer);
  var list=WORDS[lang],i=0,j=0,del=false;
  if(reduce){kw.textContent=list[0];return}
  (function tick(){
    var w=list[i];kw.textContent=w.slice(0,j);
    if(!del&&j<w.length){j++;timer=setTimeout(tick,90)}
    else if(!del){del=true;timer=setTimeout(tick,1500)}
    else if(j>0){j--;timer=setTimeout(tick,40)}
    else{del=false;i=(i+1)%list.length;timer=setTimeout(tick,300)}
  })();
}
function links(){
  document.getElementById('wa').href='https://wa.me/@'+WA_USER+'?text='+encodeURIComponent(MSG[lang]);
  document.getElementById('mail').href='mailto:'+EMAIL;
}
function apply(){
  root.lang=lang;root.dir=lang==='ar'?'rtl':'ltr';
  document.querySelectorAll('[data-ar]').forEach(function(e){e.textContent=e.getAttribute('data-'+lang)});
  document.getElementById('lang').textContent=lang==='ar'?'EN':'عربي';
  document.getElementById('ringText').textContent=RING[lang].repeat(2);
  document.getElementById('stampSub').textContent=SUB[lang];
  document.title=lang==='ar'?'محمد عاطف | محامي ومستشار قانوني':'Mohamed Atef | Lawyer and Legal Counsel';
  links();typeLoop();
}
document.getElementById('lang').onclick=function(){lang=lang==='ar'?'en':'ar';localStorage.setItem('lang',lang);apply()};
apply();
// hero stamp lands
setTimeout(function(){document.getElementById('heroStamp').classList.add('land')},reduce?0:50);
// stagger + page-turn on sheets
document.querySelectorAll('.stagger').forEach(function(g){[].forEach.call(g.children,function(c,i){c.style.setProperty('--d',(i*.09)+'s')})});
document.querySelectorAll('.sheet:not(.inner)').forEach(function(s){s.classList.add('turn')});
var els=document.querySelectorAll('.reveal,.sheet.turn');
if('IntersectionObserver' in window&&!reduce){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.1,rootMargin:'0px 0px -5% 0px'});
  els.forEach(function(e){io.observe(e)});
}else els.forEach(function(e){e.classList.add('in')});
// active tab
var tabs=[].slice.call(document.querySelectorAll('.tab'));
var secs=tabs.map(function(t){return document.querySelector(t.getAttribute('href'))});
function setTab(){
  var y=scrollY+innerHeight*.35,cur=-1;
  secs.forEach(function(s,i){if(s&&s.offsetTop<=y)cur=i});
  tabs.forEach(function(t,i){t.classList.toggle('active',i===cur);if(i===cur&&t.scrollIntoView&&!reduce){var p=t.parentNode;p.scrollTo&&p.scrollTo({left:t.offsetLeft-p.clientWidth/2+t.clientWidth/2-(p.offsetLeft||0),behavior:'auto'})}});
}
// journey
var jr=document.getElementById('journey'),steps=[].slice.call(jr.querySelectorAll('.step')),dots=[].slice.call(jr.querySelectorAll('.dots i')),cs=document.getElementById('caseStamp');
var lastStep=-1;
function journey(){
  if(reduce){steps.forEach(function(s){s.classList.add('on')});dots.forEach(function(d){d.classList.add('on')});cs.classList.add('land');return}
  var r=jr.getBoundingClientRect(),total=jr.offsetHeight-innerHeight;
  var p=Math.min(1,Math.max(0,-r.top/total));
  var idx=p<.34?0:p<.68?1:2;
  if(r.top>innerHeight*.5){idx=-1}
  if(idx!==lastStep){
    steps.forEach(function(s,i){s.classList.toggle('on',i===idx);s.classList.toggle('past',i<idx)});
    dots.forEach(function(d,i){d.classList.toggle('on',i<=idx)});
    cs.classList.toggle('land',idx===2);
    lastStep=idx;
  }
}
// before/after
var paper=document.getElementById('paper'),bB=document.getElementById('bBefore'),bA=document.getElementById('bAfter');
function setBA(s){paper.dataset.state=s;bB.setAttribute('aria-pressed',s==='before');bA.setAttribute('aria-pressed',s==='after')}
bB.onclick=function(){setBA('before')};bA.onclick=function(){setBA('after')};
// timeline
document.querySelectorAll('.timeline button').forEach(function(b){
  b.onclick=function(){var li=b.parentNode,o=li.classList.toggle('open');b.setAttribute('aria-expanded',o)};
});
// tilt
if(!reduce){
  document.querySelectorAll('.tilt').forEach(function(c){
    c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.setProperty('--ry',(x*6)+'deg');c.style.setProperty('--rx',(-y*6)+'deg')});
    c.addEventListener('pointerleave',function(){c.style.setProperty('--ry','0deg');c.style.setProperty('--rx','0deg')});
  });
}
function onScroll(){var h=root.scrollHeight-innerHeight;root.style.setProperty('--p',h>0?scrollY/h:0);setTab();journey()}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
})();
