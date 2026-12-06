# -*- coding: utf-8 -*-
"""Source of cv.pdf. Run: python3 build-cv.py && soffice --headless --convert-to pdf --outdir . cv.docx"""
from docx import Document
from docx.shared import Pt, Mm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

INK=RGBColor(0x0e,0x1a,0x2e); INK2=RGBColor(0x16,0x25,0x3f)
GOLD=RGBColor(0xb0,0x8a,0x3e); MUT=RGBColor(0x5b,0x66,0x79); LINE='E6E0D0'
SERIF='Noto Naskh Arabic'; SANS='Noto Sans Arabic'

AFTER_BIDI=('w:adjustRightInd','w:snapToGrid','w:spacing','w:ind','w:contextualSpacing','w:mirrorIndents','w:suppressOverlap','w:jc','w:textDirection','w:textAlignment','w:textboxTightWrap','w:outlineLvl','w:divId','w:cnfStyle','w:rPr','w:sectPr','w:pPrChange')
AFTER_RTL=('w:cs','w:em','w:lang','w:eastAsianLayout','w:specVanish','w:oMath')
AFTER_SZCS=('w:highlight','w:u','w:effect','w:bdr','w:shd','w:fitText','w:vertAlign','w:rtl','w:cs','w:em','w:lang','w:eastAsianLayout','w:specVanish','w:oMath')

doc=Document()
sec=doc.sections[0]
sec.page_width=Mm(210); sec.page_height=Mm(297)
sec.top_margin=Mm(13); sec.bottom_margin=Mm(12); sec.left_margin=Mm(14); sec.right_margin=Mm(14)
sPr=sec._sectPr; b=OxmlElement('w:bidi'); sPr.insert_element_before(b,'w:rtlGutter','w:docGrid','w:printerSettings','w:sectPrChange')
st=doc.styles['Normal']; st.font.name=SANS; st.font.size=Pt(9.6)
st.paragraph_format.space_before=Pt(0); st.paragraph_format.space_after=Pt(0)
st.paragraph_format.line_spacing=1.2

def run(p,text,size=9.6,font=SANS,bold=False,color=INK):
    r=p.add_run(text); r.font.size=Pt(size); r.bold=bold; r.font.color.rgb=color
    rPr=r._element.get_or_add_rPr(); rf=rPr.find(qn('w:rFonts'))
    if rf is None: rf=OxmlElement('w:rFonts'); rPr.insert(0,rf)
    for a in ('w:ascii','w:hAnsi','w:cs'): rf.set(qn(a),font)
    szcs=OxmlElement('w:szCs'); szcs.set(qn('w:val'),str(int(size*2)))
    rPr.insert_element_before(szcs,*AFTER_SZCS)
    if rPr.find(qn('w:rtl')) is None:
        rtl=OxmlElement('w:rtl'); rPr.insert_element_before(rtl,*AFTER_RTL)
    return r

def bidi(p):
    pPr=p._p.get_or_add_pPr()
    if pPr.find(qn('w:bidi')) is None:
        el=OxmlElement('w:bidi'); pPr.insert_element_before(el,*AFTER_BIDI)

def para(space_before=0,space_after=0,line=1.2,keep=False):
    p=doc.add_paragraph(); pf=p.paragraph_format
    pf.space_before=Pt(space_before); pf.space_after=Pt(space_after); pf.line_spacing=line
    pf.alignment=WD_ALIGN_PARAGRAPH.RIGHT
    if keep: pf.keep_with_next=True
    bidi(p); return p

def border(p,side='bottom',sz=6,color=LINE,space=2):
    pPr=p._p.get_or_add_pPr(); pBdr=pPr.find(qn('w:pBdr'))
    if pBdr is None:
        pBdr=OxmlElement('w:pBdr'); pPr.insert_element_before(pBdr,'w:shd','w:tabs','w:suppressAutoHyphens','w:kinsoku','w:wordWrap','w:overflowPunct','w:topLinePunct','w:autoSpaceDE','w:autoSpaceDN','w:bidi','w:adjustRightInd','w:snapToGrid','w:spacing','w:ind','w:contextualSpacing','w:mirrorIndents','w:suppressOverlap','w:jc','w:textDirection','w:textAlignment','w:textboxTightWrap','w:outlineLvl','w:divId','w:cnfStyle','w:rPr','w:sectPr','w:pPrChange')
    el=OxmlElement('w:'+side); el.set(qn('w:val'),'single'); el.set(qn('w:sz'),str(sz))
    el.set(qn('w:space'),str(space)); el.set(qn('w:color'),color); pBdr.append(el)

