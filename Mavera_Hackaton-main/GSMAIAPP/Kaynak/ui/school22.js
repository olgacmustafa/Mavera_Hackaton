'use strict';
const decks22=[
 [/Matematik|Geometri/,'#c1eadf','#106558','<path d="M14 47 49 12v35H14Z M30 40l12-12v12Z M16 12v14 M9 19h14 M54 29h8 M54 37h8"/>'],
 [/Türkçe|Edebiyat|Okuma/,'#ffdfb7','#954514','<path d="M32 20Q20 12 6 15v33q13-3 26 5 13-8 26-5V15q-14-3-26 5v33 M13 25l11 2 M13 33l11 2 M40 27l11-2 M40 35l11-2"/>'],
 [/Fen|Kimya|Fizik|Biyoloji/,'#dcd5ff','#5343a2','<path d="M21 8h22 M26 8v17L11 49q-4 8 6 8h30q10 0 6-8L38 25V8 M20 35q7 4 13 1t11 0"/><circle cx="30" cy="45" r="2"/><circle cx="40" cy="49" r="1"/><circle cx="50" cy="20" r="4"/>'],
 [/Hayat|Sosyal|Coğrafya|Çevre/,'#cce5fc','#265c94','<circle cx="32" cy="32" r="24"/><ellipse cx="32" cy="32" rx="11" ry="24"/><path d="M8 32h48 M14 17q18 8 36 0 M14 47q18-8 36 0"/>'],
 [/İngiliz|Dil|Almanca|Arapça/,'#ffcfd3','#94344e','<path d="M9 12h36v25H24l-12 9v-9H9Z M28 44h12l12 9v-9h4V22h-5 M19 29l6-11 6 11 M22 25h6"/>'],
 [/Müzik/,'#ffe99c','#795316','<path d="M21 46V16l31-7v30 M21 25l31-7"/><ellipse cx="14" cy="47" rx="7" ry="6"/><ellipse cx="45" cy="40" rx="7" ry="6"/>'],
 [/Sanat|Resim/,'#efcff2','#893f85','<path d="M32 55a23 23 0 1 1 23-23q0 9-9 9h-9q-5 0-2 6t-3 8Z"/><circle cx="19" cy="34" r="3"/><circle cx="23" cy="22" r="3"/><circle cx="36" cy="19" r="3"/><circle cx="45" cy="28" r="3"/>'],
 [/Beden|Spor/,'#cdebbf','#336737','<circle cx="32" cy="32" r="24"/><path d="M15 15l34 34 M15 49l34-34 M8 29q24 1 26-21 M30 56q0-22 26-21"/>'],
 [/Tarih|İnkılap/,'#f6d3b4','#914919','<path d="M5 23 32 8l27 15Z M9 54h46 M13 47h38 M17 29v18 M32 29v18 M47 29v18"/>'],
 [/.*/,'#cadeff','#305690','<path d="M32 8 5 23l27 14 27-14Z M14 30v15q18 13 36 0V30 M59 23v20"/>']
];
const fold22=s=>s.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const schoolMemo22=new WeakMap();
function school22(mode){
 const catalog=mode==='curriculum',names=['Matematik','Türkçe','Fen Bilimleri','Hayat Bilgisi','Sosyal Bilgiler','İngilizce'];
 const groups=(catalog?curriculumCatalog17[grade17()]:subjects().map(name=>({name}))).map((s,i)=>{
 const ids=allTopics().filter(t=>bank[t].subject===s.name);
 return {...s,i,ids,units:catalog?s.units:ids.map(t=>({title:bank[t].name})),rank:names.includes(s.name)?names.indexOf(s.name):99}
 }).sort((a,b)=>a.rank-b.rank);
 const memo=schoolMemo22.get(state)||{};schoolMemo22.set(state,memo);
 const memory=memo[mode]??={picked:-1,query:'',star:false};
 const pins=Array.isArray(state.starred22)?state.starred22:(state.starred22=[]);
 if(!groups.some(s=>s.i===memory.picked))memory.picked=-1;
 const title=catalog?'Müfredat dizini':'Konu anlatımları';
 const unit=catalog?'başlık':'konu';
 mount(mode,catalog?11:1,title,labelGrade17()+' · '+groups.length+' ders · '+groups.reduce((n,s)=>n+s.units.length,0)+' '+unit);
 el('page').innerHTML=`<div class="school22"><div class="tools22"><label class="find22"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg><input type="search" id="search22" aria-label="Ders veya konu ara" placeholder="Ders veya konu ara" autocomplete="off"></label><button id="all22">Tüm dersler</button><button id="stars22">☆ Favorilerim</button><button id="room22" aria-expanded="false">3D oda</button></div><div id="decks22"></div>
 ${catalog?'<details class="sources22"><summary>Program ve kaynaklar · '+curriculumYear17+'</summary><p>Bu dizin başlıkları özetler. Seçmeli dersler okuluna göre değişebilir. Bir konu seçerek kaynak adresine ulaşabilir veya Gemini ile ders oluşturabilirsin (AI bağlantısı gerekir). Yapay zekâ yanıtlarını öğretmeninle kontrol et.</p><p>Kaynaklar • tymm.meb.gov.tr ve mufredat.meb.gov.tr. MAVERA bir MEB ürünü değildir.</p></details>':''}</div>`;
 const search=el('search22'),body=el('decks22');
 search.value=memory.query;
 const paint=()=>{
 const term=fold22(memory.query.trim()),chosen=groups.find(s=>s.i===memory.picked);
 el('all22').setAttribute('aria-pressed',!memory.star&&!chosen&&!term);
 el('stars22').setAttribute('aria-pressed',memory.star);
 const shown=groups.filter(s=>!memory.star||pins.includes(s.name));
 const goBack='<button class="back22" id="back22">'+ic('arrow-left')+' Derslere dön</button>';
 const rows=(s,list)=>list.map(j=>{
 const t=s.ids[j],name=s.units[j].title.replace(/^\d+\.\s*(Tema|Öğrenme Alanı|Ünite)\s*:\s*/i,'');
 const saved=catalog&&state.unitNotes?.[s.i+':'+j];
 const info=catalog?(saved?'Kayıtlı ders':''):(state.seen.includes(t)?'Açıldı':'2 sayfa');
 return `<button class="row22" ${catalog?'data-curr="'+s.i+':'+j+'"':'data-do="'+'lesson'+':'+t+'"'}><span>${String(j+1).padStart(2,'0')}</span><strong>${esc(name)}</strong><small>${info}</small>${ic('chevron-right')}</button>`
 }).join('');
 if(chosen||term){
 const parts=(chosen?[chosen]:shown).map(s=>{
 const list=s.units.map((u,j)=>j).filter(j=>fold22(s.name+' '+s.units[j].title).includes(term));
 if(!list.length)return '';
 const ready=catalog&&chosen&&s.ids.length?'<div class="ready22"><b>Çevrimdışı dersler</b>'+s.ids.map(t=>btn('lesson:'+t,esc(bank[t].name),'book-open','btn compact')).join('')+'</div>':'';
 return '<section class="sheet22"><h2>'+esc(s.name)+'</h2>'+ready+rows(s,list)+'</section>'
 }).join('');
 body.innerHTML=goBack+(parts||'<p class="empty22">Eşleşme bulunamadı. Daha kısa bir kelime dene.</p>');
 }else{
 body.innerHTML='<div class="heading22"><h2>'+(memory.star?'Favorilerim':'Derslerim')+'</h2><span role="status">'+shown.length+' ders</span></div><div class="shelf22">'+shown.map(s=>{
 const [,paper,ink,art]=decks22.find(([re])=>re.test(s.name)),fav=pins.includes(s.name);
 return `<article class="book22" style="--paper:${paper};--ink:${ink}"><button class="cover22" data-open22="${s.i}"><svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art}</svg><strong>${esc(s.name)}</strong><span>${s.units.length} ${unit} ${ic('chevron-right',19)}</span></button><button class="pin22" data-pin22="${s.i}" aria-label="${esc(s.name)} favori" aria-pressed="${fav}"><svg viewBox="0 0 24 24" fill="${fav?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m12 3 2.9 5.9 6.6 1-4.8 4.6 1.1 6.5-5.8-3-5.8 3 1.1-6.5-4.8-4.6 6.6-1Z"/></svg></button></article>`
 }).join('')+'</div>'+(!shown.length?'<p class="empty22">Sık kullandığın dersleri buraya eklemek için kartların üzerindeki yıldızı seç.</p>':'')
 }
 };
 function reset(star){memory.picked=-1;memory.star=star;memory.query=search.value='';paint()}
 el('all22').onclick=()=>reset(false);
 el('stars22').onclick=()=>reset(true);
 el('room22').onclick=e=>{const open=e.currentTarget.getAttribute('aria-expanded')==='true';if(open){window.MaveraRooms20?.dispose();el('roomStage20').hidden=true}else{mountRoom22(mode);window.scrollTo(0,0)}e.currentTarget.setAttribute('aria-expanded',!open);e.currentTarget.textContent=open?'3D oda':'Odayı kapat'};
 search.oninput=()=>{memory.query=search.value;memory.picked=-1;memory.star=false;paint()};
 body.onclick=e=>{
 const b=e.target.closest('button');if(!b)return;
 const d=b.dataset;
 if(b.id==='back22'){reset(memory.star);return}
 if(d.pin22!=null){const s=groups.find(s=>s.i===+d.pin22),pos=pins.indexOf(s.name);if(pos<0)pins.push(s.name);else pins.splice(pos,1);save();paint();body.querySelector('[data-pin22="'+s.i+'"]')?.focus({preventScroll:true})}
 if(d.open22!=null){memory.picked=+d.open22;paint();el('back22').focus({preventScroll:true});window.scrollTo(0,0)}
 if(d.curr){openCurriculum17(...d.curr.split(':').map(Number))}
 };
 paint()
}
