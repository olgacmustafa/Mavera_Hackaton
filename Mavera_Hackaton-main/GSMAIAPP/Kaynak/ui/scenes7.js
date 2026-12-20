'use strict';
const sceneLayouts=['diagram','compare','formula','steps','recap'],sceneMotions=['reveal','slide','pulse'],sceneThemes=['mint','sky','amber','lilac'];
const sceneNames={diagram:'Görsel model',compare:'Karşılaştırma',formula:'İşlem kartı',steps:'Adım adım',recap:'Sonuç'};
const themeColors={mint:['#173e3a','#092c2e','#7fe6b3'],sky:['#163d59','#10283f','#91d8ff'],amber:['#493a29','#242b33','#ffc66d'],lilac:['#3e3458','#24243c','#d3b8ff']};
const pastScenes=new Map();
function defaultScenePlan(t,q,steps,wrong,focus){
 const m=wrong!=null&&wrong!==''?misconception(t,q,wrong,focus):null;
 let types=m?.label.includes('Karekök')?['diagram','formula','compare']:m?['compare','diagram','recap']:['diagram','steps','recap'];
 const theme=m?.label.includes('Karekök')?'sky':m?.wrongEq?'amber':'mint';
 if(t===0&&q.v)types=m?['compare','diagram','recap']:['diagram','diagram','recap'];
 return {tema:theme,sahneler:types.map((tip,i)=>({adim:String(i),tip,hareket:sceneMotions[i],baslik:tip==='compare'&&m?m.label:steps[i].title,ses:''}))}
}
function validScenePlan(raw,steps,mis=null,topic=-1){
 const j=JSON.parse(raw);
 if(!sceneThemes.includes(j.tema)||!Array.isArray(j.sahneler)||j.sahneler.length!==3)throw Error('Sahne sayısı veya tema');
 let adjusted=0,narrated=0;
 const scenes=j.sahneler.map((x,k)=>{
  if(!['0','1','2'].includes(String(x.adim))||!sceneLayouts.includes(x.tip)||!sceneMotions.includes(x.hareket))throw Error('Geçersiz sahne özelliği');
  const i=Number(x.adim),title=generatedText(x.baslik,65,3),speech=mathTextVeto(String(x.ses||''),topic)?'':generatedText(x.ses,285,28);
  if(!title||!speech)adjusted++;
  if(speech)narrated++;
  return {adim:String(i),tip:x.tip,hareket:x.hareket,baslik:title||steps[i].title,ses:speech};
 });
 // The model controls visuals and narration, but essential verified facts may not be omitted.
 // If an index is duplicated, fill the missing verified step, retaining its chosen visual layout.
 const missing=['0','1','2'].filter(i=>!scenes.some(x=>x.adim===i));
 for(const i of missing){
  const repeated=scenes.find(x=>scenes.filter(y=>y.adim===x.adim).length>1);
  if(!repeated)throw Error('Eksik çözüm adımı');
  repeated.adim=i;repeated.baslik=steps[+i].title;if(repeated.ses)narrated--;repeated.ses='';adjusted++;
 }
 const beforeOrder=scenes.map(x=>x.adim).join('');
 scenes.sort((a,b)=>+a.adim-+b.adim);
 if(scenes.map(x=>x.adim).join('')!==beforeOrder)adjusted++;
 if(mis&&!scenes.some(x=>x.tip==='compare')){
  const target=mis.label.includes('Karekök')?scenes.find(x=>x.adim==='2'):scenes[0];
  target.tip='compare';adjusted++;
 }
 if(new Set(scenes.map(x=>x.tip)).size<2){
  // Ensure visibly different verified layouts; record this explicit renderer correction.
  scenes.at(-1).tip=scenes[0].tip==='recap'?'formula':'recap';adjusted++;
 }
 return {tema:j.tema,sahneler:scenes,adjusted,narrated}
}
// A distinct teacher script: orient → explain why → check. The model adds conceptual remarks,
// never replaces a verified answer or calculation. Turkish audio is independent of visual labels.
function voiceLesson20(t,q,steps,i,mis,wrong,modelText=''){
 const stop=s=>{const a=String(s||'').trim().replace(/[.?!]+$/,'');return a?a[0].toLocaleUpperCase('tr')+a.slice(1)+'.':''};
 const cleanBase=s=>String(s||'').replace(/Önce soruda hangi bilgiyi kullanacağımıza bakalım\. Anahtar kavram:\s*/i,'Bu sorunun kilit noktası: ').trim();
 const distinct=(a,b)=>{
  const tokens=x=>new Set(x.toLocaleLowerCase('tr').match(/[a-zçğıöşü]{4,}/g)||[]);
  const x=tokens(a),y=tokens(b);return x.size>3&&[...x].filter(v=>y.has(v)).length/Math.max(1,x.size)<.46
 };
 const base=cleanBase(steps[i].s),topic=bank[t],full=fullQuestion(t,q);let explanation='',extra='';
 if(t===0&&full.v){
  const [a,b,c,missing]=full.v;
  if(i===0){
   if(mis?.label.includes('doğrudan toplama'))explanation='Eğer kenarları birbiriyle topladıysan, neden farklı bir sonuç bulduğuna bakalım. Dik açıdan geçerek gitmek ile iki köşeyi doğrudan birleştirmek aynı yol değildir. Çapraz yol için Pisagor bağıntısını kullanırız.';
   else if(mis?.label.includes('Karekök'))explanation='Bir uzunluk ile o uzunluğa çizilen karenin alanı aynı şey değildir. Bu ayrımı örnek üzerinde görelim. Önce dik açıyı ve karşısındaki hipotenüsü belirleyelim.';
   else explanation=missing?'Dik açının karşısında hipotenüs var. Bu kez en uzun kenarı biliyoruz; eksik dik kenara ulaşmak için karelerin alan farkını bulacağız.':'Dik açıya dikkat et. Karşısındaki çapraz kenarı arıyoruz. Birlikte kenarların üzerinde oluşan karelere bakalım; böylece bağıntının mantığı ortaya çıkacak.';
  }else if(i===1){
   explanation=missing?'Hipotenüse çizilen büyük kare, iki dik kenara çizilen karelerin alanları toplamına eşittir. Bilinen küçük karenin alanını büyük alandan çıkarırsak eksik karenin alanı kalır.':'Kenarın karesini almak, kenarı kendisiyle çarpmak demektir. İki dik kenara çizilen karelerin alanları, hipotenüse çizilen karenin alanına eşittir.';
   explanation+=' '+stop(base);
  }else{
   explanation='Şimdi dikkat: bulduğumuz ara değer bir alanı temsil ediyor, uzunluğu değil. Alanı uzunluğa çevirmek için karekök alıyoruz. '+stop(base)+(missing?' Bulduğumuz dik kenar hipotenüsten kısa olmalı.':' Sonucu kontrol et: hipotenüs iki dik kenarın her birinden uzun olmalı.');
  }
 }else if(t===1&&full.v){
  explanation=i===0?'Denklemi dengede duran bir terazi gibi düşün. İki tarafta aynı değer var; amacımız bilinmeyeni yalnız bırakmak. '+stop(base):i===1?'Terazinin dengesini korumak için bir tarafta yaptığımız işlemi diğerine de yapmalıyız. '+stop(base):'Şimdi kalan değeri eşit gruplara ayırıyoruz. '+stop(base)+' Bulduğun değeri ilk denklemde yerine koyarsan dengeyi kontrol edebilirsin.';
 }else{
  if(i===0){
   const reason=mis?.correction||topic.rule;
   explanation=(mis?'Seçtiğin yanıtı birlikte inceleyelim. Bu yanıt, şu ayrımı karıştırmış olabileceğini gösteriyor. ':'Soruyu tek tek inceleyelim. ')+stop(base)+' '+stop(String(reason||'').split(/(?<=[.!?])\s+/)[0]);
  }else if(i===1)explanation='Şimdi bu bilgiyi soruya uygulayalım. '+stop(base);
  else explanation='Bu adımdan doğru sonucu elde ediyoruz. '+stop(base)+' Bir sonraki benzer soruda da aynı kuralın hangi koşulda geçerli olduğunu düşün.';
 }
 const m=generatedText(modelText,285,28);
 // No boilerplate, copying, arithmetic claims or contradicting the verified reasoning. Model
 // text remains a supplemental interpretation: pedagogical correctness is not guaranteed.
 if(m&&!mathTextVeto(m,t)&&!/^(?:şimdi|önce|doğru cevap|sonuç olarak)\s*(?:soruyu|birlikte|sonucu|adım)/i.test(m)&&distinct(m,explanation+' '+base+' '+steps.map(z=>z.f).join(' '))){
  if(t!==0 || (!/(?:topla|çıkar|çarp|böl|karekök|karesini|sonuç|eşit|hipotenüs)/i.test(m)&&i===0))extra=stop(m);
 }
 return {speech:(explanation+(extra?' '+extra:'')).replace(/\s+/g,' ').trim(),used:extra};
}
async function makeScenePlan(t,q,steps,ctx,signal,progress){
 const r=ctx.record,wrong=r?.choice?q.opts[r.choice]:ctx.wrong||'',focus=r?.focus||0,note=r?notes.get(r.id)||'':ctx.note||'';
 let plan=defaultScenePlan(t,q,steps,wrong,focus),raw=null,attempt=null,rejection='',label=!state.ai?'Yerel sahne planı • model kapalı':model==='off'||model==='missing'?'Yerel sahne planı • AI bağlantısı ayarlanmamış':'Yerel sahne planı';
 const mis=wrong?misconception(t,q,wrong,focus):null;
 const key=activeProfile+':'+t+':'+q.q+':'+wrong;
 if(state.ai&&model!=='off'&&model!=='missing'&&!ctx.skipAI){
  const prev=pastScenes.get(key);
  progress('Model sahne senaryosu yazıyor','AI modeli',4);
  try{
   const prompt=scenarioEvidence(t,q,wrong,focus,note)+'\n'+(prev?'Önceki plan: '+JSON.stringify(prev).slice(0,450)+'\nBu kez farklı görsel düzen ve tema seç.':'Özgün, öğrencinin hatasına uygun bir sahne planı yaz.');
   const m=await infer('scene',[{role:'user',content:prompt.slice(0,3100)}],bank[t].name+' • '+bank[t].rule,signal,raw=>progress('Model sahne senaryosu yazıyor',raw.length+' karakter',7));
   attempt=m;plan=validScenePlan(m.text,steps,mis,t);raw=m;label='Model sahne planı • '+plan.sahneler.length+' sahne • '+m.tokens+' token'+(plan.adjusted?' • '+plan.adjusted+' doğrulama düzeltmesi':'');pastScenes.set(key,plan);
  }catch(e){if(signal.aborted)throw e;rejection=String(e.message).slice(0,160);label='Yerel sahne planı • model planı doğrulanamadı veya alınamadı'}
 }
 // The spoken lesson is not an concatenation of the caption, correction and original narration.
 // Keep the verified calculation; add model explanation only when it adds distinct conceptual value.
 if(t===0&&q.v){const middle=plan.sahneler.find(x=>x.adim==='1');if(middle.tip!=='diagram'){middle.tip='diagram';plan.adjusted=(plan.adjusted||0)+1}}
 const sequence=plan.sahneler.map((x,k)=>{
  const i=Number(x.adim),base=steps[i],lesson=voiceLesson20(t,q,steps,i,mis,wrong,x.ses);
  return {...base,i,head:x.baslik,title:x.baslik,...localScene8(t,q,steps,i),s:lesson.speech,caption:currentLang()==='tr'?'':localScene8(t,q,steps,i).caption,aiText:raw?lesson.used:'',dynamic:{...x,theme:plan.tema,wrong,mis,sceneNo:k+1,total:plan.sahneler.length,verified:steps.map((x,j)=>localScene8(t,q,steps,j).f||x.f)}};
 });
 plan.narrated=sequence.filter(x=>x.aiText).length;
 if(raw)label+=' · '+plan.narrated+' sesli model katkısı';
 return {sequence,plan,raw,attempt,rejection,label};
}
function drawDynamicScene(cv,t,q,s,phase){
 const g=cv.getContext('2d'),d=s.dynamic,colors=themeColors[d.theme]||themeColors.mint,accent=colors[2],p=smooth(phase*2.5),fade=Math.max(.07,p),slide=d.hareket==='slide'?70*(1-p):0,pulse=d.hareket==='pulse'?1+.043*Math.sin(phase*Math.PI*3)*p:1;
 const rect=(x,y,w,h,c,r=18)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 const txt=(v,x,y,sz=30,c='#effbf8',w=920,weight=700)=>{g.textAlign='center';g.textBaseline='middle';g.font=weight+' '+sz+'px Manrope, sans-serif';g.fillStyle=c;g.fillText(tr8(String(v)),x,y,w)};
 const wrapped=(v,x,y,w,max=3,sz=30,col='#f0faf8')=>{
  let rs=[];do{g.font='700 '+sz+'px Manrope, sans-serif';rs=lines(g,String(v),w);if(rs.length<=max)break;sz-=2}while(sz>16);
  rs.slice(0,max).forEach((r,i)=>txt(r,x,y+(i-(Math.min(rs.length,max)-1)/2)*(sz+8),sz,col,w))
 };
 if(d.tip==='diagram'&&t>=0&&t<6&&q.v){
  draw(cv,t,q,s.i,Math.min(1,phase*(d.hareket==='pulse'?1.6:1.1)),s.title);
  g.setTransform(cv.width/1000,0,0,cv.height/510,0,0);
  rect(20,14,154,30,colors[0]);txt('GÖRSEL MODEL',97,29,15,accent,146);rect(823,14,155,30,colors[0]);txt(d.sceneNo+' / '+d.total,900,29,17,accent,145);
  g.fillStyle=accent;g.fillRect(20,500,960*phase,5);return
 }
 g.setTransform(cv.width/1000,0,0,cv.height/510,0,0);
 const bg=g.createLinearGradient(0,0,950,510);bg.addColorStop(0,colors[0]);bg.addColorStop(1,colors[1]);g.fillStyle=bg;g.fillRect(0,0,1000,510);
 for(let x=22;x<1000;x+=34)for(let y=22;y<510;y+=34){g.fillStyle='#ffffff0e';g.fillRect(x,y,2,2)}
 txt(sceneNames[d.tip].toLocaleUpperCase('tr'),135,33,16,accent,230);txt(d.sceneNo+' / '+d.total,922,33,18,accent,115);txt(s.title,500,89,39,'#ffffff',900);
 g.strokeStyle=accent;g.lineWidth=4;g.beginPath();g.moveTo(100,125);g.lineTo(100+800*p,125);g.stroke();
 g.save();g.globalAlpha=fade;g.translate(0,slide);
 if(d.tip==='compare'&&t===0&&q.v&&s.i===0&&d.mis?.label.includes('doğrudan toplama')){
  const [a,b,c,missing]=q.v;
  rect(38,149,448,290,'#432f34');rect(514,149,448,290,'#234e47');
  txt(d.mis?.label.includes('Karekök')?'ALAN VE UZUNLUK':'OLASI YANLIŞ YOL',262,175,18,'#ffbaad',414);txt('DOĞRU İLİŞKİ',738,175,18,accent,414);
  const triangle=(cx,correct)=>{
   const scale=Math.min(180/a,115/b),W=a*scale,H=b*scale,x=cx-W/2,y=335;const l=(x,y,X,Y,col,amount=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+(X-x)*amount,y+(Y-y)*amount);g.strokeStyle=col;g.lineWidth=6;g.lineCap='round';g.stroke()};
   l(x,y,x+W,y,'#92a9b8');l(x,y,x,y-H,'#92a9b8');l(x,y-H,x+W,y,'#92a9b8');
   if(correct){l(x,y-H,x+W,y,accent,smooth(phase*2));txt(missing?c:'x',cx+30,y-H/2-13,22,accent,80)}
   else{l(x,y-H,x,y,'#ffb5a4',smooth(phase*3));l(x,y,x+W,y,'#ffb5a4',smooth(phase*3-.8))}
   txt(a,cx,y+19,22,'#e8f4f5',80);txt(missing?'x':b,x-25,y-H/2,22,'#e8f4f5',70);
   if(correct&&missing)txt('x',x-25,y-H/2,22,accent,70);
  };
  triangle(262,false);triangle(738,true);
  wrapped(d.mis?.wrongEq||String(d.wrong||'Kenar uzunluğu'),262,403,400,2,28,'#ffd2c8');wrapped(s.f,738,403,410,2,29,accent);
  txt('Kenar uzunluğu ile karenin alanını ayır.',500,463,22,'#e5edf0');
 }else if(d.tip==='compare'){
  const has=!!d.wrong;rect(47,156,430,249,'#432f34');rect(523,156,430,249,'#234e47');
  txt(has?(d.mis?.label.includes('Karekök')?'EKSİK KALAN ADIM':'OLASI YANLIŞ YOL'):'SORUDA VERİLEN',262,191,19,'#ffbaad',396);
  txt('DOĞRU YAKLAŞIM',738,191,19,accent,396);
  wrapped(has?(d.mis?.wrongEq||d.wrong):q.q,262,278,380,3,37,'#fff0eb');
  wrapped(has?(s.i===0?s.f:d.mis?.rightEq||s.f):s.f,738,278,390,3,35,'#e0fff0');
  txt(has?'Sonucu değil, yöntemi kontrol et.':'Adımları sırayla kontrol et.',500,450,23,'#dbe8ec');
 }else if(d.tip==='steps'){
  for(let i=0;i<=s.i;i++){
   const show=smooth(phase*3-i*.32);g.save();g.globalAlpha=Math.max(.06,show);let Y=151+i*98;rect(78+45*(1-show),Y,844,82,i===s.i?colors[0]:'#ffffff12',16);rect(92,Y+16,48,50,accent,11);txt(i+1,116,Y+41,27,colors[1],45);wrapped(d.verified[i],530,Y+41,730,2,30,i===s.i?accent:'#edf5f6');g.restore();
  }
  txt('Her adım bir sonrakini hazırlar.',500,464,22,'#c7dce0');
 }else if(d.tip==='diagram'&&t>=6&&t<=8){
  scienceIllustration(g,t,q,p,s.i);wrapped(s.f,500,427,910,2,26,accent);
 }else if(d.tip==='recap'){
  rect(135,153,730,250,'#ffffff12',30);g.save();g.translate(500,270);g.scale(pulse,pulse);g.translate(-500,-270);txt('✓',500,205,44,accent);wrapped(s.f,500,285,660,3,41,accent);g.restore();txt('SONUCU KONTROL ET',500,366,19,'#d5e6e7');
 }else{
  rect(110,162,780,225,'#ffffff12',26);g.save();g.translate(500,270);g.scale(pulse,pulse);g.translate(-500,-270);wrapped(s.f,500,266,715,3,48,accent);g.restore();txt('ADIM '+(s.i+1)+' • '+bank[t].name,500,359,20,'#c6dce3',740);
 }
 g.restore();rect(92,487,816,5,'#ffffff22',2);rect(92,487,816*phase,5,accent,2)
}