def cell_borders(cell,top=None,bottom=None,left=None,right=None):
    tcPr=cell._tc.get_or_add_tcPr(); bd=tcPr.find(qn('w:tcBorders'))
    if bd is None: bd=OxmlElement('w:tcBorders'); tcPr.append(bd)
    for name,spec in (('top',top),('bottom',bottom),('left',left),('right',right)):
        el=OxmlElement('w:'+name)
        if spec: el.set(qn('w:val'),'single'); el.set(qn('w:sz'),str(spec[0])); el.set(qn('w:color'),spec[1])
        else: el.set(qn('w:val'),'nil')
        bd.append(el)

def rtl_table(tbl):
    tblPr=tbl._tbl.tblPr; tb=OxmlElement('w:tblBorders')
    for name in ('top','bottom','left','right','insideH','insideV'):
        el=OxmlElement('w:'+name); el.set(qn('w:val'),'nil'); tb.append(el)
    tblPr.append(tb)
    bv=OxmlElement('w:bidiVisual'); tblPr.append(bv)

def cellp(cell,text,size=9.2,font=SANS,bold=False,color=INK,after=0):
    p=cell.paragraphs[0] if not cell.paragraphs[0].runs else cell.add_paragraph()
    pf=p.paragraph_format; pf.alignment=WD_ALIGN_PARAGRAPH.RIGHT; pf.space_after=Pt(after); pf.line_spacing=1.2
    bidi(p); run(p,text,size,font,bold,color); return p

def h2(text):
    p=para(space_before=8,space_after=3,keep=True)
    run(p,text,12.5,SERIF,True,INK); border(p,'bottom',6,'B08A3E',1); return p

def spacer(pt=1.5):
    p=para(); p.paragraph_format.space_after=Pt(pt); return p

p=para(space_after=1); run(p,'الإسكندرية · مصر',8,SANS,False,GOLD)
p=para(space_after=1); run(p,'محمد عاطف',24,SERIF,True,INK)
p=para(space_after=2); run(p,'محامي استئناف · مستشار قانوني للشركات',11,SANS,False,INK2)
p=para(space_after=2); run(p,'محامٍ بالاستئناف العالي ومجلس الدولة، مطوّر حلول قانونية.',10.5,SERIF,False,INK)
p=para(space_after=0); run(p,'moateflaw@gmail.com · linkedin.com/in/moateflawyer · ateflaw.com',8.6,SANS,False,MUT)
border(p,'bottom',12,'B08A3E',4)

h2('نبذة')
t=doc.add_table(rows=1,cols=2); t.alignment=WD_TABLE_ALIGNMENT.CENTER; rtl_table(t); t.autofit=False
for c,w in zip(t.rows[0].cells,(Mm(88),Mm(94))): c.width=w
cellp(t.rows[0].cells[0],'محامي استئناف ومستشار قانوني للشركات في الإسكندرية. أعمل على بناء حلول قانونية تساعد المحامين على إدارة أعمالهم المكتبية.')
cellp(t.rows[0].cells[1],'١٦ سنة ممارسة: عقود تجارية، وامتثال وحوكمة، وإدارة النزاعات. وأطلق أدواتي القانونية بنفسي.')

h2('الخبرة المهنية')
p=para(space_after=3); run(p,'أعمل كمحامٍ ومستشار قانوني مستقل، لا كموظف. أتولى الملف بنفسي من أول قراءة العقد حتى آخر درجة تقاضٍ.',10.5,SERIF,False,INK)
xp=[('١٦ سنة ممارسة قانونية','01','عقود تجارية، وامتثال وحوكمة، وإدارة النزاعات.'),
    ('محامٍ بالاستئناف العالي ومجلس الدولة','02','درجات التقاضي، والطعن على الأحكام.'),
    ('مستشار قانوني للشركات','03','تأسيس وهيكلة الشركات، والحوكمة ووضع القواعد الداخلية، ونظم العقود، والنزاعات التجارية، والقضايا المدنية.'),
    ('مؤسس ومطوّر أدواتي القانونية','04','ahkam.app ولوحة التحكم القانونية — بنيتها بنفسي.')]
