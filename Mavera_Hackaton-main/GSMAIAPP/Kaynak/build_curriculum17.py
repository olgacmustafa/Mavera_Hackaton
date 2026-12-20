"""Build original offline lesson bank from the editable compact source; preserve V16 indices."""
import json, re, hashlib, random
from pathlib import Path
ROOT=Path(__file__).parent
UI=ROOT/'ui'
legacy=json.loads((UI/'content.js').read_text()[11:-1])
assert len(legacy)==14
# Never change existing numeric indices, because V16 progress references them.
for t in legacy: t['grade']=8;t['origin']='v16'
def sid(s):return hashlib.sha256(s.encode()).hexdigest()[:12]
def make_question(term,definition,example,others,kind,focus,n):
 if kind==0:
  q=f'“{term}” kavramını en doğru hangi açıklama ifade eder?'
  opts=[definition]+[x[1] for x in others]
 elif kind==1:
  q=f'“{definition}” açıklaması hangi kavrama aittir?'
  opts=[term]+[x[0] for x in others]
 else:
  q=f'“{example}” örneği en doğrudan hangi kavramla ilişkilidir?'
  opts=[term]+[x[0] for x in others]
 order=list(range(4));random.Random(n).shuffle(order)
 return dict(q=q,opts=opts,order=order,focusMap=[0,focus,focus,focus],primarySkill=focus,steps=[
  dict(title='Kavramı tanı',s=definition,f=term),
  dict(title='Örneği incele',s=example,f=example),
  dict(title='Doğru yanıt',s='Doğru yanıt: '+opts[0],f=opts[0])])
def make_topic(g,sub,title,pairs):
 hints=[];sections=[]
 for i,group in enumerate((pairs[:1],pairs[1:2],pairs[2:])):
  names=' ve '.join(p[0] for p in group)
  explanation=' '.join(p[0]+': '+p[1] for p in group)
  example=' '.join(p[2] for p in group)
  tip='Her kavramı örnekteki özelliğiyle eşleştir.'
  hints.append(dict(name=names,s=explanation,id=sid(title+names)))
  sections.append(dict(text=explanation,example=example,tip=tip))
 items=[]
 # First example; 5 test and 5 practice; distinct definition/application wording per corresponding pair.
 for j,(k,kind) in enumerate([(0,2),(0,0),(1,0),(2,0),(3,0),(2,1),(0,1),(1,1),(2,2),(3,2),(3,1)]):
  p=pairs[k];items.append(make_question(*p,[a for z,a in enumerate(pairs) if z!=k],kind,min(k+1,3),g*10000+len(title)*10+j))
 return dict(grade=g,origin='v17',name=title,unit=title,subject=sub,icon={'Matematik':'calculator','Türkçe':'book-open','Fen Bilimleri':'lightbulb','İngilizce':'message-circle','Fizik':'lightbulb','Kimya':'lightbulb','Biyoloji':'leaf','Tarih':'flag','Coğrafya':'globe'}.get(sub,'book-open'),desc=' • '.join(p[0] for p in pairs),rule=' '.join(p[0]+': '+p[1] for p in pairs),formula='',hints=hints,reading=dict(intro=title+' konusunda dört temel kavramı ve bunların örneklerini öğren.',sections=sections,recap='; '.join(p[0]+': '+p[1] for p in pairs)),items=items,pairs=pairs)
bank=[]
for line in (ROOT/'mufredat17.txt').read_text().splitlines():
 if not line or line.startswith('#'):continue
 g,sub,title,body=line.split('|')
 p=[x.split('~') for x in body.split(';')]
 assert len(p)==4 and all(len(x)==3 for x in p),title
 assert len({x[0] for x in p})==len({x[1] for x in p})==4,title
 bank.append(make_topic(int(g),sub,title,p))
