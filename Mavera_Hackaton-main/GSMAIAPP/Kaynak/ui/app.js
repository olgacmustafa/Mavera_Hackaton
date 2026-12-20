'use strict';
const el=id=>document.getElementById(id);
const ic=(key,size=19)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.85">'+(icons[key]||'')+'</svg>';
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const btn=(act,label,icon='',cls='btn')=>'<button class="'+cls+'" data-do="'+act+'">'+(icon?ic(icon):'')+label+'</button>';
const pal=[['#ddf4e8','#155c4d'],['#ede8ff','#6351a7'],['#fcebcf','#945121'],['#e2efff','#315b9b'],['#fbe2e7','#9b435d'],['#d6f2f4','#1b6776']];
const badge=(i,key=bank[i].icon,sm=false)=>'<span class="icon '+(sm?'sm':'')+'" style="--bg:'+pal[i%pal.length][0]+';--fg:'+pal[i%pal.length][1]+'">'+ic(key,sm?19:24)+'</span>';
const meter=(a,b)=>'<div class="meter"><i style="width:'+100*a/b+'%"></i></div>';
const sections=[['Keşif haritası','route'],['Konu anlatımları','book-open'],['Testler','list-checks'],['Hata defteri','notebook-pen'],['İlerlemem','chart-no-axes-column'],['Ayarlar','settings'],['Oyunlar','gamepad-2'],['Yapay öğretmenim','brain-circuit'],['Sana özel','target'],['Yapay öğretmenim','brain-circuit'],['MAVERA SMS','message-circle'],['Müfredat dizini','book-open']];
const fresh=()=>({name:'Öğrenci',grade:8,unitNotes:{},lang:'tr',history:[],seen:[],test:null,results:[],audio:true,ai:true,last:0,games:{latest:{},totals:{}}});
let selectedModel='',installedModels=[],modelFetching=false,modelSaving=false,modelRequest=0;
const notes=new Map();let state=fresh(),view='home',tab=0,model='check',serial=Promise.resolve(),saved=true,toastTimer,selected=-1,active=null,reviewId=null,returnView='home',epoch=0,training=null,tabBefore='home';
const get=(path,opt)=>fetch('api/'+path,opt).then(r=>{if(!r.ok)throw Error(r.status);return r.json()});
const post=(path,body)=>get(path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:false});
function toast(s){el('toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el('toast').textContent='',3800)}
function save(){
 const data=JSON.parse(JSON.stringify(snapshot()));serial=serial.then(()=>post('data',data)).then(()=>saved=true).catch(()=>{saved=false;toast('İlerleme kaydedilemedi. Uygulamayı kapatmadan klasör izinlerini kontrol et.')});return serial
}
let aiConfig21={mode:'gemini',geminiModel:'auto'};
function status(){
 const ready=model==='ready'&&state.ai;
 return '<button data-do="nav:5" class="pill '+(ready?'':'off')+'"><i class="dot '+(ready?'':'off')+'"></i>'+(!state.ai?'Kural modu':ready?(aiConfig21.mode==='gsm'||aiConfig21.mode==='relay'?'GSM ayarlı':'AI bağlantısı ayarlı'):model==='check'?'Bağlantı kontrolü':'AI bağlantısını ayarla')+'</button>'
}
function readModelStatus(data){model=data.model;selectedModel=typeof data.selectedModel==='string'?data.selectedModel:'';aiConfig21=data;installedModels=[]}
function updateModelUI(){
 if(el('model'))el('model').innerHTML=status();
 if(el('modelDesc'))el('modelDesc').textContent=modelMsg();
}
async function check(){
 const ticket=++modelRequest;modelFetching=true;updateModelUI();
 try{let data=await get('status');if(ticket!==modelRequest)return;readModelStatus(data)}
 catch{if(ticket!==modelRequest)return;model='off'}
 finally{if(ticket===modelRequest){modelFetching=false;updateModelUI()}}
}
function modelMsg(){
 if(modelFetching||model==='check')return 'Bağlantı kontrol ediliyor…';
 if(model==='ready')return 'Bağlantı bilgileri kayıtlı. Yapay öğretmene soru sorarak doğrulayabilirsin.';
 return 'Yapay öğretmenini kullanmak için aşağıdaki iki yöntemden birini seç.';
}
function aiSettingsHTML21(){
 const c=aiConfig21;
 const field=(id,label,val='',type='text',ph='')=>'<label class="top">'+label+'<input id="'+id+'" type="'+type+'" value="'+esc(val||'')+'" placeholder="'+esc(ph)+'" autocomplete="off"></label>';
 return `<div class="card aiCard21 aiSetup22">
 <div class="line">${badge(0,'brain-circuit')}<div><h3>Yapay öğretmeni bağla</h3><p class="minor" id="modelDesc">${esc(modelMsg())}</p></div></div>
 <div class="aiChoices22" role="group" aria-label="Bağlantı türü">
 <button type="button" id="aiPhone22" class="aiChoice22"><span class="aiChoiceIcon22">${ic('message-circle',26)}</span><b>Telefonla bağlan</b><small>İnternet olmadan · SMS</small></button>
 <button type="button" id="aiInternet22" class="aiChoice22"><span class="aiChoiceIcon22">${ic('wifi',26)}</span><b>İnternetle bağlan</b><small>Gemini · tüm AI özellikleri</small></button>
 </div>
 <div id="aiModeHelp21" class="aiInfo22"></div>
 <div id="gsmImport22" class="top">
 <label class="aiFile22">${ic('folder-open',22)}<div><b>Arkadaşının GSMAIAPP ZIP dosyasını seç</b><small>ZIP'i açmana veya kod çalıştırmana gerek yok.</small></div><span class="aiFileAction22">Dosya seç</span><input type="file" id="aiImport21" accept=".zip,.env,application/zip,text/plain"></label>
 <p id="aiImportStatus22" class="minor top"></p>
 </div>
 <div id="geminiFields21">${field('gemKey21','Gemini API anahtarı','','password',c.hasGeminiKey?'Anahtar bu oturumda kayıtlı':'Google AI Studio anahtarını yapıştır')}<small class="minor">Anahtar alma adresi: aistudio.google.com/apikey</small></div>
 <div id="gsmConsent22"><label class="line top"><input type="checkbox" id="gsmAgree21" ${c.smsConsent?'checked':''}> SMS ücretini ve soruların telefon üzerinden gönderilmesini kabul ediyorum.</label></div>
 <div class="wrap gap"><button id="aiTest21" class="btn primary">${ic('link',18)} Bağlan</button><button id="aiGo22" class="btn" data-do="nav:7" hidden>Yapay öğretmene git ${ic('arrow-right')}</button></div>
 <p id="aiFeedback21" class="minor top" role="status"></p>
 <details id="aiAdvanced22" class="aiAdvanced22"><summary>Bağlantı bilgilerini düzenle</summary>
 <label class="top">Teknik bağlantı türü<select id="aiMode21"><option value="gsm">Arkadaşının SMS bağlantısı</option><option value="gemini">Doğrudan Gemini</option><option value="relay">MAVERA gelişmiş SMS (özel kurulum)</option><option value="central">Arkadaşının HTTPS API'si (özel kurulum)</option></select></label>
 <div id="gsmFields21">${field('gsmGateway21','Telefondaki Local address',c.gateway,'text','http://192.168.1.10:8080')}${field('gsmUser21','Kullanıcı adı',c.user,'text','sms')}${field('gsmPass21','Telefon uygulamasının şifresi','','password',c.hasPassword?'Bellekte kayıtlı':'Gateway şifresi')}${field('gsmCentral21','Arkadaşının SMS alan telefon numarası',c.central,'tel','+905...')}</div>
 <div id="centralFields21">${field('apiUrl21','API adresi',c.apiUrl,'text','https://...')}${field('apiKey21','API anahtarı','','password',c.hasAPIKey?'Bellekte kayıtlı':'X-API-Key')}${field('studentPhone21','Öğrenci numarası',c.phone,'tel','+905...')}</div>
 <div id="geminiAdvanced22">${field('gemModel21','Model (otomatik bırakabilirsin)',c.geminiModel||'auto','text','auto')}</div>
 </details>
 <p class="minor">Anahtar ve şifreler yalnızca uygulama açıkken bellekte kalır. Kişisel bilgi paylaşma.</p>
 <label class="line gap top"><input type="checkbox" id="useai" ${state.ai?'checked':''}> Yapay zekâyı kullan</label><label class="line top"><input type="checkbox" id="useaudio" ${state.audio?'checked':''}> Sesli anlatımı aç</label>
 </div>`;
}
function bindAISettings21(){
 const mode=el('aiMode21');
 mode.value=aiConfig21.mode==='gemini'&&aiConfig21.model!=='ready'?'gsm':aiConfig21.mode||'gsm';
 const syncMode=()=>{
  const m=mode.value,phone=m==='gsm'||m==='relay';
  el('gsmImport22').hidden=m!=='gsm';el('gsmFields21').hidden=!phone;
  el('gsmConsent22').hidden=!phone;el('centralFields21').hidden=m!=='central';el('geminiFields21').hidden=m!=='gemini';el('geminiAdvanced22').hidden=m!=='gemini';
  for(const [id,on] of [['aiPhone22',phone],['aiInternet22',!phone]]){el(id).classList.toggle('selected',on);el(id).setAttribute('aria-pressed',String(on))}
  el('aiModeHelp21').textContent=({gemini:'API anahtarını gir ve Bağlan’a bas. Sohbet, kişisel anlatım ve video senaryoları Gemini ile hazırlanır.',gsm:'Dosyayı seç, SMS iznini ver, Bağlan’a bas. Telefonundaki SMS Gateway açık olmalı. Arkadaşının çalışan SMS sistemi sohbeti yanıtlar. Video ve hazır dersler cihazda çalışır; yeni Gemini ders/video senaryoları için internetli kullanım önerilir.',relay:'Bu özel yöntem karşı tarafta MAVERA SMS kurulumunu gerektirir.',central:'Bu özel yöntem arkadaşının çalışan /chat API adresini gerektirir.'})[m];
  el('aiGo22').hidden=true;
 };
 mode.onchange=syncMode;syncMode();
 const choose=m=>{mode.value=m;el('aiAdvanced22').open=false;el('aiFeedback21').textContent='';syncMode()};
 el('aiPhone22').onclick=()=>choose('gsm');el('aiInternet22').onclick=()=>choose('gemini');
 const collect=()=>({mode:mode.value,geminiKey:el('gemKey21').value,geminiModel:el('gemModel21').value,apiUrl:el('apiUrl21').value,apiKey:el('apiKey21').value,phone:el('studentPhone21').value,gateway:el('gsmGateway21').value,user:el('gsmUser21').value,password:el('gsmPass21').value,central:el('gsmCentral21').value,smsConsent:el('gsmAgree21').checked});
 const run=async()=>{
  const msg=el('aiFeedback21'),button=el('aiTest21');const cfg=collect();const ph=cfg.mode==='gsm'||cfg.mode==='relay';
  if(ph&&!cfg.smsConsent){msg.textContent='Önce SMS ücretini kabul ettiğini işaretle.';return}
  if(ph&&(!cfg.gateway||!cfg.user||!cfg.central||(!cfg.password&&!aiConfig21.hasPassword))){msg.textContent='Önce arkadaşının ZIP dosyasını seç veya aşağıdaki bağlantı bilgilerini doldur.';el('aiAdvanced22').open=true;return}
  button.disabled=true;el('aiPhone22').disabled=el('aiInternet22').disabled=mode.disabled=true;el('aiImport21').disabled=true;msg.textContent='Bağlanılıyor…';el('aiGo22').hidden=true;
  try{
   let x=await post('ai/config',cfg);if(!x.ok)throw Error(x.error);
   readModelStatus(x.status);state.ai=true;save();updateModelUI();studyCache.clear();
   if(view!=='settings'||!el('useai'))return;
   el('useai').checked=true;for(const id of ['gemKey21','apiKey21','gsmPass21']){el(id).value='';el(id).placeholder='Bu oturumda kayıtlı (varsa)'}
   x=await post('ai/check',{});if(!x.ok)throw Error(x.error);
   readModelStatus(x.status);updateModelUI();
   msg.textContent=ph?'Telefon bağlantısı başarılı. Yapay öğretmene git ve bir soru gönder. Gerçek SMS cevabı o zaman doğrulanacak.':cfg.mode==='central'?'Sunucuya ulaşıldı. Yapay öğretmende bir soru sorarak yanıtı dene.':'Gemini erişimi doğrulandı. Yapay öğretmene git ve soru sor.';
   if(el('aiGo22'))el('aiGo22').hidden=false;
  }catch(e){
   msg.textContent=(ph?'Telefon bağlantısı kurulamadı. SMS Gateway uygulamasının açık ve bilgisayarın aynı ağda olduğunu kontrol et. ': 'Bağlantı kurulamadı. ')+(e.message||'Bilgileri kontrol et.');
   if(ph&&el('aiAdvanced22'))el('aiAdvanced22').open=true;
  }finally{if(el('aiTest21')){el('aiTest21').disabled=false;el('aiPhone22').disabled=el('aiInternet22').disabled=mode.disabled=false;el('aiImport21').disabled=false}}
 };
 el('aiTest21').onclick=run;
 el('aiImport21').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const msg=el('aiImportStatus22');msg.textContent='Dosya okunuyor…';
  el('aiTest21').disabled=true;el('aiPhone22').disabled=el('aiInternet22').disabled=true;mode.disabled=true;
  try{
   if(f.size>64*1024*1024)throw Error('Dosya 64 MB sınırını aşıyor. İçindeki .env dosyasını seç.');
   const r=await fetch('api/ai/import',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:f});
   if(!r.ok)throw Error('Dosya okunamadı.');
   const x=await r.json();if(!x.ok)throw Error(x.error);
   if(view!=='settings'||!el('aiImport21'))return;
   for(const id of ['apiUrl21','apiKey21','studentPhone21','gsmGateway21','gsmUser21','gsmPass21','gsmCentral21','gemKey21'])el(id).value=x.import.fields[id]||'';
   mode.value=x.import.mode;el('gsmAgree21').checked=false;syncMode();el('aiFeedback21').textContent='';
   msg.textContent='✓ '+f.name+' — Bağlantı bilgileri alındı. SMS iznini işaretle ve Bağlan’a bas.';
   if(x.import.mode!=='gsm'){el('aiAdvanced22').open=true;el('aiFeedback21').textContent='Dosyada GSM bilgisi bulunmadı; mevcut bağlantı bilgileri açıldı.'}
   else if(!el('gsmGateway21').value||!el('gsmUser21').value||!el('gsmPass21').value||!el('gsmCentral21').value){el('aiAdvanced22').open=true;msg.textContent='Dosyada bazı bağlantı bilgileri eksik. Açılan alanları doldur.'}
  }catch(err){msg.textContent=err.message||'Dosya okunamadı.'}
  finally{e.target.value='';if(el('aiTest21')){el('aiTest21').disabled=false;el('aiPhone22').disabled=el('aiInternet22').disabled=mode.disabled=false}}
 };
}
function mount(key,index,title,subtitle=labelGrade17()+' • MAVERA'){
 window.MaveraRooms20?.dispose();stopAtlas18();stopCurriculum17();stopSMSView9();stopGame();leaveChat();stopStudy();closePlayer();view=key;tab=index;
 document.body.classList.remove('navOpen11');document.body.dataset.view=key;
 const navGroup=(label,indices)=>'<div class="navGroup11"><div class="navGroupLabel11">'+esc(label)+'</div>'+indices.map(j=>{const [name,icon]=sections[j];return '<button title="'+esc(name)+'" aria-label="'+esc(name)+'" data-do="nav:'+j+'" class="nav '+(tab===j?'on':'')+'" '+(tab===j?'aria-current="page"':'')+'>'+ic(icon,20)+'<span>'+esc(name)+'</span></button>'}).join('')+'</div>';
 el('bar').innerHTML='<button class="logo" data-do="nav:0" aria-label="MAVERA ana sayfa"><img src="mavera-mark25.png" alt=""><span>MAVERA<small>NEXUS · V25</small></span></button><div class="navScroll11">'+navGroup('Yolculuk',[0,8,1,2,11,6])+navGroup('Rehber',[7])+navGroup('Gelişim',[3,4])+navGroup('Tercihler',[5,10])+'</div><button data-do="nav:5" class="sidefoot line"><span class="avatar">'+esc(state.name[0].toLocaleUpperCase('tr'))+'</span><div class="name"><b>'+esc(state.name.slice(0,14))+'</b><small>'+labelGrade17()+'</small></div>'+ic('chevron-right',16)+'</button>';
 el('header').innerHTML='<div class="headerTitle11"><button data-do="menu11" id="navToggle11" class="menuToggle11" aria-label="Menü" aria-expanded="false">'+ic('menu',23)+'</button><div><h1>'+esc(title)+'</h1><p class="minor">'+subtitle+'</p></div></div><div class="line headerActions8">'+gradePicker17()+languagePicker8()+'<span class="localBadge11">'+ic('wifi-off',16)+' Yerel içerik</span><span id="model">'+status()+'</span></div>';
 el('gradeSelect17').onchange=e=>applyGrade17(e.target.value);el('langSelect').onchange=e=>changeLanguage8(e.target.value);startLocalization8();el('page').innerHTML='';el('page').classList.remove('pageEnter13');void el('page').offsetWidth;el('page').classList.add('pageEnter13');window.scrollTo(0,0);
 if(['curriculum','lessons'].includes(key))el('roomStage20').hidden=true;else mountRoom22(key)
}
function mountRoom22(key){
 window.MaveraRooms20?.mount(key,()=>({grade:grade17(),history:state.history,answers:state.history.length,mistakes:mistakes().length+openGameEvidence().length,thinking:!!flight,speaking:!!speaker&&!speaker.paused,game:gameSession,gamePoints:gameStats().points,quiz:state.test?'Soru '+(state.test.at+1)+' / '+state.test.ids.length:'Pekiştirme'}));
}
const hist=(t=null)=>state.history.filter(r=>t===null||r.t===t);
const mistakes=()=>openEvidence();
const find=id=>state.history.find(r=>r.id===id);
const pct=h=>h.length?Math.round(h.filter(e=>!e.choice).length*100/h.length):0;
const date=ms=>new Date(ms).toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
function stats(){
 let h=hist();
 return '<div class="grid stats gap">'+[[3,'list-checks',h.length,'Test yanıtı'],[0,'target',h.length?'%'+pct(h):'—','Doğru oranı'],[2,'notebook-pen',mistakes().length+openGameEvidence().length,'Tekrar bekleyen']].map(([i,k,n,s])=>'<div class="card metric">'+badge(i,k)+'<div><b>'+n+'</b><small>'+s+'</small></div></div>').join('')+'</div>'
}
function art(){
 return `<svg class="art" viewBox="0 0 440 275" role="img" aria-label="Kareli zemin üzerinde dik üçgen ve kenarlarına çizilmiş kareler">
 <defs><pattern id="dot" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="1.6" cy="1.6" r="1.3" fill="#a4f1db" opacity=".29"/></pattern><pattern id="paper" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M0 24V0H24" fill="none" stroke="#0f5246" stroke-width="1.6" opacity=".45"/></pattern></defs>
 <rect x="0" y="0" width="440" height="275" fill="url(#dot)"/>
 <g transform="translate(217,169) scale(.85) rotate(-12)">
 <g fill="#082e2d" opacity=".5" transform="translate(4 8)"><path d="M0 0H96V96H0ZM0 0V-72H-72V0ZM0 -72L72 -168L168 -96L96 0Z"/></g>
 <g transform="translate(0 -72) rotate(-53.13)"><rect width="120" height="120" rx="3" fill="#9aead0"/><rect width="120" height="120" fill="url(#paper)"/></g>
 <rect x="-72" y="-72" width="72" height="72" rx="3" fill="#ffcf81"/><rect x="-72" y="-72" width="72" height="72" fill="url(#paper)"/>
 <rect width="96" height="96" rx="3" fill="#a8baf8"/><rect width="96" height="96" fill="url(#paper)"/>
 <path d="M0 0H96L0 -72Z" fill="#135547" stroke="#fffbe6" stroke-width="3"/><path d="M0 -15H15V0" fill="none" stroke="#fffbe6" stroke-width="3"/></g>
 <g font-size="20" font-weight="800" fill="#caefdc"><text x="48" y="69" transform="rotate(-12 48 69)">√25</text><text x="68" y="217" transform="rotate(9 68 217)">a² + b²</text></g><path d="M98 97Q92 135 157 144l-11 -10m11 10l-15 4" fill="none" stroke="#c4ecdf" stroke-width="2.5" stroke-linecap="round"/><path d="M385 164l5 17 15 5-15 5-5 17-5-17-15-5 15-5Z" fill="#ffcf81"/></svg>`
}
function cards(ids,test=false){
 return '<div class="grid">'+ids.map(i=>{
  const t=bank[i],h=hist(i),last=state.results.findLast(r=>r.t===i),read=state.seen.includes(i);
  return `<div class="card topic"><div class="apart">${badge(i)}<span class="pill soft">${test?'5 soru':t.subject}</span></div><h3>${t.name}</h3><p>${t.desc}</p>
  ${test?'<div class="minor">'+(last?'Son sonuç '+last.score+' / 5':'Henüz tamamlanmadı')+'</div>':(h.length?'<div class="apart minor"><span>'+h.length+' yanıt</span><span>%'+pct(h)+' doğru</span></div>'+meter(pct(h),100):'<small>'+(read?'Dersi açtın':'2 sayfa · örnekli anlatım')+'</small>')}
  <div class="line top">${test?btn('test:'+i,'Teste başla','play','btn primary'):btn('lesson:'+i,'Dersi aç','book-open')+btn('test:'+i,'Test','list-checks')}</div></div>`
 }).join('')+'</div>'
}
function home(){ atlasHome18(); }
function lessons(){school22('lessons')}
function tests(){
 mount('tests',2,'Testler','Yanlış cevaplarından sana özel çalışma önerileri oluşur.');
 el('page').innerHTML=(state.test?'<div class="card apart"><div><b>'+testName(state.test.t)+'</b><p>Devam eden test · '+(state.test.at+1)+'. soru</p></div>'+btn('resume','Devam et','play','btn primary')+'</div>':'')+
 '<div class="card apart '+(state.test?'gap':'')+'"><div class="line">'+badge(1,'layers')+'<div><h3>Karma test</h3><p class="minor">Her konudan bir soru • '+allTopics().length+' soru</p></div></div>'+btn('test:-1','Karma teste başla','list-checks','btn primary')+'</div><div class="card apart gap"><div><h3>Yapay öğretmenim</h3><p class="minor">Test dışında merak ettiğin soruları öğretmenine sor.</p></div>'+btn('nav:7','Öğretmenime sor','brain-circuit','btn')+'</div><div class="section"><h2>Konu testleri</h2></div>'+subjectBar(testFilter,'testSubject')+filteredCards(testFilter,true)
}
const board=()=>`<div id="board" class="board"><canvas id="canvas" width="1200" height="612" role="img" aria-label="Adım adım çözüm animasyonu"></canvas><div id="caption" class="caption" aria-live="polite"></div><div class="controls"><button id="prev" aria-label="Önceki adım">${ic('skip-back')}</button><button id="play" aria-label="Oynat veya duraklat">${ic('play')}</button><button id="next" aria-label="Sonraki adım">${ic('skip-forward')}</button><input id="seek" type="range" min="0" max="1000" aria-label="Adımın konumu"><small style="color:white" id="count"></small><button id="rate" aria-label="Hız">1×</button><button id="mute" aria-label="Sesi değiştir">${ic(state.audio?'volume-2':'volume-x')}</button><button id="expand" aria-label="Tam ekran">${ic('expand')}</button></div><div id="process"></div></div><div id="record"></div>`;
const controls=steps=>steps.map((s,i)=>'<button class="listbtn" data-step="'+i+'">'+(i+1)+'. '+esc(s.head||s.title)+' '+ic('play',15)+'</button>').join('');
function baseSteps(q){
 const steps=q.steps.map((s,i)=>({...s,i}));
 if(q.custom){
  let [a,b,c,d]=q.v,x=d?b:c,k=d?c:b,n=Math.round(x*x);
  const result=String(+x.toFixed(2)).replace('.',',');
  steps[0].s=d?'Bir dik kenar '+a+', hipotenüs '+k+'. Eksik dik kenarı arıyoruz.':'Dik kenarlar '+a+' ve '+k+'. Dik açının karşısındaki hipotenüsü arıyoruz.';
  steps[1].s=d?k*k+' sayısından '+a*a+' çıkaralım. Aradığımız kenarın karesi '+n+' olur.':a*a+' ile '+k*k+' toplamı '+n+' eder. Bu, hipotenüsün karesidir.';
  steps[2].s='Alanı biliyoruz. Uzunluğa dönmek için '+n+' sayısının pozitif karekökünü alalım. Sonuç '+(Number.isInteger(x)?'':'yaklaşık ')+result+'.';
 }
 return steps
}
function lesson(i){lessonReader(i,false,0)}
function confirmBox(title,body,action,label){
 const m=el('modal');m.innerHTML='<h2>'+title+'</h2><p class="top">'+body+'</p><div class="wrap gap">'+btn('cancel','Vazgeç')+btn(action,label,'','btn primary')+'</div>';m.showModal()
}
function start(t,force=false){
 if(!mixed(t)&&!allTopics().includes(t))return tests();
 const old=state.test;
 if(old&&!force){if(old.t===t)return resume();return confirmBox('Yeni teste geçilsin mi?','Yarım kalan testin kapanır. Verdiğin yanıtlar ve hata defterin korunur.','force:'+t,'Yeni testi başlat')}
 const ids=mixed(t)?allTopics().map(i=>[i,1+hist(i).filter(e=>!e.parent).length%5]):[1,2,3,4,5].map(k=>[t,k]);
 state.test={ids,t,at:0,answers:[]};save();resume()
}
function resume(){
 if(!state.test)return tests();
 const test=state.test;training=null;
 active={t:test.ids[test.at][0],i:test.ids[test.at][1],answered:test.answers[test.at]||null};
 quiz()
}
function retry(id){
 const r=find(id);if(!r)return notebook();
 const source=r.parent?find(r.parent):r;
 training=source.id;active={t:r.t,i:r.i<=5?r.i+5:r.i-5,answered:null};quiz()
}
function quiz(){
 if(!active)return tests();selected=-1;
 const {t,i,answered}=active,T=bank[t],q=T.items[i],test=state.test;
 const record=answered?find(answered):null,L=questionDisplay8(t,q);
 mount('quiz',training?3:2,training?'Benzer soru':mixed(test.t)?'Karma test':T.name,training?'Anlatımdan sonra benzer bir soruyla dene.':'Yanıtladığın sorular bu cihazda saklanır.');
 el('page').innerHTML=`<div class="split"><div class="card quiz"><div class="apart"><span class="pill">${T.name}</span><b class="minor">${training?'Pekiştirme':'Soru '+(test.at+1)+' / '+test.ids.length}</b></div>
 ${training?'':'<div class="lines">'+test.ids.map((_,j)=>'<i class="'+(test.answers[j]?find(test.answers[j]).choice?'no':'on':j===test.at?'on':'')+'"></i>').join('')+'</div>'}
 <h2>${esc(L.q)}</h2><div class="two">${q.order.map((n,j)=>`<button class="answer" aria-pressed="false" data-do="pick:${n}" data-val="${n}"><span class="letter">${'ABCD'[j]}</span>${esc(L.opts[n])}</button>`).join('')}</div>
 <div id="sendArea" class="gap"><label>Nasıl düşündün? <span class="minor">İsteğe bağlı</span><textarea maxlength="240" placeholder="Hangi işlemi yaptığını yazabilirsin." id="thinking" rows="2"></textarea></label>
 <div class="apart top"><span class="minor">Kişisel bilgi yazma.</span><button id="submit" class="btn primary" disabled data-do="submit">Yanıtı kontrol et ${ic('check')}</button></div></div><div id="feedback"></div></div>
 <div class="vcol"><div class="card"><div class="line">${badge(t,'lightbulb')}<h3>Bir ipucu</h3></div><div id="hint" class="top">${btn('hint','İpucunu aç','','plain')}</div></div>
 <div class="card"><b>${training?'Tekrar çalışması':'Test durumu'}</b><p class="minor top">${training?'Benzer sorunun sonucu ayrı kaydedilir. İlk test puanın değişmez.':test.answers.length+' yanıt kaydedildi. Kaldığın yerden devam edebilirsin.'}</p><div class="wrap gap">${training?btn('nav:3','Hata defteri','notebook-pen'):btn('nav:2','Testlere dön','arrow-left')}${training&&test?btn('resume','Teste dön','arrow-right','btn primary'):''}</div></div></div></div>`;
 if(record)feedback(record)
}
function choose(n){
 if(active.answered)return;
 selected=n;document.querySelectorAll('[data-val]').forEach(b=>{b.classList.toggle('sel',+b.dataset.val===n);b.setAttribute('aria-pressed',+b.dataset.val===n)});el('submit').disabled=false
}
function submit(){
 if(active.answered||selected<0)return;
 const {t,i}=active,now=Date.now(),r={id:now,t,i,choice:selected,at:now,parent:training,focus:bank[t].items[i].focusMap[selected],style:'ipucu',repeat:2,via:'rule',fixed:false};
 const note=el('thinking').value.trim();if(note)notes.set(now,note);
 active.answered=now;state.last=t;
 if(training){if(!selected){find(training).fixed=true; const original=find(training); for(const old of state.history)if(old.t===original.t&&old.i===original.i&&!old.parent&&old.choice)old.fixed=true}}
 else state.test.answers.push(now);
 state.history.push(r);save();
 if(r.choice&&state.ai&&note.trim())analyze(r,note);
 feedback(r)
}
async function analyze(r,note){
 const seq=epoch,t=bank[r.t],q=t.items[r.i];
 r.via='busy';
 try{
 const info={sinif:grade17(),konu:t.name,soru:q.q,cevap:q.opts[r.choice],dogru:q.opts[0],aday:r.focus,ogrenciNotu:note,
 hatalar:t.hints.map((h,k)=>(k+1)+'. '+h.name+': '+h.s),secenekHataEslesmesi:q.opts.slice(1).map((o,j)=>({cevap:o,odak:q.focusMap[j+1]})),adimlar:q.steps.map((s,k)=>(k+1)+'. '+s.title),
 sonHatalar:hist(r.t).filter(x=>x.choice).slice(-5).map(x=>x.focus)};
 const p=await post('plan',info);
 if(!p.ok)throw Error();
 if(seq!==epoch)return; if(note.trim())r.focus=+p.focus; r.style=p.style;r.repeat=+p.repeat;r.via='model';r.ms=p.ms;r.load=p.load;r.eval=p.eval;model='ready'
 }catch{r.via='offline'}
 if(seq!==epoch)return;save();
 if(el('model'))el('model').innerHTML=status();
 if(view==='quiz'&&active?.answered===r.id)feedback(r);
 if(view==='review'&&reviewId===r.id&&el('planstatus'))el('planstatus').innerHTML=planLabel(r); if(view==='personal')personalized(); if(view==='summary'&&el('summaryRecs'))el('summaryRecs').innerHTML=recommendationBlock(new Set(state.results[+el('summaryRecs').dataset.index].ids));
}
function planLabel(r){
 return '<div class="minor top">'+(r.via==='busy'?'Model yanlış yanıtı inceliyor…':r.via==='model'?'AI analizi · '+(r.ms/1000).toFixed(1)+' sn · '+({ipucu:'İpucu',ayrintili:'Ayrıntılı tekrar',gorsel:'Görsel örnek'}[r.style]):r.via==='offline'?'Model yanıt vermedi. Yerel hata eşleştirmesi kullanılıyor.':'Yerel çözüm')+'</div>'
}
function feedback(r){
 const {choice:n,t,i}=r,q=bank[t].items[i],last=state.test&&state.test.at===state.test.ids.length-1;
 el('sendArea').hidden=true;
 document.querySelectorAll('[data-val]').forEach(b=>{b.disabled=true;let v=+b.dataset.val;b.className='answer '+(!v?'good':v===n?'bad':'');b.setAttribute('aria-pressed',v===n);if(v===0||v===n){if(!b.querySelector('svg'))b.insertAdjacentHTML('beforeend',ic(!v?'circle-check':'circle-x'))}});
 let h=bank[t].hints[r.focus-1],L=questionDisplay8(t,q),M=misDisplay8(r),xpLine=!n?atlasAnswerXP18(r):'';
 el('feedback').innerHTML=`<div class="feedback ${n?'no':''}"><b>${n?(currentLang()==='en'?'Correct answer: ':currentLang()==='ar'?'الإجابة الصحيحة: ':'Doğru yanıt ')+L.opts[0]:'Doğru! '+(training?'Bu hatayı kapattın.':'')}</b>${xpLine}<p>${n?(tr8('Olası hata')+' • '+M.label+'. '+M.correction):(currentLang()==='tr'||t>=14?q.steps[2].s:L.why)}</p>${n?planLabel(r):''}</div><div class="wrap gap">${btn('ask:'+r.id,'Öğretmenime sor','brain-circuit')}${btn('review:'+r.id,'Soru çözüm videosu','play','btn')+(n&&!r.parent?btn('personal:'+t,'Sana özel konu anlatımı','book-open','btn primary'):'')}${training?(n?btn('retry:'+r.id,'Yeniden dene','refresh-cw'):'')+btn(state.test?'resume':'nav:3',state.test?'Teste dön':'Deftere dön','arrow-right','btn'):btn('advance',last?'Testi bitir':'Sonraki soru','arrow-right',n?'btn':'btn primary')}</div>`;
 if(innerHeight<830)el('feedback').scrollIntoView({block:'nearest',behavior:'smooth'})
}
function advance(){
 let test=state.test;if(!test||!test.answers[test.at])return;
 if(test.at<test.ids.length-1){test.at++;save();return resume()}
 let result={t:test.t,ids:test.answers,score:test.answers.filter(id=>!find(id).choice).length,at:Date.now()};state.results.unshift(result);state.test=null;save();summary(0)
}
function summary(j){
 const result=state.results[j];if(!result)return progress();const correct=result.score,total=result.ids.length;
 mount('summary',2,'Test sonucu',testName(result.t));
 el('page').innerHTML=atlasTestBanner18(result)+'<div class="card apart gap"><div><div class="label">İlk yanıtlar</div><h2 class="top">'+correct+' doğru · '+(total-correct)+' yanlış</h2></div><div class="wrap">'+btn('nav:0','Haritaya dön','route','btn primary')+btn('nav:8','Kişisel çalışma planım','target')+btn('test:'+result.t,'Yeniden çöz','refresh-cw')+'</div></div><div class="section apart"><h2>Bu teste göre sana özel konular</h2></div>'+'<div id="summaryRecs" data-index="'+j+'">'+recommendationBlock(new Set(result.ids))+'</div><div class="section"><h2>Yanıt ayrıntıları</h2></div><div class="card">'+result.ids.map(id=>row(find(id))).join('')+'</div>'
}
function review(id){
 const r=find(id);if(!r)return notebook();reviewId=id;
 const t=bank[r.t],q=t.items[r.i],h=hintFor(r),steps=baseSteps(q);
 mount('review',2,'Soru çözümü',t.subject+' • '+t.name);
 const possible=r.choice?'<p class="top">Olası hata • <b>'+esc(recordMisconception(r).label)+'</b></p><div id="planstatus">'+planLabel(r)+'</div>':'';
 el('page').innerHTML=`<div class="split"><section><div class="card"><div class="label">Soru</div><h2 class="top">${esc(questionDisplay8(r.t,q).q)}</h2><div class="wrap gap"><span class="pill ${r.choice?'off':''}">${tr8("Yanıtın")} • ${esc(questionDisplay8(r.t,q).opts[r.choice])}</span>${r.choice?'<span class="pill">Doğru • '+esc(questionDisplay8(r.t,q).opts[0])+'</span>':''}</div>${possible}</div>
 <div class="card gap" id="filmPrompt"><div class="line">${badge(r.t,'play')}<div><h3>Soru çözüm videosu</h3><p class="minor">Bu soruya ait çizimleri ve Türkçe sesi cihazında oluştur.</p></div></div><div class="wrap gap"><button class="btn primary" id="makeVideo">${ic('play')} Videoyu oluştur</button><span class="minor">Model ve ses üretimi zaman alabilir.</span></div></div><div id="videoArea" class="gap" hidden>${board()}</div>
 <div class="card gap">${exampleHTML(q,'Yazılı çözüm')}</div></section><section class="vcol"><div class="card vcol"><h3>Sonraki adım</h3>${r.choice?btn((recommendationRows().some(d=>d.t===r.t)?'personal:':'lesson:')+r.t,'Sana özel konu anlatımı','book-open','btn primary')+btn('retry:'+id,'Benzer soru çöz','target'):''}${btn('ask:'+id,'Öğretmenime sor','brain-circuit')}${state.test?btn('resume','Teste dön','arrow-left'):btn('nav:3','Hata defteri','notebook-pen')}${btn('lesson:'+r.t,'Konuyu oku','book-open','plain')}</div><div class="card vcol" id="videoSteps" hidden><b>Video bölümleri</b>${controls(steps)}</div></section></div>`;
 el('makeVideo').onclick=()=>{
  el('videoArea').hidden=false;el('videoSteps').hidden=false;el('makeVideo').textContent='Yeniden üret';
  playLesson(r.t,q,steps,'',{record:r});el('videoArea').scrollIntoView({block:'start',behavior:'smooth'})
 }
}
function row(r){
 let t=bank[r.t],q=t.items[r.i],h=t.hints[r.focus-1];
 return `<div class="rec"><div class="apart"><div class="line">${badge(r.t,t.icon,true)}<div><b>${t.name}</b> <small> · ${date(r.at)}</small></div></div><span class="pill ${r.choice&&!r.fixed?'off':''}">${r.choice?r.fixed?'Pekiştirildi':'Tekrar gerekli':'Doğru'}</span></div>
 <p>${q.q}</p><div class="apart"><div class="minor">Yanıtın <b>${q.opts[r.choice]}</b> ${r.choice?' · Doğru <b>'+q.opts[0]+'</b> · '+(h?h.name:'Genel tekrar'):''}</div>
 <div class="line">${btn('review:'+r.id,'Soru çözüm videosu','play','plain')}${r.choice&&!r.fixed?btn('retry:'+r.id,'Benzer soru','target','btn compact'):''}</div></div></div>`
}
function notebook(all=false){
 mount('notebook',3,'Hata defteri','Benzer soruyu doğru çözdüğünde ilk hatan pekiştirildi olarak işaretlenir.');
 const h=all?hist().filter(r=>r.choice&&!r.parent&&r.fixed).reverse():mistakes();
 el('page').innerHTML='<div class="wrap">'+btn('nav:3','Tekrar bekleyen ('+mistakes().length+')','','btn '+(!all?'primary':''))+btn('fixed','Pekiştirilenler','','btn '+(all?'primary':''))+'</div><div class="card gap">'+(h.length?h.map(row).join(''):'<div class="empty">'+badge(0,'notebook-pen')+'<h2>'+(all?'Henüz pekiştirilen soru yok':'Tekrar bekleyen soru yok')+'</h2><p class="muted">'+(all?'Hata defterinden benzer bir soru açıp doğru yanıtla.':'Yanlış yanıtların ve sana özel çözümler burada görünür.')+'</p>'+btn('nav:2','Testleri aç','list-checks','btn primary')+'</div>')+'</div>'+(!all?gameEvidenceHTML():'')
}
function progress(){
 mount('progress',4,'İlerlemem','Tüm yanıtların ve pekiştirme çalışmaların • Bu cihaz');
 const focus={};for(const r of [...mistakes(),...openGameEvidence()]){const name=bank[r.t].hints[r.focus-1]?.name||bank[r.t].name;focus[name]=(focus[name]||0)+1}
 const top=Object.entries(focus).sort((a,b)=>b[1]-a[1]).slice(0,3);
 el('page').innerHTML=atlasProgress18()+stats()+gameProgressHTML()+'<div class="split gap"><div class="card"><h2>Konu dağılımı</h2>'+allTopics().map(i=>{
  const t=bank[i],h=hist(i);return '<div class="rec"><div class="apart"><div class="line">'+badge(i,t.icon,true)+'<b>'+t.name+'</b></div><small>'+(h.length?h.filter(r=>r.choice===0).length+' / '+h.length+' doğru':'Yanıt yok')+'</small></div><div class="top">'+meter(pct(h),100)+'</div></div>'
 }).join('')+'</div><div class="vcol"><div class="card"><h3>Önerilen tekrarlar</h3>'+(top.length?top.map(([s,v])=>'<div class="apart rec"><b>'+s+'</b><small>'+v+' soru</small></div>').join(''):'<p class="minor top">Yanlış yanıtlardaki olası eksikler burada sıralanır.</p>')+'<div class="top">'+btn('nav:3','Hata defterini aç','arrow-right','plain')+'</div></div><div class="card"><h3>Test geçmişi</h3>'+(state.results.length?state.results.map((r,j)=>'<div class="rec apart"><div><b>'+(testName(r.t))+'</b><p class="minor">'+date(r.at)+'</p></div>'+btn('summary:'+j,r.score+' / '+r.ids.length,'chevron-right','plain')+'</div>').join(''):'<p class="minor top">Henüz tamamlanan test yok.</p>')+'</div></div></div>'
}
function settings(){
 mount('settings',5,'Ayarlar','Yapay öğretmen ve çalışma tercihleri');
 el('page').innerHTML=`<div class="two"><div class="vcol">
 ${aiSettingsHTML21()}
 <div class="card"><h3>Profil</h3><label class="top">Sınıf<select id="settingsGrade17">${gradeOptions17(grade17())}</select></label><label class="top">Takma ad<input type="text" id="nickname" maxlength="18" value="${esc(state.name)}"></label><div class="top">${btn('name','Kaydet','check','btn primary')}</div></div>
 </div><div class="vcol">${profileChooser()}<div class="card"><h3>Verilerim</h3><p class="minor top">İlerleme kayıtları bu cihazda saklanır.</p><div class="top">${btn('reset','İlerlemeyi sıfırla','trash-2','btn warn')}</div></div>
 <div class="card sources"><h3>Kaynaklar ve lisanslar</h3><p>Özgün eğitim içerikleri; MEB tarafından onaylanmamıştır.</p><p>Ses: Piper tr_TR-dfki-medium • DFKI / MaryTTS • CC BY-NC-SA 4.0.</p></div></div></div>`;
 el('settingsGrade17').onchange=e=>applyGrade17(e.target.value);bindAISettings21();updateModelUI();check();
 el('useai').onchange=e=>{state.ai=e.target.checked;save();el('model').innerHTML=status()};
 el('useaudio').onchange=e=>{state.audio=e.target.checked;save()};
}
const nav=[home,lessons,tests,notebook,progress,settings,gameLobby,teacher,personalized,teacher,smsPanel9,curriculumView17];
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-do]');if(!b||b.disabled)return;
 let [act,val]=b.dataset.do.split(':'),v=Number(val);
 if(el('modal').open)el('modal').close();
 switch(act){
 case 'nav':nav[v]?.();break;
 case 'atlasWorld':atlasHome18();break;
 case 'atlasSubject':atlasSubject18(v);break;
 case 'atlasTopic':atlasSelect18(v);break;
 case 'menu11':{const open=document.body.classList.toggle('navOpen11');el('navToggle11')?.setAttribute('aria-expanded',String(open));break}
 case 'menuClose11':document.body.classList.remove('navOpen11');el('navToggle11')?.setAttribute('aria-expanded','false');break;
 case 'game':gameStart(val,Number(el('deck-'+val).value),null,Number(el('level-'+val).value));break;
 case 'gameRetry':gameRetry(v);break;
 case 'gameReplay':{const g=gameSession;if(g)gameStart(g.kind,g.deck,null,g.level);break}
 case 'mazeHint11':if(gameSession?.kind==='maze')mazeHintRoute(gameSession);break;
 case 'snakeToggle':if(gameSession)snakeToggle(gameSession);break;
 case 'move':{const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[val];if(gameSession&&d)gameSession.move?.(...d);break}
 case 'matchLeft':if(gameSession?.kind==='match')matchLeft(gameSession,v);break;
 case 'matchRight':if(gameSession?.kind==='match')matchRight(gameSession,v);break;
 case 'memoryFlip':if(gameSession?.kind==='memory')memoryFlip(gameSession,v);break;
 case 'gameAnswer':if(gameSession)gameAnswer(gameSession,v);break;
 case 'gamePause':if(gameSession)gamePause(gameSession);break;
 case 'gameEnd':if(gameSession)gameFinish(gameSession);break;
 case 'gameNext':break;
 case 'currSubject17':currFilter17=['Tümü',...(curriculumCatalog17[grade17()]||[]).map(s=>s.name)][v];curriculumView17();break;
 case 'subject':subjectFilter=['Tümü',...subjects()][v];lessons();break;
 case 'testSubject':testFilter=['Tümü',...subjects()][v];tests();break;
 case 'personal':lessonReader(v,true,0);break;
 case 'personalNext':lessonReader(v,true,1);break;
 case 'lessonNext':lessonReader(v,false,1);break;
 case 'profile':switchProfile(profiles[v].id);break;
 case 'addProfile':createProfile();break;
 case 'newChat':clearChat();teacher();break;
 case 'test':start(v);break;
 case 'ask':{const r=find(v);const q=bank[r.t].items[r.i];teacher({t:r.t,q,wrong:q.opts[r.choice],note:notes.get(v)||'',id:v});break}
 case 'askTopic':teacher({t:v,q:bank[v].items[0]});break;
 case 'force':start(v,true);break;
 case 'lesson':lesson(v);break;
 case 'resume':resume();break;
 case 'pick':choose(v);break;
 case 'submit':submit();break;
 case 'advance':advance();break;
 case 'retry':retry(v);break;
 case 'review':review(v);break;
 case 'fixed':notebook(true);break;
 case 'summary':summary(v);break;
 case 'hint':el('hint').innerHTML='<p class="minor">'+bank[active.t].rule+'</p>';break;
 case 'name':state.name=el('nickname').value.trim().slice(0,18)||'Öğrenci';await save();settings();if(saved)toast('Takma ad kaydedildi.');break;
 case 'reset':confirmBox('Bu profilin ilerlemesi sıfırlansın mı?','Yalnızca etkin öğrencinin seçili sınıftaki testleri, oyun sonuçları, kayıtlı yanıtları ve hata defteri silinecek. Diğer sınıflar korunur. Diğer profiller korunur. Bu işlem geri alınamaz.','clear','Sıfırla');break;
 case 'clear':clearChat();studyCache.clear();notes.clear();epoch++;state=Object.assign(fresh(),{name:state.name,lang:state.lang,grade:grade17()});active=null;training=null;await save();home();break;
 case 'check':await check();toast(tr8(model==='ready'?'Model hazır':modelMsg()));break;
 case 'exit':await serial;await post('exit',{}).catch(()=>{});document.body.textContent='Oturum kapandı. Bu sekmeyi kapatabilirsin.';break;
 }
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('navOpen11')){document.body.classList.remove('navOpen11');el('navToggle11')?.setAttribute('aria-expanded','false')}});
async function init(){
 try{let stored=await get('data');initialProfiles(stored)}
 catch{el('page').innerHTML='<div class="card">Kayıt dosyasına erişilemedi. Verinin üstüne yazmamak için kayıt durduruldu. Uygulamayı yeniden aç.</div>';return}
 home();check();if(location.search.includes('browser=1')){const x=document.createElement('div');x.className='gap';x.innerHTML=btn('exit','Oturumu kapat','power');document.querySelector('main').appendChild(x)}
}
init()