for title,num,detail in xp:
    t=doc.add_table(rows=1,cols=2); rtl_table(t); t.autofit=False
    c0,c1=t.rows[0].cells; c0.width=Mm(166); c1.width=Mm(16)
    cellp(c0,title,10.5,SERIF,True,INK); cellp(c0,detail,8.8,SANS,False,MUT); cellp(c1,num,8,SANS,False,GOLD)
    cell_borders(c0,bottom=(4,LINE)); cell_borders(c1,bottom=(4,LINE))

h2('مجالات العمل')
svc=['تأسيس وهيكلة الشركات','الحوكمة ووضع القواعد الداخلية','نظم العقود','النزاعات التجارية','القضايا المدنية']
t=doc.add_table(rows=3,cols=2); rtl_table(t); t.autofit=False
for i,s in enumerate(svc):
    cell=t.rows[i//2].cells[i%2]; cell.width=Mm(91)
    cellp(cell,'%02d  %s'%(i+1,s),10,SERIF,False,INK); cell_borders(cell,bottom=(4,LINE))
for c in t.rows[2].cells: cell_borders(c,bottom=(4,LINE))

h2('أحكام منشورة')
for head,body,out in [
 ('المحكمة الاقتصادية بالإسكندرية · ٨٣ لسنة ٣ ق','تطبيق الشرط الصريح الفاسخ (التفاسخ) وفق المادة ١٥٨ من القانون المدني.','النتيجة: كسبتها، والتماس إعادة النظر اتحكم فيه بالرفض.'),
 ('محكمة شرق الإسكندرية · ١٦٥٣','قضية عمل: إثبات علاقة العمل دون عقد مكتوب، والانقطاع عن العمل والفصل التعسفي، ورصيد الإجازات، ودور التحقيق كوسيلة إثبات.',None)]:
    t=doc.add_table(rows=1,cols=1); rtl_table(t)
    c=t.rows[0].cells[0]; c.width=Mm(182)
    cell_borders(c,top=(12,'B08A3E'),bottom=(4,LINE),left=(4,LINE),right=(4,LINE))
    cellp(c,head,10.5,SERIF,True,INK); cellp(c,body,8.8,SANS,False,INK)
    if out: cellp(c,out,8.8,SANS,True,INK2)
    spacer()

h2('شهادة')
p=para(space_after=1); run(p,'Negotiation Professional Certificate',10.5,SERIF,True,INK)
p=para(); run(p,'إتمام مسار تعليمي على LinkedIn Learning باسم American Negotiation Institute، ١١ سبتمبر ٢٠٢٤، ٧ ساعات و١٠ دقائق. المهارات: التفاوض، التفاوض الاستراتيجي، المهارات الشخصية.',8.8,SANS,False,INK)

h2('القانون والتقنية')
p=para(space_after=3); run(p,'محامٍ يكتب الكود. هذه أدواتي، وأنا من بناها.',10.5,SERIF,False,INK)
for tag,head,body in [('ahkam.app','موسوعة الأحكام القضائية المصرية','موسوعة مجانية للبحث في مبادئ محكمة النقض. أسستها وبنيتها بنفسي.'),
                      ('ateflaw','لوحة التحكم القانونية','العقود والقضايا والجلسات والتوقيعات المعلقة من شاشة واحدة. بنيتها بنفسي.')]:
    t=doc.add_table(rows=1,cols=1); rtl_table(t)
    c=t.rows[0].cells[0]; c.width=Mm(182)
    cell_borders(c,top=(4,LINE),bottom=(4,LINE),left=(4,LINE),right=(4,LINE))
    cellp(c,tag,7.4,SANS,False,GOLD); cellp(c,head,10.5,SERIF,True,INK); cellp(c,body,8.8,SANS,False,INK)
    spacer()

p=para(space_before=10); run(p,'تواصل',12.5,SERIF,True,INK); border(p,'bottom',6,'B08A3E',1)
p=para(space_before=4,space_after=2); run(p,'عندك عقد أو نزاع أو فكرة أداة قانونية؟ اكتب لي.',10,SERIF,False,INK)
p=para(); run(p,'moateflaw@gmail.com   ·   linkedin.com/in/moateflawyer   ·   ateflaw.com   ·   ahkam.app',8.8,SANS,False,INK)

doc.save('/downloads/profile2/cv.docx')
print('saved')
