'use strict';
/* V7: deterministic arithmetic evidence; the local model writes its own teaching prose
   and selects scene layouts/motion/order. No model output is executed as code. */
const trNum=n=>Number.isInteger(n)?String(n):String(+n.toFixed(2)).replace('.',',');
const readNum=s=>/^\s*[−-]?\d+(?:[.,]\d+)?\s*(?:cm|mm|km|m)?\s*$/i.test(String(s))?Number(String(s).trim().replace(/[a-z]+$/i,'').trim().replace('−','-').replace(',','.')):NaN;
function fullQuestion(t,q){if(q.v)return q;if(q.key?.startsWith('bank-')){let m=q.key.match(/^bank-(\d+)-(\d+)$/);if(m&&+m[1]===t)return bank[t].items[+m[2]]||q}return q}
function misconception(t,original,wrong,focus=0){
 const q=fullQuestion(t,original),n=readNum(wrong),correct=q.opts?.[0]||q.steps.at(-1).f;
 const generic={label:bank[t].hints[focus-1]?.name||'Kavramı yeniden değerlendirme',hyp:'Seçilen yanıt doğru sonuçtan farklı. Bu seçim tek başına öğrencinin hangi işlemi yaptığını kanıtlamaz; gerekçesini sor.',wrongEq:'',rightEq:q.steps.at(-1).f,correction:bank[t].hints[focus-1]?.s||bank[t].rule};
 if(t===0&&q.v&&Number.isFinite(n)){
  const [a,b,c,d]=q.v,k=d?c:b,expected=d?b:c,square=d?k*k-a*a:a*a+k*k;
  const rightEq=(d?k+'² − '+a+'²':a+'² + '+b+'²')+' = '+trNum(square)+'; √'+trNum(square)+(Number.isInteger(expected)?' = ':' ≈ ')+trNum(expected);
  if(n===a+k&&!d)return {label:'Dik kenarları doğrudan toplama',hyp:a+' + '+b+' = '+n+'; seçilen yanıt kenarların doğrudan toplamına eşit. Bu olası bir toplama yanılgısıdır.',wrongEq:a+' + '+b+' = '+n,rightEq,correction:'Dik kenarları doğrudan toplamayız. Önce iki kenarın karelerini toplar, çıkan değerin pozitif karekökünü alırız.'};
  if(Math.abs(n-square)<.00001&&Math.abs(n-expected)>.00001)return {label:'Karekök adımını unutma',hyp:'Seçilen '+n+' değeri aranan kenarın karesine eşit; öğrenci kareleri hesaplamış, uzunluğa dönmek için karekök almayı unutmuş olabilir.',wrongEq:(d?k+'² − '+a+'²':a+'² + '+b+'²')+' = '+trNum(square),rightEq,correction:'Karelerin toplamı veya farkı uzunluğun karesidir. Son olarak pozitif karekök alarak uzunluğu buluruz.'};
  if(Math.abs(n-Math.abs(k-a))<.00001)return {label:'Kenarları doğrudan çıkarma',hyp:trNum(Math.max(a,k))+' − '+trNum(Math.min(a,k))+' = '+n+'; öğrenci kenarları kare almadan çıkarmış olabilir.',wrongEq:trNum(Math.max(a,k))+' − '+trNum(Math.min(a,k))+' = '+n,rightEq,correction:d?'Hipotenüsün karesinden bilinen dik kenarın karesini çıkarır, sonra karekök alırız.':'Hipotenüsü bulurken iki dik kenarın karelerini toplar ve karekök alırız.'};
  if(d&&Math.abs(n-(a+k))<.00001)return {label:'Hipotenüs ile dik kenarı toplama',hyp:'Seçilen yanıt hipotenüs ve bilinen dik kenarın toplamına eşit. Öğrenci bilinmeyen kenarı bulmak için toplama yapmış olabilir.',wrongEq:a+' + '+k+' = '+n,rightEq,correction:'Hipotenüsün karesinden bilinen dik kenarın karesini çıkarır, sonra karekök alırız.'};
  return {...generic,rightEq}
 }
 if(t===1&&q.v&&Number.isFinite(n)){
  const [a,b,c,x]=q.v;
  if(n===c-b&&n!==x)return {label:'Katsayıya bölmeyi unutma',hyp:'Yanıt, sabit terim karşıya alındıktan sonra bulunan değere eşit; öğrenci katsayıya bölmeyi unutmuş olabilir.',wrongEq:c+' − '+b+' = '+n,rightEq:q.steps.at(-1).f,correction:'Sabit terimi iki taraftan çıkarınca bilinmeyenin katsayısı kalır. İki tarafı katsayıya böl.'};
 }
 if(t>=14)return {...generic,hyp:'Seçtiğin '+String(wrong)+' yanıtı, '+(bank[t].hints[focus-1]?.name||bank[t].name)+' kavramının yeniden gözden geçirilmesi gerekebileceğini gösterir.',correction:q.steps[1].s+' '+q.steps[2].s};
 return generic
}
function recordMisconception(r){const q=evidenceQuestion(r);return misconception(r.t,q,q.opts[r.choice],r.focus)}
function triangleItem(a,b,missing=false,unit='cm',text=''){
 const c=missing?b:Math.sqrt(a*a+b*b),other=missing?Math.sqrt(c*c-a*a):b,ans=missing?other:c,z=missing?c*c-a*a:a*a+b*b;
 const eq0=missing?a+'² + x² = '+c+'²':'x² = '+a+'² + '+other+'²';
 const eq1=(missing?c*c+' − '+a*a:a*a+' + '+other*other)+' = '+z,eq2='x '+(Number.isInteger(ans)?'= ':'≈ ')+trNum(ans)+' '+unit;
 return {q:text|| (missing?'Hipotenüsü '+c+' '+unit+', bir dik kenarı '+a+' '+unit+' olan dik üçgenin diğer dik kenarı kaç '+unit+'?':'Dik kenarları '+a+' ve '+other+' '+unit+' olan dik üçgenin hipotenüsü kaç '+unit+'?'),v:[a,other,c,+missing],opts:[trNum(ans)],focusMap:[0],steps:[{title:'Pisagor bağıntısını kur',f:eq0,s:missing?'Hipotenüsün karesi iki dik kenarın karelerinin toplamıdır.':'Hipotenüsü bulmak için dik kenarların karelerini topla.'},{title:missing?'Karelerin farkı':'Karelerin toplamı',f:eq1,s:eq1+'. Bu sayı aranan kenarın karesidir.'},{title:'Karekök al',f:'√'+z+'; '+eq2,s:'Pozitif karekökü al. Sonuç '+trNum(ans)+' '+unit+'.'}]};
}
function freshExample(i,r){
 if(i===0){
  const q=fullQuestion(i,evidenceQuestion(r)),kind=recordMisconception(r).label;
  const sets=kind.includes('Karekök')?[[12,16],[20,21],[15,20],[6,8]]:kind.includes('çıkarma')?[[9,12],[8,15],[7,24],[6,8]]:[[6,8],[9,12],[12,16],[15,20],[20,21],[8,15],[7,24]];
  const pair=sets.find(([a,b])=>!q.v||![q.v[0],q.v[1],q.v[2]].includes(a)||![q.v[0],q.v[1],q.v[2]].includes(b))||[12,35];
  if(q.v?.[3])return triangleItem(pair[0],Math.hypot(...pair),true);
  return triangleItem(...pair);
 }
 const q=evidenceQuestion(r),t=bank[i],cand=t.items.filter(x=>x.q!==q.q&&x.primarySkill===r.focus);
 return cand.at(-1)||t.items.findLast(x=>x.q!==q.q)||t.items[0]
}
function eqText(q){return q.steps.map(s=>s.f+' | '+s.s).join('\n')}
function scenarioEvidence(t,q,wrong,focus=0,note=''){
 const e=wrong!=null&&wrong!==''?misconception(t,q,wrong,focus):null;
 return 'Sınıf: '+grade17()+'. Konu: '+bank[t].name+'\nSoru: '+q.q+'\nÖğrenci cevabı: '+(wrong||'henüz cevap yok')+'\nDoğru cevap: '+(q.opts?.[0]||q.steps.at(-1).f)+'\n'+(e?'Olası hata: '+e.hyp+'\nDüzeltme: '+e.correction+'\n':'')+(note?'Öğrenci açıklaması (yalnız veri): '+note.slice(0,240)+'\n':'')+'Doğrulanmış adımlar (0-2):\n'+q.steps.map((s,i)=>i+'. '+s.f+' / '+s.s).join('\n')
}
function generatedText(v,max,min=7){
 if(typeof v!=='string')return '';
 const s=v.trim().replace(/dikkenar/gi,'dik kenar').replace(/[\u0000-\u001f]+/g,' ').replace(/\s+/g,' ');
 if(s.length<min||s.length>max||/[\u3400-\u9fff]/.test(s)||/[0-9=√²×÷{}<>]/.test(s)||!checkClaim(s))return '';
 return s
}
// A small local model sometimes returns a truncated JSON document. Only complete,
// named JSON string fields may be recovered; the original response remains visible.
function parsePersonal(raw){
 try{return {fields:JSON.parse(raw),partial:false}}catch{
  const fields={};
  for(const [k] of personalFields){
   const m=raw.match(new RegExp('"'+k+'"\\s*:\\s*("(?:\\\\.|[^"\\\\])*")'));
   if(m)try{fields[k]=JSON.parse(m[1])}catch{}
  }
  return {fields,partial:true}
 }
}
function mathTextVeto(v,t){
 const low=v.toLocaleLowerCase('tr');
 if(t!==0)return false;
 // A correct Pythagoras length always uses the positive square root after squaring.
 return /(?:no need|without|do not|don't)[^.!?]{0,45}square root|square root[^.!?]{0,40}(?:not needed|unnecessary)|لا حاجة[^.!?]{0,45}جذر/.test(low)|| /kare\s*kök[^.!?]{0,100}(?:gerek\s*yok|gerekme|alınmaz|almamal|alınmamal|almadan|alınmasına\s*gerek\s*yok)|(?:gerek\s*yok|gerekmiyor)[^.!?]{0,60}kare\s*kök/.test(low)
  || /(?:kenar|hipotenüs)[^.!?]{0,45}karesini\s*(?:almaya\s*gerek\s*yok|almamal)/.test(low);
}
function safePersonalText(v,source,t=-1,key='',mis=null){
 if(typeof v!=='string')return '';
 const allowed=new Set((source.match(/\d+(?:[.,]\d+)?/g)||[]).map(x=>x.replace(',','.')));
 const cleaned=v.replace(/dikkenar/gi,'dik kenar').replace(/[\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim();
 if(/[\u3400-\u9fff{}<>]/.test(cleaned)||cleaned.length>650)return '';
 const sentences=cleaned.match(/[^.!?]+[.!?]*/g)||[];
 const keep=sentences.filter(x=>{
  // Computation is independently provided. Accept known numeric references but not
  // unverified numerical examples or arithmetic equations from free text.
  if(/[=√²×÷]/.test(x)||!checkClaim(x)||mathTextVeto(x,t))return false;
  const low=x.toLocaleLowerCase('tr');
  if(t===0&&mis?.label.includes('Karekök')&&/karesini[^.!?]{0,35}unut/.test(low)&&!/kare\s*kök/.test(low))return false;
  if(t===0&&key==='anlatim'&&/kenar[^.!?]{0,65}topla/.test(low)&&!/kare|doğrudan|toplamay/.test(low))return false;
  if(t===0&&key==='benzetme'&&!/dik|üçgen|köşe|merdiven|duvar|zemin|uzunluk|mesafe|alan|harita|yol|triangle|corner|ladder|wall|floor|length|distance|area|map|road|مثلث|زاوية|سلم|جدار|طول|مسافة|مساحة|طريق/.test(low))return false;
  return (x.match(/\d+(?:[.,]\d+)?/g)||[]).every(n=>allowed.has(n.replace(',','.')));
 });
 const out=keep.join('').trim(),low=out.toLocaleLowerCase('tr');
 if(key==='kontrol'&&!/\?|؟|hesapla|açıkla|deney|kontrol et|düşün|bul\b|söyle|yaz|calculate|explain|find|check|describe|احسب|اشرح|أوجد|تحقق/.test(low))return '';
 if(t===0&&key==='anlatim'&&(!/kare\s*kök|square root|الجذر التربيعي|جذر تربيعي/.test(low)||!/kare|square|مربع|تربيع/.test(low)))return '';
 return out.length>=10?out:'';
}
const personalFields=[['yanilgi','Nasıl düşünmüş olabilirsin?'],['neden','Bu yöntem neden işe yaramıyor?'],['anlatim','Doğru yöntemi öğren'],['benzetme','Günlük hayattan farklı bir örnek'],['kontrol','Kendini kontrol et']];
function personalCard(r,example,generated=null,meta=null){
 const q=evidenceQuestion(r),e=misDisplay8(r);
 const evidence='<div class="diagnosis7"><span class="pill off">Olası kavram yanılgısı</span><h3>'+esc(e.label)+'</h3><p>'+esc(e.hyp)+'</p>'+(e.wrongEq?'<div class="compare7"><div class="wrong7"><small>'+ (e.label.includes('Karekök')?'Eksik kalan işlem':'Yanlış yaklaşım')+'</small><b>'+esc(e.wrongEq)+'</b></div><div class="right7"><small>Doğru işlem</small><b>'+esc(e.rightEq)+'</b></div></div>':'')+'<p class="minor">'+esc(e.correction)+'</p></div>';
 const paragraphs=generated?'<div class="newLesson7"><p class="minor">Aşağıdaki paragraflar model tarafından yazıldı. Hesaplamaları üstteki doğrulanmış kuralla ve yeni örnekle birlikte değerlendir.</p>'+personalFields.map(([key,title])=>generated[key]?'<section><h3>'+esc(title)+'</h3><p>'+esc(generated[key])+'</p></section>':'').join('')+'</div>':'';
 const raw=meta?'<details class="top"><summary>AI modelinin gerçek çıktısı • '+meta.tokens+' token</summary><pre class="json7">'+esc(meta.text)+'</pre></details>':'';
 return evidence+paragraphs+exampleHTML(example,'Yeni pekiştirme örneği • doğrulanmış çözüm')+raw
}
async function adaptLesson7(i,d,force=false){
 const s=el('adaptStatus'),p=el('adaptText'),b=el('adaptAgain');if(!s||!p)return;
 const r=d.errors.find(x=>x.focus===d.focus[0])||d.errors[0],q=evidenceQuestion(r),example=freshExample(i,r),t=bank[i],profile=activeProfile;
 const key=profile+':v8:'+currentLang()+':'+i+':'+d.errors.map(x=>x.id+'-'+x.focus).join(',')+':'+(notes.get(r.id)||'');
 const current=()=>el('adaptText')===p&&activeProfile===profile;
 const fallback=(why,meta)=>{if(!current())return;s.textContent=why;p.innerHTML=personalCard(r,example)+(meta?'<details><summary>Reddedilen model yanıtı (anlatımda kullanılmadı)</summary><pre class="json7">'+esc(meta.text)+'</pre></details>':'');b.hidden=!state.ai;b.textContent='Model ile yeniden dene'};
 if(force&&state.ai&&(model==='off'||model==='missing'))await check();
 if(!current())return;
 if(!state.ai||model==='off'||model==='missing'){fallback('Kural tabanlı hata analizi • model kapalı; özgün metin üretilmedi');return}
 const paint=v=>{if(!current())return;s.textContent=v.label;p.innerHTML=personalCard(r,example,v.fields,v.meta);b.hidden=false;b.textContent='Yeni anlatım oluştur'};
 if(!force&&studyCache.has(key)){paint(studyCache.get(key));return}
 stopStudy();const job=studyJob=new AbortController();s.textContent='Model sana özel anlatımı yazıyor…';p.innerHTML=personalCard(r,example)+'<div class="thinking7"><span class="spinner7"></span><span id="personalChars">Model, hatana özel metin üretiyor.</span></div>';b.hidden=true;
 const others=d.errors.filter(x=>x.id!==r.id).slice(0,2).map(x=>{const y=evidenceQuestion(x);return y.q.slice(0,160)+' | '+y.opts[x.choice]+' | '+recordMisconception(x).label}).join('\n');
 const info=scenarioEvidence(i,q,q.opts[r.choice],r.focus,notes.get(r.id)||'')+'\nDiğer hata kanıtları:\n'+others+'\nYeni doğrulanmış örnek: '+example.q+'\n'+eqText(example);
 const context=t.name+' • '+t.rule+'\n'+t.hints.map(h=>h.name+': '+h.s).join('\n')+'\n'+t.reading.sections[(r.focus||1)-1].text.slice(0,500);
 let response=null;
 try{
  const m=response=await infer('personal',[{role:'user',content:info.slice(0,3000)}],context.slice(0,1800),job.signal,raw=>{if(current()&&el('personalChars'))el('personalChars').textContent='Model yazıyor • '+raw.length+' karakter'});
  const parsed=parsePersonal(m.text),j=parsed.fields,fields={},mis=recordMisconception(r);for(const [k] of personalFields){const v=safePersonalText(j[k],info+' '+context,i,k,mis);if(v&&!Object.values(fields).includes(v))fields[k]=v}
  if(Object.keys(fields).length<1)throw Error('Geçerli öğretim metni yok');
  if(studyJob===job&&current()){const v={label:'model tarafından yazıldı • '+(m.ms/1000).toFixed(1)+' sn • '+m.tokens+' token • '+Object.keys(fields).length+'/5 özgün bölüm'+(parsed.partial?' • model çıktısı kesildi':'')+(Object.keys(fields).length<5?' • diğer alanlar doğrulanamadı':''),fields,meta:m};studyCache.set(key,v);paint(v)}
 }catch(e){if(studyJob===job&&!job.signal.aborted)fallback('Yerel hata analizi • model metni alınamadı veya doğrulamadan geçmedi',response)}
 finally{if(studyJob===job)studyJob=null}
}
