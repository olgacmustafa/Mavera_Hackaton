'use strict';
// MAVERA Atlas: the map is rendered locally from actual grade-specific content.
// XP, missions and achievements are derived from existing saved learning evidence;
// there is no new data migration, remote asset, artificial timer or locked lesson.
let atlasObserver18=null,atlasRoute18=-1,atlasSelected18=-1,odysseyUse3D19=true;
function stopAtlas18(){window.MaveraOdyssey?.dispose();atlasObserver18?.disconnect();atlasObserver18=null}
function atlasData18(){
 const ids=allTopics(),allowed=new Set(ids);
 const right=new Set(state.history.filter(r=>allowed.has(r.t)&&r.choice===0).map(r=>r.t+':'+r.i));
 const mastered=new Set(state.results.filter(r=>allowed.has(r.t)&&r.ids?.length===5&&r.score>=4).map(r=>r.t));
 const repeat=new Map(recommendationRows().filter(r=>allowed.has(r.t)).map(r=>[r.t,r]));
 const opened=new Set(state.seen.filter(i=>allowed.has(i)));
 const progress=right.size*10+mastered.size*30;
 const fixed=state.history.filter(r=>allowed.has(r.t)&&r.choice&&r.fixed&&!r.parent).length;
 return {ids,right,mastered,repeat,opened,xp:progress,level:1+Math.floor(progress/100),fixed};
}
function atlasTopicState18(i,d){
 return d.repeat.has(i)?'review':d.mastered.has(i)?'mastered':d.opened.has(i)||hist(i).length?'started':'new';
}
function atlasStateLabel18(s){return {review:'Tekrar görevi',mastered:'Tamamlandı',started:'Devam ediyor',new:'Keşfedilmedi'}[s]}
function atlasStateIcon18(s,key){return s==='review'?'refresh-cw':s==='mastered'?'check':key}
function atlasTopicNext18(ids,d){
 return ids.find(i=>d.repeat.has(i))??ids.find(i=>!d.mastered.has(i))??ids[0];
}
function atlasTheme18(sub){
 if(/Matematik/.test(sub))return {c:'#ecb861',light:'#ffdda2',kind:0,icon:'calculator'};
 if(/Fen|Fizik|Kimya|Biyoloji/.test(sub))return {c:'#82cba1',light:'#bdecc5',kind:1,icon:'lightbulb'};
 if(/Türkçe|Edebiyat/.test(sub))return {c:'#c4a4e8',light:'#e8cef5',kind:2,icon:'book-open'};
 if(/Tarih|Sosyal|Hayat|Coğrafya/.test(sub))return {c:'#e6a77b',light:'#ffd6ab',kind:3,icon:'flag'};
 if(/İngilizce/.test(sub))return {c:'#84cde8',light:'#c1ecf7',kind:4,icon:'message-circle'};
 if(/Müzik|Görsel|Beden/.test(sub))return {c:'#eaa4be',light:'#f8d0d9',kind:5,icon:'sparkles'};
 if(/Bilişim|Teknoloji/.test(sub))return {c:'#9abbe6',light:'#d5e6fe',kind:4,icon:'monitor'};
 return {c:'#d2c68e',light:'#f4e4b4',kind:3,icon:'book-marked'};
}
function atlasXp18(d){return '<div class="atlasXP18" title="'+esc(tr8('Her farklı doğru soru 10 XP; en az 4/5 doğru ile tamamlanan her farklı konu testi 30 XP.'))+'"><span class="atlasXpIcon18">'+ic('sparkles',22)+'</span><div><small>'+tr8('Seviye')+' '+d.level+'</small><strong>'+d.xp+' XP</strong></div><div class="atlasXpMeter18"><div><span>'+tr8('Sonraki seviye')+'</span><b>'+d.xp%100+'/100</b></div><i><em style="width:'+d.xp%100+'%"></em></i></div></div>'}
function atlasAchievements18(d){
 const cards=[
  ['İlk adım','İlk doğru yanıt','circle-check',d.right.size>0],
  ['Konu fatihi','İlk konu testinde en az 4/5','flag',d.mastered.size>0],
  ['Kaşif','3 farklı konu testinde en az 4/5','route',d.mastered.size>=3],
  ['İkinci şans','3 yanlışı pekiştir','refresh-cw',d.fixed>=3]
 ];
 return '<div class="atlasTrophies18">'+cards.map(([n,desc,icon,open])=>'<div class="atlasTrophy18 '+(open?'earned':'')+'" title="'+esc(tr8(desc))+'"><span>'+ic(icon,23)+'</span><div><b>'+esc(tr8(n))+'</b><small>'+esc(tr8(desc))+'</small></div><i aria-label="'+tr8(open?'Kazanıldı':'Henüz kazanılmadı')+'">'+ic(open?'check':'circle-dot',16)+'</i></div>').join('')+'</div>';
}
function atlasProgress18(){
 const d=atlasData18();
 return '<section class="atlasProgress18 card"><div class="apart"><div><h2>Yolculuk günlüğün</h2><p class="minor">Her sınıf ve öğrenci için ayrı ilerleme.</p></div>'+atlasXp18(d)+'</div><div class="atlasStats18"><div><b>'+d.mastered.size+'/'+d.ids.length+'</b><small>Tamamlanan durak</small></div><div><b>'+d.repeat.size+'</b><small>Tekrar görevi</small></div><div><b>'+d.right.size+'</b><small>Farklı doğru soru</small></div></div><h3 class="top">Rozet koleksiyonun</h3>'+atlasAchievements18(d)+'<p class="minor top">Her farklı doğru soru 10 XP; en az 4/5 doğru ile tamamlanan her farklı konu testi 30 XP. Aynı soruyu tekrar çözmek puanı çoğaltmaz. Oyun puanları ayrıdır.</p></section>';
}
function atlasAnswerXP18(r){
 const first=!state.history.some(x=>x.id!==r.id&&x.t===r.t&&x.i===r.i&&x.choice===0&&x.at<=r.at);
 return '<span class="atlasEarn18">'+ic('sparkles',17)+' '+(first?'+10 XP':tr8('Pekiştirme'))+'</span>';
}
function atlasTestBanner18(r){
 const done=r.t>=0&&r.ids.length===5&&r.score>=4,first=done&&!state.results.some(x=>x!==r&&x.t===r.t&&x.ids.length===5&&x.score>=4&&x.at<=r.at);
 return '<div class="atlasWin18 '+(done?'win':'')+'"><span>'+ic(done?'award':'flag',38)+'</span><div><h2>'+tr8(done?'Durak tamamlandı!':'Yolculuk devam ediyor')+'</h2><p>'+tr8(done?'Başarını haritanda görebilirsin.':'Yanlışlarını inceleyerek yeni bir deneme yapabilirsin.')+'</p></div>'+(first?'<strong>+30 XP</strong>':'')+'</div>';
}
function atlasHome18(){
 atlasRoute18=-1;atlasSelected18=-1;
 const d=atlasData18(), subs=subjects(),rec=recommendationRows()[0];
 mount('home',0,state.name==='Öğrenci'?'Keşif haritası':'Merhaba, '+state.name+'!',labelGrade17()+' • '+subs.length+' ders • '+d.ids.length+' konu');
 const nodes=subs.map((sub,j)=>{
  const ids=d.ids.filter(i=>bank[i].subject===sub),mastered=ids.filter(i=>d.mastered.has(i)).length,repeat=ids.filter(i=>d.repeat.has(i)).length;
  const status=repeat?'review':mastered===ids.length?'mastered':ids.some(i=>d.opened.has(i)||hist(i).length)?'started':'new';
  return {name:sub,theme:atlasTheme18(sub),act:'atlasSubject:'+j,count:mastered+'/'+ids.length,status,detail:repeat?repeat+' '+tr8('tekrar'):mastered+'/'+ids.length+' '+tr8('durak'),isRec:!!rec&&ids.includes(rec.t)};
 });
 el('page').innerHTML='<div class="atlasTop18"><div class="atlasIntro18"><div class="atlasEyebrow18">'+ic('route',18)+' '+tr8('Öğrenme yolculuğun')+'</div><h2>'+tr8('Bilginin dünyasını keşfet!')+'</h2><p>'+tr8('Bir ders adası seç; konuları keşfet, soruları çöz ve kendi rotanı oluştur.')+'</p></div>'+atlasXp18(d)+'</div><div class="atlasLayout18"><section class="atlasMapPanel18"><div class="atlasMapHeader18"><div><h3>Ders adaları</h3><small>'+subs.length+' '+tr8('ders')+' · '+d.ids.length+' '+tr8('durak')+'</small></div><button class="atlasMapLink18" data-do="nav:11">'+ic('book-open',16)+' '+tr8('Müfredat dizini')+'</button></div><div class="atlasMap18" id="atlasMap18" aria-label="'+tr8('Ders adaları')+'"></div><div class="atlasLegend18"><span><i class="legendDone18"></i>'+tr8('Tamamlandı')+'</span><span><i class="legendRev18"></i>'+tr8('Tekrar görevi')+'</span><span><i class="legendNew18"></i>'+tr8('Keşfedilmeye açık')+'</span></div></section><aside class="atlasSide18" id="atlasSide18">'+atlasWorldSide18(d)+'</aside></div><div class="atlasBottom18"><button data-do="nav:7" class="atlasShortcut18"><span class="atlasShortcutIcon18 tutor">'+ic('brain-circuit',28)+'</span><span><b>Yapay öğretmenim</b><small>Sor, keşfet, birlikte öğren.</small></span>'+ic('chevron-right',19)+'</button><button data-do="nav:6" class="atlasShortcut18"><span class="atlasShortcutIcon18 games">'+ic('gamepad-2',28)+'</span><span><b>Oyun kampı</b><small>Dört eğitici oyun</small></span>'+ic('chevron-right',19)+'</button><button data-do="nav:10" class="atlasShortcut18"><span class="atlasShortcutIcon18 sms">'+ic('message-circle',28)+'</span><span><b>MAVERA SMS</b><small>Telefonla öğren</small></span>'+ic('chevron-right',19)+'</button></div><section class="card atlasAchievementCard18"><div class="apart"><h3>Rozet koleksiyonun</h3>'+btn('nav:4','Yolculuk günlüğü','arrow-right','plain')+'</div>'+atlasAchievements18(d)+'</section>';
 atlasMapMount18(nodes,false);
}
function atlasWorldSide18(d){
 const rec=recommendationRows()[0],id=rec?.t??atlasTopicNext18(d.ids,d),t=bank[id],all=d.ids.length;
 const fully=d.ids.length>0&&d.mastered.size===d.ids.length&&!rec;
 const action=state.test?'resume':fully?'test:-1':rec?'personal:'+id:d.opened.has(id)?'test:'+id:'lesson:'+id;
 const name=state.test?testName(state.test.t):fully?tr8('Tüm duraklar tamamlandı!'):t?.name||'';
 const label=state.test?'Teste devam et':fully?'Karma teste başla':rec?'Kişisel anlatımı aç':d.opened.has(id)?'Konu testine başla':'Dersi keşfet';
 return '<section class="atlasQuest18"><div class="atlasQuestLabel18">'+ic(rec?'refresh-cw':'flag',18)+' '+tr8(state.test?'Devam eden görev':rec?'Sana özel görev':'Sıradaki görev')+'</div><div class="atlasQuestIllustr18"><span>'+ic(state.test?'list-checks':rec?'target':t?.icon||'book-open',34)+'</span><i></i><i></i></div><h3>'+esc(name)+'</h3><p>'+tr8(state.test?'Yarım kalan testini tamamla.':fully?'Karma testle bilgini pekiştir.':rec?'Yanlışlarına göre oluşturulan kişisel anlatımla tekrar et.':'Kısa bir konu anlatımıyla başla, ardından testini çöz.')+'</p>'+btn(action,label,'arrow-right','btn primary')+(rec?btn('nav:8','Tüm tekrar görevleri','target','plain'):'')+'</section><section class="atlasStatsPanel18"><div class="apart"><h3>Keşif ilerlemesi</h3><span class="atlasSmallGold18">'+d.mastered.size+'/'+all+'</span></div><div class="atlasBigMeter18"><i style="width:'+(100*d.mastered.size/Math.max(1,all))+'%"></i></div><div class="atlasSmallStats18"><span>'+ic('book-open',16)+' '+tr8('Açılan dersler')+'</span><b>'+d.opened.size+'</b><span>'+ic('target',16)+' '+tr8('Tekrar görevleri')+'</span><b>'+d.repeat.size+'</b><span>'+ic('check-check',16)+' '+tr8('Farklı doğru soru')+'</span><b>'+d.right.size+'</b></div><small>'+tr8('Bir konu testi en az 4/5 doğru ile tamamlanır.')+'</small></section>';
}
function atlasSubject18(j){
 const sub=subjects()[j];if(!sub)return atlasHome18();
 const d=atlasData18(),ids=d.ids.filter(i=>bank[i].subject===sub),theme=atlasTheme18(sub);
 atlasRoute18=j;atlasSelected18=atlasTopicNext18(ids,d);
 mount('atlasRoute',0,sub,labelGrade17()+' • '+tr8('Ders rotası'));
 const nodes=ids.map((id,index)=>{
  const s=atlasTopicState18(id,d),t=bank[id];
  return {name:t.name,theme:{...theme,icon:atlasStateIcon18(s,t.icon||theme.icon)},act:'atlasTopic:'+id,status:s,detail:atlasStateLabel18(s),isRec:d.repeat.has(id),id,index};
 });
 el('page').innerHTML='<div class="atlasRouteTop18"><button class="btn" data-do="atlasWorld">'+ic('arrow-left',17)+' '+tr8('Ders adalarına dön')+'</button>'+atlasXp18(d)+'</div><div class="atlasLayout18"><section class="atlasMapPanel18"><div class="atlasMapHeader18"><div><h3>'+esc(sub)+'</h3><small>'+ids.filter(i=>d.mastered.has(i)).length+'/'+ids.length+' '+tr8('durak tamamlandı')+'</small></div><button data-do="nav:1" class="atlasMapLink18">'+ic('book-open',16)+' '+tr8('Ders kütüphanesi')+'</button></div><div id="atlasMap18" class="atlasMap18 atlasRouteMap18" aria-label="'+tr8('Ders rotası')+'"></div><div class="atlasLegend18"><span><i class="legendDone18"></i>'+tr8('Tamamlandı')+'</span><span><i class="legendRev18"></i>'+tr8('Tekrar görevi')+'</span><span><i class="legendNew18"></i>'+tr8('Keşfedilmeye açık')+'</span></div></section><aside class="atlasSide18" id="atlasSide18"></aside></div>';
 atlasMapMount18(nodes,true);atlasSelect18(atlasSelected18,false);
}
function atlasSelect18(id,focus=true){
 if(view!=='atlasRoute'||!allTopics().includes(id)||bank[id].subject!==subjects()[atlasRoute18])return;
 atlasSelected18=id;const d=atlasData18(),t=bank[id],s=atlasTopicState18(id,d),r=d.repeat.get(id);
 document.querySelectorAll('[data-atlas-topic]').forEach(n=>{const on=Number(n.dataset.atlasTopic)===id;n.classList.toggle('chosen',on);n.setAttribute('aria-pressed',String(on))});
 el('atlasSide18').innerHTML='<section class="atlasQuest18"><div class="atlasQuestLabel18 '+s+'">'+ic(atlasStateIcon18(s,'flag'),18)+' '+tr8(atlasStateLabel18(s))+'</div><div class="atlasQuestIllustr18"><span>'+ic(t.icon||'book-open',36)+'</span><i></i><i></i></div><h3>'+esc(t.name)+'</h3><p>'+esc(t.desc)+'</p>'+(r?btn('personal:'+id,'Kişisel anlatımı aç','target','btn primary'):'')+btn('lesson:'+id,'Dersi aç','book-open','btn '+(r?'':'primary'))+btn('test:'+id,state.test?.t===id?'Teste devam et':'Konu testine başla','list-checks','btn')+btn('askTopic:'+id,'Öğretmenime sor','brain-circuit','plain')+'</section><section class="atlasStatsPanel18"><h3>Bu duraktaki ilerlemen</h3><div class="atlasSmallStats18"><span>'+tr8('Açılan ders')+'</span><b>'+ic(d.opened.has(id)?'check':'circle-dot',17)+'</b><span>'+tr8('Farklı doğru soru')+'</span><b>'+[...d.right].filter(x=>x.startsWith(id+':')).length+'</b><span>'+tr8('Tekrar bekleyen')+'</span><b>'+ (r?.errors.length||0)+'</b></div><small>'+tr8('Tüm duraklar açık. İstediğin sırada ilerleyebilirsin.')+'</small></section>';
 if(focus&&innerWidth<1080)el('atlasSide18').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest'});
}
// Original procedural terrain: no external textures, network fetches or game-asset copies.
function atlasMapMount18(nodes,route,forceFlat=false){
 const map=el('atlasMap18');if(!map)return;
 atlasObserver18?.disconnect();atlasObserver18=null;map.classList.remove('odyssey3D19','odysseyMax19');map.dataset.engine='flat';
 map.innerHTML='<canvas class="atlasTerrain18" aria-hidden="true"></canvas>'+nodes.map((n,i)=>'<button class="atlasNode18 '+n.status+(n.id===atlasSelected18?' chosen':'')+'" style="--land:'+n.theme.c+';--landlight:'+n.theme.light+'" data-do="'+n.act+'" '+(route?'data-atlas-topic="'+n.id+'" aria-pressed="'+(n.id===atlasSelected18)+'"':'')+' title="'+esc(n.name+' • '+n.detail)+'"><span class="atlasMedal18">'+ic(n.theme.icon,27)+(n.status==='mastered'?'<i>'+ic('check',14)+'</i>':n.status==='review'?'<i class="warn">'+ic('refresh-cw',13)+'</i>':route?'<i class="stage" aria-hidden="true">'+(n.index+1)+'</i>':'')+'</span><span class="atlasNodeLabel18"><b>'+esc(n.name)+'</b><small>'+esc(n.detail)+'</small></span></button>').join('');
 let cvs=map.querySelector('canvas'),buttons=[...map.querySelectorAll('.atlasNode18')];
 if(odysseyUse3D19&&!forceFlat&&window.MaveraOdyssey){
  const ok=window.MaveraOdyssey.mount(map,nodes,route,buttons,{
   select:i=>atlasSelect18(nodes[i].id,false),
   open:i=>atlasSubject18(Number(nodes[i].act.split(':')[1])),
   flat:()=>{odysseyUse3D19=false;atlasMapMount18(nodes,route,true)},
   fallback:()=>{odysseyUse3D19=false;atlasMapMount18(nodes,route,true);toast('3D kullanılamadı; çevrimdışı düz harita açıldı.')}
  });
  if(ok)return;
  odysseyUse3D19=false;return atlasMapMount18(nodes,route,true)
 }
 const switcher=document.createElement('button');switcher.className='odysseyFlatSwitch19';switcher.textContent='3D haritayı aç';switcher.onclick=()=>{odysseyUse3D19=true;atlasMapMount18(nodes,route)};map.appendChild(switcher);
 function draw(){
  if(!map.isConnected)return;
  const w=map.clientWidth;if(w<10)return;
  const cols=w>=670?3:w>=410?2:1,rows=Math.ceil(nodes.length/cols),rowH=route?195:210,h=rows*rowH+24,cell=w/cols;
  map.style.height=h+'px';const scale=Math.min(devicePixelRatio||1,2);
  cvs.width=Math.round(w*scale);cvs.height=Math.round(h*scale);
  const ctx=cvs.getContext('2d');ctx.scale(scale,scale);
  const pts=nodes.map((n,i)=>{const r=Math.floor(i/cols),col=r%2?cols-1-i%cols:i%cols;return {x:(col+.5)*cell,y:r*rowH+91,n}});
  buttons.forEach((b,i)=>{b.style.left=pts[i].x+'px';b.style.top=pts[i].y+'px';b.style.width=Math.min(cell-12,220)+'px'});
  atlasDraw18(ctx,w,h,pts,Math.min(cell*.42,111),route)
 }
 draw();atlasObserver18=new ResizeObserver(draw);atlasObserver18.observe(map);
}
function atlasDraw18(ctx,w,h,pts,rx,route){
 const bg=ctx.createLinearGradient(0,0,w,h);bg.addColorStop(0,'#1b535c');bg.addColorStop(.5,'#153e4a');bg.addColorStop(1,'#102d3e');ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
 let seed=71623;const rnd=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 // Hand-drawn bathymetry & wave lines provide a nautical map surface.
 ctx.lineWidth=1;for(let i=0;i<Math.floor(w*h/2300);i++){let x=rnd()*w,y=rnd()*h,l=5+rnd()*12;ctx.strokeStyle='rgba(166,226,226,'+(.045+rnd()*.12)+')';ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+l/2,y-4,x+l,y);ctx.stroke()}
 ctx.save();ctx.strokeStyle='#b8d6cf66';ctx.lineWidth=2.2;ctx.setLineDash([3,9]);ctx.lineCap='round';
 if(pts.length){ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b.x-a.x,dy=b.y-a.y;ctx.bezierCurveTo(a.x+dx*.38+(dy?26:0),a.y+dy*.18-24,a.x+dx*.62-(dy?26:0),a.y+dy*.82+24,b.x,b.y)}ctx.stroke()}
 ctx.restore();
 // Isometric islands with layered shores. Landmark colors correspond to subjects.
 const polygon=(x,y,points,fill)=>{ctx.beginPath();points.forEach(([a,b],i)=>i?ctx.lineTo(x+a,y+b):ctx.moveTo(x+a,y+b));ctx.closePath();ctx.fillStyle=fill;ctx.fill()};
 const ellipse=(x,y,a,b,fill)=>{ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill()};
 function tree(x,y,sz){ellipse(x,y+7*sz,7*sz,3*sz,'#234c3b55');ctx.fillStyle='#796044';ctx.fillRect(x-1.3*sz,y-4*sz,2.6*sz,12*sz);polygon(x,y,[[-8*sz,1*sz],[0,-17*sz],[9*sz,1*sz]],'#2f7259');polygon(x,y,[[-7*sz,-5*sz],[0,-23*sz],[7*sz,-5*sz]],'#65a47a');}
 function mountain(x,y,s,col){polygon(x,y,[[-25*s,9*s],[0,-31*s],[25*s,9*s],[8*s,17*s],[-19*s,16*s]],'#697c73');polygon(x,y,[[0,-31*s],[25*s,9*s],[8*s,17*s]],'#4e6965');polygon(x,y,[[-25*s,9*s],[0,-31*s],[-1*s,6*s]],col);polygon(x,y,[[0,-31*s],[-9*s,-16*s],[-2*s,-18*s],[4*s,-13*s],[9*s,-16*s]],'#f7e8c7')}
 function hut(x,y,s,col){polygon(x,y,[[-13*s,-4*s],[1*s,-11*s],[16*s,-3*s],[16*s,10*s],[1*s,18*s],[-13*s,10*s]],'#dbc69a');polygon(x,y,[[1*s,3*s],[16*s,-3*s],[16*s,10*s],[1*s,18*s]],'#9e9078');polygon(x,y,[[-17*s,-3*s],[1*s,-22*s],[20*s,-4*s],[1*s,5*s]],col);polygon(x,y,[[1*s,-22*s],[20*s,-4*s],[1*s,5*s]],'#99775d');ctx.fillStyle='#5e786e';ctx.fillRect(x-6*s,y+2*s,5*s,9*s)}
 if(route){
  // On a subject island the student travels over a continuous landmass, not another collection of islands.
  const shore=[],margin=Math.max(13,w*.045),segments=Math.max(10,Math.ceil(h/45));
  for(let k=0;k<=segments;k++){const y=12+(h-24)*k/segments,cap=1-Math.min(1,Math.min(k,segments-k)/2);shore.push([margin+cap*w*.17+10*Math.sin(k*1.75)+rnd()*9,y])}
  for(let k=segments;k>=0;k--){const y=12+(h-24)*k/segments,cap=1-Math.min(1,Math.min(k,segments-k)/2);shore.push([w-margin-cap*w*.17+10*Math.sin(k*2.3)-rnd()*9,y])}
  polygon(0,8,shore,'#092b37');polygon(0,4,shore,'#9a8867');polygon(0,0,shore,'#e0c28e');
  const inner=shore.map(([x,y])=>[w*.5+(x-w*.5)*.958,h*.5+(y-h*.5)*.984]);
  polygon(0,0,inner,'#92b27e');
  const inner2=inner.map(([x,y])=>[w*.5+(x-w*.5)*.91,h*.5+(y-h*.5)*.976]);
  polygon(0,0,inner2,'#a6c58d');
  // Topographic clearings and small trees between navigable checkpoints.
  for(let i=0;i<Math.floor(w*h/6800);i++){let x=margin+25+rnd()*(w-2*margin-50),y=36+rnd()*(h-72);if(pts.some(p=>Math.hypot(p.x-x,p.y-y)<69))continue;ellipse(x,y,8+rnd()*14,4+rnd()*6,'#8aae7d50');if(i%2===0)tree(x,y,.5+rnd()*.5)}
  ctx.lineJoin='round';ctx.lineCap='round';
  const trail=()=>{ctx.beginPath();ctx.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],dx=b.x-a.x,dy=b.y-a.y;ctx.bezierCurveTo(a.x+dx*.35+(dy?25:0),a.y+dy*.22-23,a.x+dx*.65-(dy?25:0),a.y+dy*.8+23,b.x,b.y)}};
  if(pts.length){trail();ctx.strokeStyle='#78996b';ctx.lineWidth=25;ctx.stroke();trail();ctx.strokeStyle='#e7cd94';ctx.lineWidth=17;ctx.stroke();trail();ctx.setLineDash([3,10]);ctx.strokeStyle='#b5986b';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([])}
  for(const [i,{x,y,n}] of pts.entries()){
   ellipse(x,y+8,46,28,'#799a6b66');ellipse(x,y+3,42,25,'#e0c78c');ellipse(x,y,35,21,'#ecd5a1');
   tree(x-rx*.58,y+2,.77);tree(x+rx*.58,y+16,.55);
   if(i%3===0)mountain(x+rx*.55,y-26,.7,n.theme.c);else if(i%3===1)hut(x+rx*.53,y-27,.66,n.theme.c);else tree(x+rx*.53,y-22,.93);
  }
  return;
 }
 for(const [i,p] of pts.entries()){
  const {x,y,n}=p,ry=route?41:49,s=rx/105,land=[];
  for(let k=0;k<14;k++){let a=k*Math.PI*2/14,l=.87+rnd()*.20;land.push([Math.cos(a)*rx*l,Math.sin(a)*ry*l])}
  ellipse(x,y+15,rx*1.11,ry*1.13,'#09283265');
  ctx.beginPath();ctx.ellipse(x,y+3,rx*1.13,ry*1.2,0,0,Math.PI*2);ctx.strokeStyle='#8ed0c13b';ctx.lineWidth=5;ctx.stroke();
  polygon(x,y+11,land,'#41564c');polygon(x,y+6,land,'#a28a65');polygon(x,y,land,'#dbbe83');
  polygon(x,y-3,land.map(([a,b])=>[a*.92,b*.85]),'#8dae7d');
  polygon(x,y-4,land.map(([a,b])=>[a*.77,b*.64]),'#a7c68c');
  // Meandering path and little patches of grass.
  ctx.beginPath();ctx.moveTo(x-rx*.63,y+ry*.27);ctx.quadraticCurveTo(x-12*s,y-ry*.5,x+rx*.65,y+ry*.2);ctx.strokeStyle='#e3ca96';ctx.lineWidth=7*s;ctx.lineCap='round';ctx.stroke();
  for(let j=0;j<10;j++){const xx=x+(rnd()-.5)*rx*1.45,yy=y+(rnd()-.5)*ry*.98;ellipse(xx,yy,2+rnd()*3,1.3,'#74936766')}
  tree(x-rx*.72,y-ry*.18,.67*s);tree(x-rx*.48,y+ry*.05,.8*s);tree(x+rx*.75,y+ry*.18,.64*s);
  if(n.theme.kind===0||n.theme.kind===3){mountain(x+rx*.53,y-ry*.28,.87*s,n.theme.c);mountain(x+rx*.24,y-ry*.53,.66*s,n.theme.light)}
  else if(n.theme.kind===1){tree(x+rx*.48,y-ry*.27,1.35*s);tree(x+rx*.23,y-ry*.48,.95*s)}
  else if(n.theme.kind===2||n.theme.kind===4){hut(x+rx*.51,y-ry*.27,.88*s,n.theme.c);hut(x+rx*.23,y-ry*.4,.58*s,n.theme.light)}
  else{ellipse(x+rx*.43,y-ry*.22,19*s,10*s,n.theme.c);hut(x+rx*.44,y-ry*.36,.61*s,n.theme.light)}
  // Dock marks a navigable island (content is never locked).
  polygon(x,y+ry*.91,[[-11*s,0],[11*s,0],[10*s,10*s],[-9*s,10*s]],'#a58d67');
 }
}
[
 ['Tüm duraklar tamamlandı!','All stops completed!','اكتملت جميع المحطات!'],['Karma testle bilgini pekiştir.','Reinforce your knowledge with a mixed quiz.','عزز معرفتك باختبار مختلط.'],['Ders rotasına dön','Back to subject route','العودة لمسار المادة'],['Bilginin dünyasını keşfet!','Explore the world of knowledge!','استكشف عالم المعرفة!'],['Keşif haritası','Exploration map','خريطة الاستكشاف'],['Müfredat dizini','Curriculum index','فهرس المنهج'],['Yolculuk','Journey','الرحلة'],['Rehber','Guide','المرشد'],['Gelişim','Progress','التقدم'],['Öğrenme yolculuğun','Your learning journey','رحلة التعلم'],['Bilginin adalarını keşfet!','Explore the islands of knowledge!','استكشف جزر المعرفة!'],['Bir ders adası seç; konuları keşfet, soruları çöz ve kendi rotanı oluştur.','Choose a subject island; explore topics, answer questions and make your own route.','اختر جزيرة مادة واستكشف المواضيع وأجب عن الأسئلة وحدد مسارك.'],['Ders adaları','Subject islands','جزر المواد'],['Ders rotası','Subject route','مسار المادة'],['Ders adalarına dön','Back to subject islands','العودة إلى جزر المواد'],['Ders kütüphanesi','Lesson library','مكتبة الدروس'],['Seviye','Level','المستوى'],['Sonraki seviye','Next level','المستوى التالي'],['Tamamlandı','Completed','مكتمل'],['Tamamlanan durak','Completed stops','المحطات المكتملة'],['Keşfedilmeye açık','Ready to explore','متاح للاستكشاف'],['Keşfedilmedi','Not explored','لم يُستكشف'],['Devam ediyor','In progress','قيد التقدم'],['Tekrar görevi','Review quest','مهمة مراجعة'],['Tekrar görevleri','Review quests','مهام المراجعة'],['Sıradaki görev','Next quest','المهمة التالية'],['Sana özel görev','Personal quest','مهمة خاصة'],['Devam eden görev','Active quest','المهمة الجارية'],['Konu testine başla','Start topic quiz','ابدأ اختبار الموضوع'],['Kişisel anlatımı aç','Open personal lesson','افتح الدرس المخصص'],['Dersi keşfet','Explore lesson','استكشف الدرس'],['Tüm tekrar görevleri','All review quests','جميع مهام المراجعة'],['Keşif ilerlemesi','Exploration progress','تقدم الاستكشاف'],['Açılan dersler','Opened lessons','الدروس المفتوحة'],['Açılan ders','Opened lesson','درس مفتوح'],['Farklı doğru soru','Unique correct questions','أسئلة مختلفة صحيحة'],['Bir konu testi en az 4/5 doğru ile tamamlanır.','A topic quiz is completed with at least 4/5 correct answers.','يكتمل اختبار الموضوع بأربع إجابات صحيحة من خمس على الأقل.'],['Oyun kampı','Game camp','مخيم الألعاب'],['Dört eğitici oyun','Four learning games','أربع ألعاب تعليمية'],['Telefonla öğren','Learn by phone','تعلم بالهاتف'],['Sor, keşfet, birlikte öğren.','Ask, explore and learn together.','اسأل واستكشف وتعلم معنا.'],['Rozet koleksiyonun','Your badge collection','مجموعة الشارات'],['Yolculuk günlüğü','Journey journal','سجل الرحلة'],['Yolculuk günlüğün','Your journey journal','سجل رحلتك'],['İlk adım','First step','الخطوة الأولى'],['İlk doğru yanıt','First correct answer','أول إجابة صحيحة'],['Konu fatihi','Topic champion','بطل الموضوع'],['İlk konu testinde en az 4/5','At least 4/5 on a topic quiz','أربع إجابات صحيحة من خمس في اختبار'],['Kaşif','Explorer','مستكشف'],['3 farklı konu testinde en az 4/5','At least 4/5 on three topic quizzes','أربع إجابات من خمس في ثلاثة اختبارات'],['İkinci şans','Second chance','فرصة ثانية'],['3 yanlışı pekiştir','Review three mistakes','راجع ثلاثة أخطاء'],['Kazanıldı','Earned','مكتسب'],['Henüz kazanılmadı','Not earned yet','لم يُكتسب بعد'],['Durak tamamlandı!','Stop completed!','اكتملت المحطة!'],['Yolculuk devam ediyor','The journey continues','الرحلة مستمرة'],['Başarını haritanda görebilirsin.','See your achievement on the map.','شاهد إنجازك على الخريطة.'],['Yanlışlarını inceleyerek yeni bir deneme yapabilirsin.','Review mistakes and try again.','راجع أخطاءك وحاول مجدداً.'],['Haritaya dön','Back to map','العودة للخريطة'],['Tüm duraklar açık. İstediğin sırada ilerleyebilirsin.','All stops are open. Choose your own order.','جميع المحطات مفتوحة ويمكنك اختيار ترتيبك.'],['Bu duraktaki ilerlemen','Your progress at this stop','تقدمك في هذه المحطة'],['Yarım kalan testini tamamla.','Finish your unfinished quiz.','أكمل اختبارك غير المكتمل.'],['Yanlışlarına göre oluşturulan kişisel anlatımla tekrar et.','Review a personalised lesson based on your mistakes.','راجع درساً مخصصاً وفق أخطائك.'],['Kısa bir konu anlatımıyla başla, ardından testini çöz.','Start with a lesson and then take its quiz.','ابدأ بدرس ثم حل الاختبار.'],['ders','subjects','مواد'],['durak','stops','محطات'],['durak tamamlandı','stops completed','محطات مكتملة'],['tekrar','review','مراجعة']
].forEach(x=>langPair(...x));
