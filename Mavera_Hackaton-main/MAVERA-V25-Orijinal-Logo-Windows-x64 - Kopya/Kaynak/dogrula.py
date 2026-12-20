from pathlib import Path
import json, math
from fractions import Fraction
bank=json.loads(Path('ui/content.js').read_text(encoding='utf8')[11:-1])

assert len(bank)==14
for i,t in enumerate(bank):
 assert len(t['items'])==11
 for q in t['items']:
  opts=q['opts']
  if i<6:a,b,c,*other=q['v']
  assert len(set(opts))==4 and sorted(q['order'])==[0,1,2,3]
  assert len(q['steps'])==3 and all(s['s'] and s['f'] for s in q['steps'])
  assert len(q['focusMap'])==4 and q['focusMap'][0]==0 and all(0<=n<=3 for n in q['focusMap'])
  if i==0:assert a*a+b*b==c*c and int(opts[0])==(b if other[0] else c)
  if i==1:assert a*int(opts[0])+b==c
  if i==2:assert Fraction(opts[0])==Fraction(a,a+b) and len(set(map(Fraction,opts)))==4
  if i==3:
   def power(s):
    j=next(j for j,x in enumerate(s) if x in '⁰¹²³⁴⁵⁶⁷⁸⁹')
    return int(s[:j])**int(s[j:].translate(str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹','0123456789')))
   assert power(opts[0])==a**b*a**c and len(set(map(power,opts)))==4
  if i==4:
   def sq(s):
    f,_,k=s.partition('√')
    return int(f or "1")**2 *int(k or '1')
   assert sq(opts[0])==c and len(set(map(sq,opts)))==4
  if i==5:assert int(opts[0])==a*c+b
  if i==13:
   a,op,b=q['q'].split()[:3];a,b=int(a),int(b)
   assert int(opts[0])=={'+':a+b,'-':a-b,'×':a*b,'÷':a//b}[op]
assert Path('ui/voice/tr.onnx').stat().st_size>50_000_000
assert not any(f.suffix in ('.mp3','.webm','.mp4','.wav') for f in Path('ui').rglob('*'))
assert all(len(t['reading']['sections'])==3 and len(t['hints'])==3 for t in bank)
print('14 konu ve 154 soru/örnek yapısal olarak kontrol edildi; 77 matematik örneği/sorusu hesaplandı. Ses modeli mevcut; hazır medya yok.')

# V17 additional bank + curriculum map
raw=Path('ui/curriculum-data17.js').read_text(encoding='utf8')
more=json.loads(raw.split('const curriculumTopics17=')[1].strip().rstrip(';'))
catalog=json.loads(Path('ui/catalog17.js').read_text(encoding='utf8').split('const curriculumCatalog17=')[1].strip().rstrip(';'))
assert set(catalog)=={str(g) for g in range(1,13)}
for g in range(1,13):
 assert any(t['grade']==g for t in more) and catalog[str(g)]
 assert all(x['units'] for x in catalog[str(g)])
for t in more:
 assert 1<=t['grade']<=12 and len(t['items'])==11 and len(t['hints'])==3
 assert len(t['reading']['sections'])==3 and all(x['text'] and x['example'] for x in t['reading']['sections'])
 for q in t['items']:
  assert len(q['opts'])==len(set(q['opts']))==4 and sorted(q['order'])==[0,1,2,3]
  assert len(q['steps'])==3 and all(s['s'] and s['f'] for s in q['steps'])
  assert len(q['focusMap'])==4 and q['focusMap'][0]==0 and all(0<=n<=3 for n in q['focusMap'])
assert sum(len(t['items']) for t in more)==11*len(more)
print(len(bank)+len(more),'hazır konu;',sum(len(t['items']) for t in bank+more),'soru/örnek;',sum(len(s['units']) for ds in catalog.values() for s in ds),'müfredat başlığı. 12 sınıf yapısal doğrulama başarılı.')