# Additional grade-specific procedural mathematics modules; all numerical key values computed.
def procedural(g, title, pairs, fn):
 t=make_topic(g,'Matematik',title,pairs)
 for i in range(11):
  q,a,eq,why,wrong,focus=fn(i)
  wrong=list(dict.fromkeys(x for x in wrong if x!=a))
  for x in range(1,10):
   if len(wrong)>=3:break
   if a+x not in wrong:wrong.append(a+x)
  s=str(a);order=list(range(4));random.Random(g*50+i).shuffle(order)
  t['items'][i]=dict(q=q,opts=[s,*map(str,wrong[:3])],order=order,focusMap=[0,focus,focus,focus],primarySkill=focus,
    steps=[dict(title='Verileni belirle',s=q,f=q),dict(title='İşlemi uygula',s=why,f=eq),dict(title='Sonucu kontrol et',s='Doğru sonuç '+s+'. '+why,f=s)])
 return t
arith_pairs=[('Toplama','Miktarları birleştiririz.','3 + 2 = 5.'),('Çıkarma','Bir miktarı azaltırız.','7 − 2 = 5.'),('Çarpma','Eşit grupların toplamını buluruz.','3 × 4 = 12.'),('Bölme','Bir miktarı eşit gruplara ayırırız.','12 ÷ 3 = 4.')]
for g in range(1,13):
 if g==8: continue # old four-operations topic
 def f(i,g=g):
  if g==1:
   a=2+i%7;b=1+(i*3)%5
  else:
   a=12+g*3+i*2;b=2+(i*3)%11
  if i%2==0:return f'{a} + {b} kaçtır?',a+b,f'{a} + {b} = {a+b}','İki miktarı birleştir.',[a-b,a+b+1,a+b-1],1
  a+=b
  return f'{a} − {b} kaçtır?',a-b,f'{a} − {b} = {a-b}','Başlangıç miktarından verilen miktarı çıkar.',[a+b,a-b+1,a-b-1],2
 pairs=arith_pairs if g>1 else [('Toplama','Miktarları birleştiririz.','3 + 2 = 5.'),('Çıkarma','Bir miktarı azaltırız.','7 − 2 = 5.'),('Eşitlik','İki tarafın değerleri aynıdır.','2 + 2 = 4.'),('Sayı doğrusu','Sayıların sırayla yerleştirildiği çizgidir.','3 sayısı 2 sayısının sağındadır.')]
 t=procedural(g,'Dört işlem · temel tekrar' if g>1 else 'Toplama ve çıkarma · alıştırma',pairs,f)
 t['practice']=True;bank.append(t)
# procedural companion modules
def calc(g,title,source_title,fn):
 s=next(t for t in bank if t['grade']==g and t['name']==source_title)
 bank.append(procedural(g,title,s['pairs'],fn))
def mul(i):
 a=2+i%8;b=3+(i*2)%8;n=a*b
 return f'{a} grupta {b} nesne olduğuna göre toplam kaç nesne vardır?',n,f'{a} × {b} = {n}','Her grubun nesne sayısını grup sayısıyla çarp.',[a+b,n+b,n-b],3
calc(2,'Eşit gruplar · çarpma alıştırması','Dört işlem ve eşit gruplar',mul)
calc(3,'Çarpım tablosu · problem çözümü','Üç basamaklı sayılar ve işlemler',lambda i:(lambda r:(*r[:-1],2))(mul(i)))
def perimeter(i):
 a=i+3;b=2+i%4;n=2*(a+b)
 return f'Kenarları {a} cm ve {b} cm olan dikdörtgenin çevresi kaç cm?',n,f'2 × ({a}+{b}) = {n}','Karşılıklı kenarlar eşittir; dört kenarı topla.',[a*b,a+b,n+2],2
calc(4,'Çevre ölçme · problem çözümü','Geometri, alan ve ölçme',perimeter)
def fraction(i):
 n=i+2;b=4+(i%5);a=n*b
 return f'{a} sayısının 1/{b} kadarı kaçtır?',n,f'{a} ÷ {b} = {n}','Bütünü payda kadar eşit parçaya böl; birini al.',[a+b,a-b,b],2
calc(5,'Kesir problemleri','Doğal sayılar ve kesirler',fraction)
def ratio(i):
 a=i+2;b=2+i%5;c=3+i%3;n=a*b*c
 return f'{a} kalem {a*b} TL ise aynı tür {a*c} kalem kaç TL?',n,f'{a*b} ÷ {a} = {b}; {a*c} × {b} = {n}','Önce birim fiyatı, sonra toplam fiyatı bul.',[a*b*c+a,c*b,a*b+a*c],3
