#!/usr/bin/env python3
"""Static release invariants. Run: python tests/smoke.py"""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
import json, xml.etree.ElementTree as ET, re, sys
ROOT=Path(__file__).resolve().parents[1]
BASE='https://ateflaw.com'
EXPECTED={
 'index.html':'/', 'profile/index.html':'/profile/', 'apps/index.html':'/apps/', 'apps/meead.html':'/apps/meead', 'apps/agenda.html':'/apps/agenda',
 'privacy/index.html':'/privacy/', 'article/filing-a-case/index.html':'/article/filing-a-case/',
 'article/judgment-vs-appeal/index.html':'/article/judgment-vs-appeal/', 'article/labor-contracts/index.html':'/article/labor-contracts/',
 'article/express-rescission/index.html':'/article/express-rescission/',
 'article/old-rent-retroactivity/index.html':'/article/old-rent-retroactivity/'}
class Probe(HTMLParser):
 def __init__(self):super().__init__();self.ids=[];self.refs=[];self.canonical=[];self.robots=[];self.og=[];self.imgs=[];self.forms=[]
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id' in a:self.ids.append(a['id'])
  if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
  if tag=='meta' and a.get('name')=='robots':self.robots.append(a.get('content',''))
  if tag=='meta' and a.get('property')=='og:title':self.og.append(a.get('content',''))
  if tag=='img':self.imgs.append(a.get('src',''))
  if tag=='form':self.forms.append(a)
  for k in ['href','src']:
   if k in a:self.refs.append(a[k])
def validate(name,canonical):
 f=ROOT/name;txt=f.read_text();p=Probe();p.feed(txt)
 assert len(p.ids)==len(set(p.ids)),(name,'duplicate ids')
 assert p.canonical==[BASE+canonical],(name,p.canonical)
 assert not any('noindex' in x.lower() for x in p.robots),(name,'noindex')
 assert len(p.og)==1 and p.og[0],(name,'missing og title')
 for v in p.refs:
  if not v or v.startswith(('data:','mailto:','tel:','#','https://','http://','javascript:')):continue
  q=urlsplit(v).path
  if not q or q.startswith('/dl/'):continue
  target=(ROOT/q.lstrip('/')) if q.startswith('/') else (f.parent/q)
  assert target.is_file() or (target/'index.html').is_file() or target.with_suffix('.html').is_file(),(name,v)
 for m in re.finditer(r'<script type="application/ld\+json">([\s\S]*?)</script>',txt):json.loads(m.group(1))
 for form in p.forms:
  if form.get('id')=='bookForm':assert form.get('method')=='dialog',(name,'form not fail-closed')
 if name=='index.html':
  assert len([v for v in p.imgs if '/case-evidence/' in v])==6
  assert not any('application/pdf' in v or 'case-private-inputs' in v for v in p.refs)
 if name=='profile/index.html':
  assert 'data-ar="محمد عاطف" data-en="Mohamed Atef">محمد عاطف' in txt
  assert not re.search(r'<(?:h[1-6]|p|a|span|li|b|strong)[^>]*data-ar="[^"]+"[^>]*>\s*</(?:h[1-6]|p|a|span|li|b|strong)>',txt),'empty Arabic fallback'
for f,path in EXPECTED.items():validate(f,path)
# Every article uses the same card, image, date, and reading-page template.
home=(ROOT/'index.html').read_text()
for filename,url in EXPECTED.items():
 if not url.startswith('/article/'):continue
 text=(ROOT/filename).read_text()
 card=re.search(r'<a class="s-card article-card article-featured reveal" href="'+re.escape(url)+r'"[^>]*>(.*?)</a>',home,re.S)
 assert card,(filename,'missing shared article card')
 card_image=re.search(r'<img[^>]+src="([^"]+)"',card[1])
 card_date=re.search(r'<time[^>]+datetime="([^"]+)"',card[1])
 hero_image=re.search(r'<figure class="article-cover">\s*<img[^>]+src="([^"]+)"',text)
 hero_date=re.search(r'<p class="express-date"><time[^>]+datetime="([^"]+)"',text)
 assert card_image and hero_image and card_image[1]==hero_image[1],(filename,'inconsistent cover')
 assert card_date and hero_date and card_date[1]==hero_date[1],(filename,'inconsistent date')
 assert 'class="article-page express-article"' in text and 'class="express-hero"' in text
 schema=json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',text,re.S)[1])
 assert schema['datePublished']==hero_date[1] and schema['image'].startswith(BASE+'/assets/img/articles/'),filename
 assert len(re.findall(r'class="insight-card ',text))==3,(filename,'overview tiles')
 assert 'data-presentation="immersive"' in text and 'class="reading-layout"' in text and 'class="reading-meter"' in text,(filename,'immersive presentation')
 chapters=set(re.findall(r'\bid="(part-\d+)"',text)); jumps=re.findall(r'\bhref="#(part-\d+)"',text)
 assert len(chapters)>=5 and set(jumps)==chapters and all(t in chapters for t in jumps),(filename,'chapter links')
 assert 'aria-label="LinkedIn">in</a>' not in text,(filename,'duplicate LinkedIn text')
 assert re.search(r'/assets/js/article-editorial.js\?v=4',text),(filename,'missing progressive enhancement')
 class Visible(HTMLParser):
  def __init__(self):super().__init__();self.ignore=0;self.digits=[]
  def handle_starttag(self,t,a):
   if t in ('head','script','style'):self.ignore+=1
  def handle_endtag(self,t):
   if t in ('head','script','style'):self.ignore-=1
  def handle_data(self,d):
   if not self.ignore and re.search(r'[0-9]',d):self.digits.append(d)
 v=Visible();v.feed(text);assert not v.digits,(filename,'Western display digits',v.digits)
 assert len(re.findall(r'data-number="[٠-٩]+"',text))==len(chapters),(filename,'chapter numeral badges')
 for attr in re.findall(r'data-index="([^"]+)"',text):assert re.fullmatch(r'[٠-٩]+',attr),(filename,'list numeral badges')

urls=[n.text for n in ET.parse(ROOT/'sitemap.xml').getroot().findall('{http://www.sitemaps.org/schemas/sitemap/0.9}url/{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
assert set(urls)=={BASE+p for p in EXPECTED.values()} and len(urls)==len(EXPECTED)
assert 'Sitemap: '+BASE+'/sitemap.xml' in (ROOT/'robots.txt').read_text()
assert set(str(p.relative_to(ROOT)) for p in ROOT.rglob('*.pdf') if '.git' not in p.parts)=={'profile/cv.pdf'},'unexpected PDF in repository'
print('PASS: %d canonical pages, sitemap, local links, static Arabic profile, consultation form, evidence assets, and no raw case PDFs.' % len(EXPECTED))
