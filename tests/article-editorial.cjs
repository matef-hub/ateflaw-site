const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync(require('node:path').join(__dirname,'../assets/js/article-editorial.js'),'utf8');
function run(reduced, mobile) {
  let frames=[], observers=[], listeners={}, pos=0, now=0, counterValues=[];
  class Elem {
    constructor(x={}){Object.assign(this,x);this.attrs={};this.children=[];this.classList={add:(c)=>this.classes=c};this.style={setProperty:(k,v)=>this[k]=v};this.isConnected=true;}
    setAttribute(k,v){this.attrs[k]=v;}
    removeAttribute(k){delete this.attrs[k];}
    replaceChildren(...kids){this.children=kids;}
    getBoundingClientRect(){return {top:(this.top||0)-pos,height:this.height||100};}
  }
  const chapters=[new Elem({id:'part-1',top:300}),new Elem({id:'part-2',top:700})];
  const links=[new Elem({hash:'#part-1'}),new Elem({hash:'#part-2'})];
  const metric=new Elem({textContent:'٤',dataset:{countTo:'4'}}), meter=new Elem(), indicator=new Elem(), body=new Elem({top:300,height:800}), toc=new Elem({open:true});
  const immersive={querySelector:()=>meter,querySelectorAll:()=>[metric]};
  class IO{constructor(cb,opt){this.cb=cb;this.options=opt;this.targets=[];observers.push(this);}observe(x){this.targets.push(x);}unobserve(x){this.targets=this.targets.filter(t=>t!==x);}}
  const motion={matches:reduced};
  const context={document:{querySelectorAll:s=>s==='.article-chapter'?chapters:s==='.chapter-link'?links:chapters,querySelector:s=>({'.article-chapters':toc,'.reading-state':indicator,'.article-body':body,'[data-presentation="immersive"]':immersive})[s],createElement:()=>new Elem()},window:{innerHeight:900,IntersectionObserver:IO},IntersectionObserver:IO,matchMedia:s=>s.includes('prefers')?motion:{matches:mobile},performance:{now:()=>now},requestAnimationFrame:f=>frames.push(f),addEventListener:(e,f)=>listeners[e]=f};
  vm.runInNewContext(code,context);
  assert.equal(toc.open,!mobile);
  assert.equal(indicator.textContent,'٠٪ قراءة');
  assert.equal(links[0].attrs['aria-current'],'location');
  pos=680;listeners.scroll();for (const f of frames.splice(0))f(now);assert.equal(links[1].attrs['aria-current'],'location');assert.match(indicator.textContent,/^[٠-٩]+٪ قراءة$/);
  if(reduced){assert.equal(observers.length,0);assert.equal(metric.textContent,'٤');return;}
  assert.equal(observers.length,2);
  const io=observers[1];io.cb([{target:metric,isIntersecting:true}]);
  assert.equal(metric.children[0].textContent,'٤');assert.equal(metric.children[0].className,'visually-hidden');assert.equal(metric.children[1].attrs['aria-hidden'],'true');
  for (now of [0,150,400,550,650]) {
    for (const f of frames.splice(0))f(now);
    counterValues.push(metric.children[1].textContent);
    assert.match(metric.children[1].textContent,/^[٠-٩]+$/);
  }
  assert.equal(metric.textContent,'٤');assert.equal(frames.length,0);assert.equal(io.targets.length,0);
  assert.ok(counterValues.includes('١')&&counterValues.includes('٤'));
}
run(false,false);run(true,true);
console.log('PASS chapter navigation, Arabic counter animation, exact final value and reduced-motion behavior (mock DOM).');
