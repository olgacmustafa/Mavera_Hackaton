'use strict';
// Every frame is drawn on this computer. Local ONNX synthesis provides mono PCM.
function lines(c,str,width){
 let rows=[''];for(let w of str.split(/\s+/)){
  const last=rows.length-1,joined=(rows[last]+' '+w).trim();
  if(c.measureText(joined).width>width&&rows[last])rows.push(w);else rows[last]=joined
 }return rows
}
function storyboard(cv,topic,q,s,t){
 if(s.dynamic){drawDynamicScene(cv,topic,q,s,t);return}
 if(topic>=0&&topic<6){draw(cv,topic,q,s.i,t,s.head);return}
 const g=cv.getContext('2d');
 g.setTransform(cv.width/1000,0,0,cv.height/510,0,0);
 const bg=g.createLinearGradient(0,0,1000,510);bg.addColorStop(0,'#163949');bg.addColorStop(1,'#102639');g.fillStyle=bg;g.fillRect(0,0,1000,510);
 for(let x=15;x<1000;x+=30)for(let y=15;y<510;y+=30){g.fillStyle='#ffffff16';g.fillRect(x,y,2,2)}
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=sea;g.font='700 23px Manrope, sans-serif';
 g.fillText(bank[topic].subject.toLocaleUpperCase('tr')+'   •   ADIM '+(s.i+1)+' / 3',500,64);
 g.fillStyle=whiteLabel();g.font='800 41px Manrope, sans-serif';
 g.fillText(s.title,500,136-12*smooth(t*3),920);
 g.strokeStyle=sea;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(125,193);g.lineTo(125+750*smooth(t*2.1),193);g.stroke();
 const hasArt=topic>=6&&topic<=8&&s.i===0;
 if(hasArt){scienceIllustration(g,topic,q,t,s.i)}
 g.font='750 '+(hasArt?25:36)+'px Manrope, sans-serif';let ll=lines(g,s.f||s.s,855);
 ll.forEach((l,i)=>{g.globalAlpha=.18+.82*smooth((t*1.65-i/ll.length)*4);g.fillStyle=s.i===2?sea:'#ecf6ff';g.fillText(l,500,(hasArt?402:291)+(i-(ll.length-1)/2)*(hasArt?30:49),895)});
 g.globalAlpha=1;g.font='600 20px Manrope,sans-serif';g.fillStyle=dim;if(!hasArt)g.fillText(q.q.slice(0,125),500,421,875);
 for(let i=0;i<3;i++){g.beginPath();g.arc(447+53*i,467,i===s.i?10:6,0,2*Math.PI);g.fillStyle=i===s.i?sun:'#5f7d8e';g.fill()}
 function whiteLabel(){return '#fff'}
}
function composeFrame(dest,board,topic,q,s,t,subtitle=''){
 storyboard(board,topic,q,s,t);
 const g=dest.getContext('2d');g.fillStyle=dark;g.fillRect(0,0,1000,628);g.drawImage(board,0,0,1000,510);
 g.fillStyle='#0e2130';g.fillRect(0,510,1000,118);g.fillStyle='#f8fbff';g.textAlign='center';g.textBaseline='middle';
 if(topic<0){g.font='700 23px Manrope, sans-serif';g.fillStyle=sea;g.fillText(q.q,500,569,925);return}
 let size=27,rows;
 do{g.font='600 '+size+'px Manrope, sans-serif';rows=lines(g,subtitle||s.caption||s.s,923);size--}while(rows.length>3&&size>15);
 rows.forEach((r,j)=>g.fillText(r,500,569+(j-(rows.length-1)/2)*(size+6),930))
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function createMovie(topic,q,steps,signal,status){
 const audio=[],starts=[],rate=48000,fps=15;
 let length=0;
 const tick=()=>{if(signal.aborted)throw new DOMException('İptal','AbortError')};
 await document.fonts.ready;
 const start=performance.now();
 // Synthesize sentence by sentence so subtitles appear at the exact spoken sentence, not an
 // entire static paragraph. Narrative and verified visual animation are independent.
 const captions=[];
 for(let [i,s] of steps.entries()){
  tick();status('Piper öğreterek anlatıyor',(i+1)+' / '+steps.length,9+Math.round(i/steps.length*41));
  const sentences=(s.s.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[s.s]).map(x=>x.trim()).filter(Boolean);
  const chunks=[],cue=[];let sceneLength=0;
  for(const sentence of sentences){
   tick();const buf=await synthesize(sentence,signal);tick();
   const raw=new Int16Array(buf,44);
   const span=Math.ceil((raw.length/22050+.16)*fps)*rate/fps;
   let pcm=new Float32Array(span);
   for(let j=0;j<raw.length-1;j++){
    const k0=Math.ceil(j*rate/22050),k1=Math.ceil((j+1)*rate/22050);
    for(let k=k0;k<k1;k++){const f=k*22050/rate-j;pcm[k]=(raw[j]*(1-f)+raw[j+1]*f)/32768}
   }
   cue.push({start:sceneLength/rate,end:(sceneLength+pcm.length)/rate,text:sentence});chunks.push(pcm);sceneLength+=pcm.length;
  }
  const pcm=new Float32Array(sceneLength);let offset=0;for(const c of chunks){pcm.set(c,offset);offset+=c.length}
  captions.push(cue);audio.push(pcm);starts.push(length/rate);length+=pcm.length;
 }

 const voiceMs=performance.now()-start;
 const canvas=document.createElement('canvas'),board=document.createElement('canvas');canvas.width=1000;canvas.height=628;board.width=1000;board.height=510;
 if(typeof VideoEncoder==='undefined'||typeof AudioEncoder==='undefined')throw Error('WebCodecs gerekli. Güncel Chrome veya Edge ile TARAYICIDA.bat seçeneğini dene.');
 let muxer=new WebMMuxer.Muxer({target:new WebMMuxer.ArrayBufferTarget(),video:{codec:'V_VP8',width:1000,height:628,frameRate:fps},audio:{codec:'A_OPUS',numberOfChannels:1,sampleRate:rate},firstTimestampBehavior:'offset'});
 let err;
 const vc=new VideoEncoder({output:(chunk,m)=>muxer.addVideoChunk(chunk,m),error:e=>err=e});
 const ac=new AudioEncoder({output:(chunk,m)=>muxer.addAudioChunk(chunk,m),error:e=>err=e});
 try{
  vc.configure({codec:'vp8',width:1000,height:628,bitrate:1450000,framerate:fps,latencyMode:'realtime'});
  ac.configure({codec:'opus',sampleRate:rate,numberOfChannels:1,bitrate:64000});
  let samples=0,frames=0;
  for(let [i,pcm] of audio.entries()){
   let step=steps[i],nframe=Math.round(pcm.length*fps/rate);
   for(let pos=0;pos<pcm.length;pos+=960){
    tick();if(err)throw err;
    const num=Math.min(960,pcm.length-pos),part=new AudioData({format:'f32',sampleRate:rate,numberOfFrames:num,numberOfChannels:1,timestamp:Math.round(samples*1e6/rate),data:pcm.subarray(pos,pos+num)});
    ac.encode(part);part.close();samples+=num;
    if(ac.encodeQueueSize>40)await ac.flush()
   }
   for(let j=0;j<nframe;j++){
    tick();if(err)throw err;
    const elapsed=j/fps,cue=captions[i].find(c=>elapsed>=c.start&&elapsed<c.end);
    composeFrame(canvas,board,topic,q,step,j/nframe,step.caption||cue?.text||'');
    const frame=new VideoFrame(canvas,{timestamp:Math.round(frames*1e6/fps),duration:Math.round(1e6/fps)});
    vc.encode(frame,{keyFrame:j===0||j%(fps*3)===0});frame.close();frames++;
    if(frames%8===0){status('Görüntü çiziliyor','Sahne '+(i+1)+' / '+steps.length,50+Math.floor(49*frames*rate/(length*fps)));await sleep(0)}
    while(vc.encodeQueueSize>8){tick();if(err)throw err;await sleep(7)}
   }
  }
  await Promise.all([ac.flush(),vc.flush()]);tick();if(err)throw err;muxer.finalize();
  return {blob:new Blob([muxer.target.buffer],{type:'video/webm'}),starts,sec:length/rate,frames,voiceMs,renderMs:performance.now()-start-voiceMs}
 }finally{if(vc.state!=='closed')vc.close();if(ac.state!=='closed')ac.close()}
}
let player=null;
function closePlayer(){if(player)player.dispose();player=null}
function restorePanel(){
 const v=el('made');if(v){v.pause();v.removeAttribute('src');v.load();v.remove()}
 if(!el('board'))return;
 el('canvas').style.display='block';el('caption').style.display='grid';
 el('board').querySelector('.controls').style.display='flex';
 el('process').replaceChildren();el('record').replaceChildren()
}
function notice(msg,total,pct){
 if(!el('process'))return;
 el('process').innerHTML='<div class="busy"><div class="apart"><b>'+esc(msg)+'</b><span>'+esc(total)+'</span></div><div class="rail"><i style="width:'+Math.max(1,pct)+'%"></i></div></div>'
}
function showFilm(product,topic,q,steps,origin,startAt,who){
 const video=document.createElement('video');video.id='made';video.controls=true;video.playsInline=true;video.muted=!state.audio;
 const src=URL.createObjectURL(product.blob);who.url=src;
 video.src=src;
 const card=el('board');card.prepend(video);
 el('canvas').style.display='none';el('caption').style.display='none';card.querySelector('.controls').style.display='none';
 el('process').innerHTML='';
 const name='Adim-'+new Date().toISOString().replace(/[.:]/g,'-')+'.webm';
 el('record').innerHTML='<div class="proof"><div class="apart"><strong>'+ic('circle-check',17)+' Cihazında üretildi</strong><a class="btn compact" href="'+src+'" download="'+name+'">Videoyu kaydet ↓</a></div><div class="minor top">'+esc(origin)+' · '+esc(localeVoiceNote8())+' · Piper TR · '+Math.round(product.sec)+' sn video</div><details><summary>Üretim ayrıntıları</summary><p>Toplam '+((performance.now()-startAt)/1000).toFixed(1)+' sn • Ses '+(product.voiceMs/1000).toFixed(1)+' sn • Çizim ve kodlama '+(product.renderMs/1000).toFixed(1)+' sn</p><p>'+product.frames+' kare • WebM • VP8 + Opus • '+(product.blob.size/1048576).toFixed(2)+' MB</p><p>'+new Date().toLocaleString('tr-TR')+'</p>'+steps.map((s,i)=>'<p><b>'+(i+1)+'. '+esc(s.head||s.title)+'</b><br>'+esc(s.s)+(s.aiText?'<br><small>Model katkısı • '+esc(s.aiText)+'</small>':'')+'</p>').join('')+'</details></div>';
 if(product.sceneProof&&el('videoSteps')){
  el('videoSteps').innerHTML='<b>Video sahneleri</b>'+steps.map((s,i)=>'<button class="listbtn" data-step="'+i+'">'+(i+1)+'. '+esc(s.title)+' <small>'+esc(sceneNames[s.dynamic.tip])+'</small></button>').join('');
  el('videoSteps').hidden=false;
 }
 if(product.sceneProof){
  const info=product.sceneProof,source=info.raw?'Gerçek model JSON çıktısı':'Yerel kural tabanlı JSON planı';
  el('record').insertAdjacentHTML('beforeend','<details class="top sceneProof7"><summary>Sahne senaryosunu göster · '+esc(source)+'</summary><p class="minor">'+esc(info.label)+'</p><pre class="json7">'+esc(info.raw?info.raw.text:JSON.stringify(info.plan,null,2))+'</pre>'+(info.raw&&info.plan.adjusted?'<p class="minor">Doğrulanmış etkin plan:</p><pre class="json7">'+esc(JSON.stringify(info.plan,null,2))+'</pre>':'')+(info.rejection?'<p class="minor">Model planı kullanılmadı: '+esc(info.rejection)+'</p>':'')+(info.attempt&&!info.raw?'<p class="minor">Reddedilen model çıktısı (videoda kullanılmadı):</p><pre class="json7">'+esc(info.attempt.text)+'</pre>':'')+'</details>');
 }
 const buttons=document.querySelectorAll('[data-step]');
 buttons.forEach(b=>{b.disabled=false;b.onclick=()=>{video.currentTime=product.starts[+b.dataset.step]||0;video.play().catch(()=>{})}});
 video.ontimeupdate=()=>buttons.forEach((b,i)=>b.classList.toggle('on',video.currentTime>=product.starts[i]-.02&&video.currentTime<(product.starts[i+1]??Infinity)-.02));
 video.play().catch(()=>{})
}
async function playLesson(topic,q,sequence,done='',custom=null){
 closePlayer();restorePanel();
 const ctl=new AbortController(),signal=ctl.signal,start=custom?.began??performance.now();
 const who=player={url:null,dispose(){ctl.abort();if(this.url)URL.revokeObjectURL(this.url);restorePanel()}};
 const live=()=>player===who&&!signal.aborted;
 const timer=setInterval(()=>{if(live()&&el('spent'))el('spent').textContent=((performance.now()-start)/1000).toFixed(0)+' sn'},500);
 let source='Yerel ders metni',steps=sequence.map(x=>({...x}));
 const rerun=()=>playLesson(topic,q,sequence,done,custom);
 try{
  const c=el('canvas');storyboard(c,topic,q,steps[0],1);
  el('board').querySelector('.controls').style.display='none';
  document.querySelectorAll('[data-step]').forEach(b=>b.disabled=true);
  el('caption').innerHTML='<span>Yeni video hazırlanıyor · <b id="spent">0 sn</b> <button class="cancelmake" id="cancelmake">İptal</button></span>';el('cancelmake').onclick=()=>ctl.abort();
  const ctx=custom||{};
  const scene=await makeScenePlan(topic,q,steps,ctx,signal,(...args)=>{if(live())notice(...args)});
  if(!live())throw new DOMException('İptal','AbortError');
  steps=scene.sequence;source=scene.label;
  storyboard(el('canvas'),topic,q,steps[0],1);
  if(el('record'))el('record').innerHTML='<div class="proof"><b>'+esc(source)+'</b><p class="minor">Sahne planı seçildi. Sesler ve görüntüler şimdi oluşturuluyor.</p><details><summary>Etkin sahne senaryosu</summary><pre class="json7">'+esc(JSON.stringify(scene.plan,null,2))+'</pre></details></div>';
  if(el('videoSteps')){el('videoSteps').innerHTML='<b>Oluşturulacak sahneler</b>'+steps.map((s,i)=>'<div class="listbtn">'+(i+1)+'. '+esc(s.title)+' <small>'+esc(sceneNames[s.dynamic.tip])+'</small></div>').join('');el('videoSteps').hidden=false;}
  const product=await createMovie(topic,q,steps,signal,(...args)=>{if(live())notice(...args)});
  product.sceneProof=scene;
  if(live())showFilm(product,topic,q,steps,source,start,who)
 }catch(e){
  if(player!==who)return;
  el('process').innerHTML='';el('caption').textContent=signal.aborted?'Üretim iptal edildi.':'Video oluşturulamadı. '+String(e.message).slice(0,140);
  el('record').innerHTML='<div class="proof"><button class="btn" id="regen">Yeniden üret</button><details><summary>Metni oku</summary>'+steps.map(s=>'<p>'+esc(s.s)+(s.aiText?'<br><small>Model katkısı • '+esc(s.aiText)+'</small>':'')+'</p>').join('')+'</details></div>';
  el('regen').onclick=rerun
 }finally{clearInterval(timer)}
}
