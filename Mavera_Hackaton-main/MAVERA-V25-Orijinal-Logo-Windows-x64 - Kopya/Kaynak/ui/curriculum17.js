'use strict';
// Append only: the original fourteen V16 topics retain every topic/item index.
for (const t of bank) { t.grade=8;t.origin='v16'; }
bank.push(...curriculumTopics17);
const gradeLabel17=g=>g+'. sınıf';
const grade17=()=>Number(state.grade)||8;
const validGrade17=g=>Number.isInteger(Number(g))&&Number(g)>=1&&Number(g)<=12;
const labelGrade17=()=>gradeLabel17(grade17());
const curriculumYear17='2026–2027';
const oldProgram17=g=>[4,8,12].includes(Number(g));
const gradeOptions17=g=>Array.from({length:12},(_,i)=>'<option value="'+(i+1)+'" '+(Number(g)===i+1?'selected':'')+'>'+(i+1)+'. sınıf</option>').join('');
function gradePicker17(){
 return '<label class="gradePicker17"><span>'+tr8('Sınıf')+'</span><select id="gradeSelect17" data-no-translate aria-label="Sınıf seç">'+gradeOptions17(grade17())+'</select></label>'
}
function applyGrade17(g){
 g=Number(g);if(!validGrade17(g)||g===grade17())return;
 const p=profiles.find(x=>x.id===activeProfile);if(!p)return;
 for(const r of state.history)if(r.via==='busy')r.via='rule';
 stopGame();clearChat();stopStudy();closePlayer();notes.clear();studyCache.clear();epoch++;active=null;training=null;reviewId=null;
 const common={name:state.name,lang:state.lang,ai:state.ai,audio:state.audio};
 const buckets=p.gradeStates||(p.gradeStates={});
 buckets[grade17()]=state;
 state=Object.assign(fresh(),buckets[g]||{},common,{grade:g});
 delete buckets[g];p.state=state;
 subjectFilter=testFilter='Tümü';currFilter17='Tümü';resetGameDecks17();
 save();if(['curriculum','lessons'].includes(view))school22(view);else home();toast(gradeLabel17(g)+' çalışma alanı açıldı.')
}
function gradeInfo17(){
 const ids=allTopics(),subjectsCount=subjects().length;
 const catalog=curriculumCatalog17[grade17()]||[],units=catalog.reduce((a,s)=>a+s.units.length,0);
 return '<div class="card gradeIntro17"><div><span class="label">'+curriculumYear17+' • '+(oldProgram17(grade17())?'Önceki öğretim programı':'Türkiye Yüzyılı Maarif Modeli')+'</span><h3>'+labelGrade17()+' çalışma alanı</h3><p class="minor">'+ids.length+' hazır konu • '+subjectsCount+' hazır ders • '+units+' müfredat başlığı. Her sınıfın testleri ve ilerlemesi ayrıdır.'+(currentLang()!=='tr'?' Yeni V17 yerel içerikleri Türkçedir.':'')+'</p></div>'+btn('nav:11','Müfredatı incele','book-open','btn')+'</div>'
}
let currFilter17='Tümü',curriculumJob17=null;
function stopCurriculum17(){if(curriculumJob17){curriculumJob17.abort();curriculumJob17=null}}
function curriculumView17(){school22('curriculum')}
function openCurriculum17(i,j){
 const s=curriculumCatalog17[grade17()]?.[i],u=s?.units[j];if(!u)return curriculumView17();
 const key=i+':'+j,note=state.unitNotes?.[key];
 mount('currUnit',11,u.title,labelGrade17()+' • '+esc(s.name));
 el('page').innerHTML='<div class="readerLayout"><article class="card reader"><div class="apart"><span class="label">'+esc(s.name)+' • '+(s.official?'Resmi başlık':'Özet başlık')+'</span>'+btn('nav:11','Haritaya dön','arrow-left','plain')+'</div><h2>'+esc(u.title)+'</h2><div class="card top"><h3>Yapay öğretmenle ders oluştur</h3><p class="minor">Bu başlık için modelden sınıfına uygun açıklama, örnek, alıştırma ve kısa özet iste. Üretilen ders doğrulanmış MEB metni değildir.</p><button id="currGenerate17" class="btn primary top">'+ic('brain-circuit')+(note?' Yeniden oluştur':' Konu anlatımını oluştur')+'</button><p id="currStatus17" class="minor top" role="status">'+(note?'Cihazda kayıtlı, model tarafından yazılmış anlatım.':'Henüz kişisel anlatım oluşturulmadı.')+'</p></div><div id="currText17" class="currNote17" data-no-translate>'+esc(note?.text||'')+'</div></article><aside class="vcol readerSide"><div class="card"><h3>Kaynak bilgisi</h3><p class="minor">İnternet bağlantısı olduğunda resmi programı tarayıcıdan inceleyebilirsin.</p><code class="currURL17">'+esc(u.url)+'</code><button id="currCopy17" class="btn compact top">Adresi kopyala</button></div><div class="card"><h3>Hazır ilgili konular</h3>'+allTopics().filter(t=>bank[t].subject===s.name).map(t=>'<div class="top">'+btn('lesson:'+t,esc(bank[t].name),'book-open','btn')+'</div>').join('')+'</div></aside></div>';
 el('currCopy17').onclick=()=>navigator.clipboard.writeText(u.url).then(()=>toast('Adres kopyalandı.')).catch(()=>toast('Adres seçilip kopyalanabilir.'));
 el('currGenerate17').onclick=async()=>{
  if(curriculumJob17)return;
  const job=curriculumJob17=new AbortController(),curState=state;
  const generate=el('currGenerate17'),status=el('currStatus17'),out=el('currText17');
  const previous=out.textContent;
  generate.disabled=true;status.textContent='AI modeli konu anlatımı hazırlıyor…';out.textContent='';
  try{
   const context='Sınıf: '+grade17()+'. Ders: '+s.name+'. Ünite: '+u.title+'. Eğitim programı yılı: '+curriculumYear17+'. Başlık bir dizin bilgisidir, kazanımların tamamı verilmemiştir.';
   const res=await infer('curriculum',[{role:'user',content:'Bu üniteyi sınıf düzeyime uygun olarak açıkla. Temel kavramlar, bir çözümlü örnek, uygulama soruları ve kısa özet yaz. Bilmediğin müfredat ayrıntılarını uydurma.'}],context,job.signal,raw=>{if(!job.signal.aborted)out.textContent=raw});
   if(job.signal.aborted||state!==curState)return;
   const text=res.text.trim().slice(0,10000);
   if(text.length<40)throw Error('Ders metni çok kısa.');
   const notes=state.unitNotes||(state.unitNotes={});
   notes[key]={text,at:Date.now(),model:res.modelName||selectedModel,lang:currentLang()};
   // Cap cached generated content separately from verified lesson/test bank.
   const keys=Object.keys(notes).sort((a,b)=>notes[a].at-notes[b].at);
   while(keys.length>20)delete notes[keys.shift()];
   await save();
   out.textContent=text;status.textContent='AI modeli: '+(res.modelName||selectedModel)+' • '+(saved?'Cihazda kaydedildi.':'Kayıt başarısız; metin geçici.')+' • Öğretmen doğrulaması gerekir.'+(res.cut?' Model uzunluk sınırına ulaştı.':'');
  }catch(e){if(!job.signal.aborted){out.textContent=previous;status.textContent='Anlatım alınamadı: '+e.message}}
  finally{if(curriculumJob17===job)curriculumJob17=null;if(!job.signal.aborted)generate.disabled=false}
 }
}
[
 ['Sınıf','Grade','الصف'],['Müfredat haritası','Curriculum map','خريطة المنهج'],['Müfredatı incele','Explore curriculum','استكشف المنهج'],['Hazır derslere git','Open prepared lessons','افتح الدروس الجاهزة'],['AI modeli ile çalış','Study with local model','ادرس مع النموذج المحلي'],['Kayıtlı ders','Saved lesson','درس محفوظ']
].forEach(x=>langPair(...x));
