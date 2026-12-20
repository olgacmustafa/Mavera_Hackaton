'use strict';
/* Profile data stays in the local progress file. Each profile has its own tests and history. */
let profiles=[],activeProfile='',subjectFilter='Tümü',testFilter='Tümü',readingPage=0,studyJob=null,studyCache=new Map();
const allTopics=()=>bank.map((t,i)=>t.grade===grade17()?i:-1).filter(i=>i>=0);
const subjects=()=>[...new Set(allTopics().map(i=>bank[i].subject))];
const mixed=t=>t===-1;
const testName=t=>mixed(t)?'Karma test':bank[t]?.name||'Test';
const hintFor=r=>bank[r.t].hints[r.focus-1];
const displayFocus=r=>hintFor(r)?.name||'Genel kavram tekrarı';
function initialProfiles(raw){
 if(raw.schema===5&&Array.isArray(raw.profiles)&&raw.profiles.length){
  profiles=raw.profiles.filter(p=>p&&typeof p.id==='string'&&p.state);
  if(!profiles.length)throw Error('Profil dosyası okunamadı.');
  activeProfile=profiles.some(p=>p.id===raw.activeProfile)?raw.activeProfile:profiles[0].id;
  for(const p of profiles){p.state=Object.assign(fresh(),p.state);if(!validGrade17(p.state.grade))p.state.grade=8;if(!p.gradeStates||typeof p.gradeStates!=='object')p.gradeStates={};}
 }else{
  const st=Object.assign(fresh(),raw);
  if(st.test?.t===6)st.test.t=-1;
  st.results.forEach(r=>{if(r.t===6)r.t=-1});
  profiles=[{id:'ilk',state:st}];activeProfile='ilk';
 }
 state=profiles.find(p=>p.id===activeProfile).state;
 if(!validGrade17(state.grade))state.grade=8;resetGameDecks17();
 for(const p of profiles)p.state.history.forEach(r=>{if(r.via==='busy')r.via='rule'});
}
function snapshot(){
 const profile=profiles.find(p=>p.id===activeProfile);if(profile)profile.state=state;
 return {schema:5,activeProfile,profiles}
}
function stopStudy(){if(studyJob){studyJob.abort();studyJob=null}}
function switchProfile(id){
 if(id===activeProfile||!profiles.some(p=>p.id===id))return;
 for(const r of state.history)if(r.via==='busy')r.via='rule';
 stopGame();clearChat();stopStudy();notes.clear();epoch++;active=null;training=null;reviewId=null;activeProfile=id;
 state=profiles.find(p=>p.id===activeProfile).state;subjectFilter=testFilter=currFilter17='Tümü';resetGameDecks17();save();home();check()
}
function createProfile(){
 const name=el('profileName')?.value.trim().slice(0,18);if(!name)return toast('Önce bir takma ad yaz.');
 if(profiles.length>=12)return toast('Bu prototipte en fazla 12 profil oluşturabilirsin.');
 const id=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7),st=fresh();st.name=name;st.grade=Number(el('newProfileGrade17')?.value)||8;
 profiles.push({id,state:st});switchProfile(id);toast('Yeni çalışma profili açıldı.')
}
function profileChooser(){
 return '<div class="card vcol"><h3>Öğrenci profilleri</h3><p class="minor">Her öğrenci için ayrı test geçmişi ve öneriler. Takma ad kullan.</p><div class="vcol">'+profiles.map((p,i)=>'<div class="profileRow apart"><div class="line"><span class="avatar">'+esc(p.state.name.charAt(0).toLocaleUpperCase('tr'))+'</span><div><b>'+esc(p.state.name)+'</b><div class="minor">'+gradeLabel17(p.state.grade||8)+' · '+p.state.history.length+' yanıt</div></div></div>'+(p.id===activeProfile?'<span class="pill">Etkin</span>':btn('profile:'+i,'Geç','arrow-right','btn compact'))+'</div>').join('')+'</div><div class="top"><label>Yeni öğrenci<input id="profileName" type="text" maxlength="18" placeholder="Takma ad"></label><label class="top">Sınıf<select id="newProfileGrade17">'+gradeOptions17(grade17())+'</select></label></div>'+btn('addProfile','Profil oluştur','plus','btn primary')+'</div>'
}
/* Count distinct unresolved questions. A correct retry closes that exact item, and older
   mistakes cannot outweigh later successful attempts on the same question. No score is a diagnosis. */