calc(6,'Oran · birim fiyat problemleri','Çarpanlar, katlar ve kesirler',ratio)
def equation(i):
 a=2+i%5;x=3+i;b=i+1;c=a*x+b
 return f'{a}x + {b} = {c} denkleminde x kaçtır?',x,f'({c} − {b}) ÷ {a} = {x}','Eşitliğin iki tarafından sabiti çıkar, sonra katsayıya böl.',[c-b,x+b,x+a],1
calc(7,'Birinci derece denklemler · işlem','Denklem, geometri ve istatistik',equation)
def exponent(i):
 a=2+i%4;b=2+i%3;n=a**b
 return f'{a} üzeri {b} kaçtır?',n,f'{a}^{b} = {n}','Tabanı üs kadar çarpan olarak kullan.',[a*b,a+b,n+a],1
bank.append(procedural(8,'Üslü ifade · işlem alıştırması',[('Üslü ifade','Pozitif tam sayı üs, tabanın kendisiyle kaç çarpan olarak çarpılacağını gösterir.','2³=8.'),('Taban','Tekrarlanan çarpandır.','5² ifadesinde taban 5.'),('Üs','Tabanın kaç çarpan olarak kullanılacağını belirler.','3⁴ ifadesinde 4 üs.'),('Çarpım','Tekrarlanan çarpanların sonucudur.','2×2×2=8.')],exponent))
def linear(i):
 a=i%5+2;b=1+i//2;x=i+1;n=a*x+b
 return f'f(x) = {a}x + {b} ise f({x}) kaçtır?',n,f'{a} × {x} + {b} = {n}','x yerine istenen girdiyi koy ve işlem sırasına uy.',[a*x,x+b,a+x+b],1
calc(9,'Doğrusal fonksiyon · değer bulma','Nicelikler ve doğrusal ilişkiler',linear)
def quad(i):
 a=i%4+1;b=i+2;x=i+1;n=a*x*x+b
 return f'f(x) = {a}x² + {b} ise f({x}) kaçtır?',n,f'{a} × {x}² + {b} = {n}','Önce girdinin karesini al, katsayıyla çarp, sabiti ekle.',[a*x+b,n-b,(a*x)**2+b],2
calc(10,'İkinci derece fonksiyon · işlem','Fonksiyonlar ve ikinci dereceden ilişkiler',quad)
def slope(i):
 a=i+1;b=i%5+1;dx=i%3+2;m=i%4+2;dy=m*dx
 return f'({a},{b}) ve ({a+dx},{b+dy}) noktalarından geçen doğrunun eğimi kaçtır?',m,f'({b+dy}−{b}) / ({a+dx}−{a}) = {m}','Y koordinatları farkını x koordinatları farkına böl.',[dy,dx,m+1],2
calc(11,'Doğrunun eğimi · işlem','Analitik geometri ve fonksiyonlar',slope)
def diff(i):
 a=i%4+1;n=i%3+2;x=i%4+1;v=a*n*x**(n-1)
 return f'f(x)={a}x^{n} ise f′({x}) kaçtır?',v,f'f′(x)={a*n}x^{n-1}; f′({x})={v}','Kuvvet kuralıyla üssü katsayıyla çarp, üssü bir azalt ve x değerini yerine koy.',[a*x**n,a*n*x**n,a*x**(n-1)],1
calc(12,'Türev · kuvvet kuralı alıştırması','Türev',diff)
for t in bank:
 for q in t['items']:
  assert len(q['opts'])==4 and len(set(q['opts']))==4,(t['name'],q)
  assert sorted(q['order'])==list(range(4)) and len(q['steps'])==3
(UI/'curriculum-data17.js').write_text('/* Offline original content. Stable append-only indices. */\nconst curriculumTopics17='+json.dumps(bank,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf8')
print(len(bank),'new topics,',sum(len(t['items']) for t in bank),'new questions/examples')