function openEvidence(scope=null){
 const seen=new Set(),out=[];
 for(const r of [...state.history].reverse()){
  if(r.parent)continue;
  const k=r.t+':'+r.i;if(seen.has(k))continue;
  seen.add(k);
  if(r.choice&&!r.fixed&&(!scope||scope.has(r.id)))out.push(r)
 }
 return out
}
function recommendationRows(scope=null){
 const evidence=[...openEvidence(scope),...(scope?[]:openGameEvidence())].sort((a,b)=>b.at-a.at),map=new Map();
 for(const r of evidence){
  if(!map.has(r.t))map.set(r.t,{t:r.t,errors:[],counts:[0,0,0,0]});
  const d=map.get(r.t);d.errors.push(r);d.counts[r.focus>=0&&r.focus<=3?r.focus:0]++;
 }
 for(const d of map.values()){
  const h=state.history.filter(r=>r.t===d.t&&!r.parent),last=new Map(h.map(r=>["test-"+r.i,r]));
  if(!scope)for(const r of gameRecords().filter(r=>r.t===d.t))last.set(r.game+"-"+r.key,r);
  d.tried=last.size;d.correct=[...last.values()].filter(r=>!r.choice||r.fixed).length;
  d.focus=[1,2,3].filter(f=>d.counts[f]>0).sort((a,b)=>d.counts[b]-d.counts[a]||a-b);
  d.score=d.errors.length*2+(d.errors.length/Math.max(1,d.tried))+Math.max(0,...d.counts.slice(1))/3;
 }
 return [...map.values()].sort((a,b)=>b.score-a.score||a.t-b.t)
}
function recommendationCard(d){
 const t=bank[d.t],r=d.errors[0],q=evidenceQuestion(r),labels=[...new Set(d.errors.map(r=>recordMisconception(r).label))];
 const n=d.errors.length,via=d.errors.filter(r=>r.via==='model').length;
 return '<article class="card recommendation"><div class="apart">'+badge(d.t)+'<span class="pill soft">'+esc(t.subject)+'</span></div><h3>'+esc(t.name)+'</h3><div class="line priority"><span class="dot off"></span><b>'+n+' tekrar bekleyen soru</b></div><p>'+esc(labels.length?labels.map(x=>tr8(x)).join(' · '):'Temel kavramları yeniden okuma')+'</p><div class="evidence"><small>Son yanlışın'+(r.game?' · '+esc(GAME_META[r.game].name):' · Test')+'</small><span>'+esc(q.q)+'</span><small>Yanıtın: '+esc(q.opts[r.choice])+'</small></div><div class="minor">'+d.correct+' / '+d.tried+' farklı soruda doğru veya pekiştirildi'+(via?' · '+via+' model analizi':'')+'</div>'+btn('personal:'+d.t,'Sana özel anlatımı aç','book-open','btn primary')+'</article>'
}
function recommendationBlock(scope=null,limit=99){
 const rows=recommendationRows(scope).slice(0,limit);
 return rows.length?'<div class="grid">'+rows.map(recommendationCard).join('')+'</div>':'<div class="card empty"><h3>'+(!state.history.length&&!gameRecords().length?'İlk testini veya oyununu tamamla':'Şimdilik açık bir tekrar önerin yok')+'</h3><p class="minor">Yanlış yanıtlarını inceleyip sana özel çalışma sırası oluşturacağız. Benzer soruyu doğru çözdüğünde öneri güncellenir.</p>'+btn('nav:2','Testlere git','list-checks','btn primary')+'</div>'
}
function personalized(){
 mount('personal',8,'Sana özel öğrenme','Test ve oyun yanıtlarından oluşturulan kişisel çalışma planı');
 const d=recommendationRows(),n=d.reduce((sum,v)=>sum+v.errors.length,0),f=d.reduce((sum,v)=>sum+v.focus.length,0);
 el('page').innerHTML='<div class="pathHero"><div><div class="label">Çalışma planın</div><h2>'+esc(state.name)+' için öneriler</h2><p>En çok zorlandığın konulardan başlayarak okuma, örnek çözüm ve pekiştirme yap.</p></div><div class="pathCounts"><div><b>'+d.length+'</b><span>Önerilen konu</span></div><div><b>'+n+'</b><span>Açık soru</span></div><div><b>'+f+'</b><span>Olası eksik</span></div></div></div><div class="section apart"><h2>Öncelik sırasına göre</h2><span class="minor">Yanlış seçeneğe ve varsa model yorumuna göre</span></div>'+recommendationBlock()+'<div class="card gap"><h3>Öneriler nasıl belirleniyor?</h3><p>Her farklı test sorusu ve oyun bilgi sorusundaki son yanıtı ve pekiştirme sonucunu kullanıyoruz. Oyun hareketleri ve yanlış kart çevirmeler öğrenme hatası sayılmaz. Tekrar bekleyen soru sayısı, denenmiş sorulardaki hata oranı ve tekrarlanan hata türleri önceliği etkiler. Öğrencinin isteğe bağlı açıklaması ve yanlış seçeneği AI modeli ile de değerlendirilir. Bunlar olası öğrenme ihtiyaçlarıdır.</p></div>'
}
function subjectBar(current,act){
 return '<div class="subjectTabs">'+['Tümü',...subjects()].map((s,i)=>'<button class="chip '+(s===current?'active':'')+'" data-do="'+act+':'+i+'">'+esc(s)+'</button>').join('')+'</div>'
}
function filteredCards(filter,isTest){
 return subjects().filter(s=>filter==='Tümü'||s===filter).map(s=>'<div class="section subjectHead"><h2>'+esc(s)+'</h2><span class="minor">'+allTopics().filter(i=>bank[i].subject===s).length+' konu</span></div>'+cards(allTopics().filter(i=>bank[i].subject===s),isTest)).join('')
}
function exampleHTML(q,title='Çözümlü örnek'){
 q=exampleDisplay8(q);
 return '<div class="readingExample"><div class="label">'+esc(title)+'</div><h3>'+esc(q.q)+'</h3>'+q.steps.map((s,i)=>'<div class="readingStep"><span>'+(i+1)+'</span><div><b>'+esc(s.title)+'</b><p>'+esc(s.s)+'</p>'+(s.f!==s.s?'<div class="exampleFormula">'+esc(s.f)+'</div>':'')+'</div></div>').join('')+'</div>'
}
function learningSection(t,idx,priority=false){
 const s=t.reading.sections[idx],h=t.hints[idx];
 return '<section class="readingSection"><h2>'+esc(h.name)+(priority?' <span class="pill soft">Önerilen tekrar</span>':'')+'</h2><p>'+esc(s.text)+'</p><div class="worked"><b>Örnek</b><p>'+esc(s.example)+'</p></div><div class="remember"><b>Aklında kalsın</b><span>'+esc(s.tip)+'</span></div></section>'
}
function lessonReader(i,personal=false,page=0){
 if(!allTopics().includes(i))return lessons();
 const t=bank[i],d=personal?recommendationRows().find(d=>d.t===i):null;
 if(personal&&!d)return lessonReader(i,false,page);
 const order=d?[...d.focus,...[1,2,3].filter(x=>!d.focus.includes(x))]:[1,2,3];
 state.last=i;if(!state.seen.includes(i))state.seen.push(i);save();
 mount('lesson',personal?8:1,personal?'Sana özel konu anlatımı':'Konu anlatımı',btn('atlasSubject:'+subjects().indexOf(t.subject),'Ders rotasına dön','arrow-left','plain'));
 const evidence=d?.errors||[],r=evidence.find(r=>r.focus===order[0])||evidence[0],q0=r?freshExample(i,r):t.items[0],first=page===0;
 const activeAI=personal?'<div class="card aiNote gap"><div class="line">'+badge(1,'brain-circuit',true)+'<div><b>Yapay öğretmeninin özgün konu anlatımı</b><div class="minor" id="adaptStatus"></div></div></div><div id="adaptText" class="top">Yanlış cevaplarından sana özel metin hazırlanıyor.</div><button class="btn compact top" id="adaptAgain" hidden>Yeniden dene</button></div>':'';
 const caseNote=d?'<div class="personalEvidence"><div class="label">Bu ders neden sana önerildi?</div><p>'+evidenceLine8(d,t)+'</p>'+[r].filter(Boolean).map(r=>'<div class="evidence top"><b>'+esc(evidenceQuestion(r).q)+'</b><small>Yanıtın: '+esc(evidenceQuestion(r).opts[r.choice])+' · Doğru: '+esc(evidenceQuestion(r).opts[0])+' · '+esc(tr8(recordMisconception(r).label))+'</small></div>').join('')+(evidence.length>1?'<details class="top"><summary>Diğer '+(evidence.length-1)+' açık soruyu görmek için tıkla</summary>'+evidence.filter(x=>x.id!==r.id).map(r=>'<div class="evidence top"><b>'+esc(evidenceQuestion(r).q)+'</b><small>Yanıtın: '+esc(evidenceQuestion(r).opts[r.choice])+' · '+esc(tr8(recordMisconception(r).label))+'</small></div>').join('')+'</details>':'')+'</div>':'';
 el('page').innerHTML='<div class="readerLayout"><div><article class="card reader"><div class="apart"><span class="label">'+esc(t.subject)+' / '+esc(t.unit)+'</span><span class="pill soft">Sayfa '+(page+1)+' / 2</span></div><h1>'+esc(t.name)+'</h1>'+(first?caseNote+activeAI+'<p class="readerLead">'+esc(t.reading.intro)+'</p>'+learningSection(t,order[0]-1,!!d?.focus.includes(order[0])):learningSection(t,order[1]-1,!!d?.focus.includes(order[1]))+learningSection(t,order[2]-1,!!d?.focus.includes(order[2]))+exampleHTML(q0,personal?'Yeni pekiştirme örneği':'Çözümlü örnek')+'<div class="takeaway"><b>Kısa özet</b><p>'+esc(t.reading.recap)+'</p></div>')+'<footer class="apart readerFoot"><span class="minor">Sayfa '+(page+1)+' / 2</span>'+ (first?btn((personal?'personalNext:':'lessonNext:')+i,'Sonraki sayfa','arrow-right','btn primary'):btn((personal?'personal:':'lesson:')+i,'Önceki sayfa','arrow-left')+btn(r?evidenceRetry(r):'test:'+i,r?(r.game?'Oyunda tekrar dene':'Benzer soruyla pekiştir'):'5 soruluk teste geç','list-checks','btn primary'))+'</footer></article></div><section class="readerSide vcol"><div class="card vcol"><div class="label">Bu derste</div>'+order.map((f,j)=>'<button class="listbtn '+((page===0&&j===0)||(page===1&&j>0)?'on':'')+'" data-do="'+(personal?(j===0?'personal:':'personalNext:'):(j===0?'lesson:':'lessonNext:'))+i+'">'+(j+1)+'. '+esc(t.hints[f-1].name)+'</button>').join('')+'<button class="listbtn" data-do="'+(personal?'personalNext:':'lessonNext:')+i+'">Çözümlü örnek</button></div><div class="card vcol"><h3>Bilgini dene</h3>'+btn(r?evidenceRetry(r):'test:'+i,r?(r.game?'Oyunda tekrar dene':'Benzer soru çöz'):'Konu testini çöz','list-checks','btn primary')+btn('askTopic:'+i,'Öğretmenime sor','brain-circuit')+(personal?btn('lesson:'+i,'Standart anlatım','book-open','plain'):'')+'</div><div class="card"><b>İçerik kaynağı</b><p class="minor top">'+labelGrade17()+' düzeyine yönelik özgün yerel açıklamalar ve örnekler. MEB kitabından birebir alıntı içermez.</p></div></section></div>';
 if(d&&first){el('adaptAgain').onclick=()=>adaptLesson7(i,d,true);adaptLesson7(i,d)}
}
