'use strict';
let conversation=[],questionLink=null,flight=null,speaker=null,typing='',lastIssue='',speakerURL=null,sessionNo=0;
function stopVoice(){
 if(speaker){speaker.pause();speaker=null}
 if(speakerURL){URL.revokeObjectURL(speakerURL);speakerURL=null}
 sessionNo++
}
function leaveChat(){
 if(el('saybox'))typing=el('saybox').value;
 if(flight){flight.abort();flight=null;if(conversation.at(-1)?.role==='user')conversation.at(-1).failed=true}
 stopVoice()
}
function clearChat(){leaveChat();conversation=[];questionLink=null;typing='';lastIssue='';if(el('saybox'))el('saybox').value=''}
function teacher(link=null){
 if(link){clearChat();questionLink=link;typing=link.note||'';if(el('saybox'))el('saybox').value=typing}
 mount('teacher',7,'Yapay öğretmenimle konuş','Sorular seçilen AI hizmetine iletilir. Kişisel bilgi paylaşma.');
 const ctx=questionLink,refs=mistakes().slice(0,3);
 const suggestions=ctx?['İlk adımı daha basit açıklar mısın?','Nerede hata yapmış olabilirim?','Günlük hayattan bir örnek verir misin?']:allTopics().filter(i=>!bank[i].practice).slice(0,3).map(i=>bank[i].name+' konusunu açıklar mısın?');
 el('page').innerHTML=`<div class="talkGrid"><section class="card conversation">
  <div class="apart pane"><div class="line">${badge(1,'brain-circuit',true)}<div><b>MAVERA</b><div class="minor">AI · ${esc(selectedModel||tr8("Model seç"))}</div></div></div>${btn('newChat','Yeni sohbet','rotate-ccw','btn compact')}</div>
  <div id="log" class="thread" role="log" aria-label="Sohbet"></div>
  <div id="issue" role="status"></div>
  <form id="talkform"><textarea rows="2" id="saybox" aria-label="Öğretmenime mesaj" placeholder="Sorunu yaz…  Enter ile gönder" maxlength="600"></textarea><div class="apart"><small>Yanıtı kontrol et. Model hata yapabilir.</small><button class="btn primary" id="send" type="submit">Gönder ${ic('arrow-right')}</button><button class="btn" id="cancelChat" type="button" hidden>Durdur</button></div></form>
 </section><section class="vcol">
 ${ctx?`<div class="card vcol"><div class="label">Şu anki soru</div><b>${esc(ctx.q.q)}</b>${ctx.wrong?'<p class="minor">Senin yanıtın • '+esc(ctx.wrong)+'</p>':''}
 <p class="example">${esc(ctx.q.steps.map(s=>s.f).join(' → '))}</p>
 ${ctx.id?btn('review:'+ctx.id,'Soru çözümüne dön','arrow-left'):btn('lesson:'+ctx.t,'Derse dön','arrow-left')}</div>`:
 `<div class="card vcol"><b>Sorabileceğin sorular</b>${suggestions.map((s,i)=>'<button class="listbtn" data-suggest="'+i+'">'+esc(s)+'</button>').join('')}</div>`}
 ${ctx?'<div class="card vcol"><b>Buradan başla</b>'+suggestions.map((s,i)=>'<button class="listbtn" data-suggest="'+i+'">'+esc(s)+'</button>').join('')+'</div>':''}
 ${refs.length?'<div class="card vcol"><b>Hata defterinden sor</b>'+refs.map(r=>btn('ask:'+r.id,bank[r.t].name+' · '+esc(bank[r.t].items[r.i].opts[r.choice]),'notebook-pen','listbtn')).join('')+'</div>':''}
 ${state.test?btn('resume','Teste geri dön','arrow-left'):''}
 
 </section></div>`;
 el('saybox').value=typing;
 el('talkform').onsubmit=e=>{e.preventDefault();submitChat()};
 el('saybox').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();submitChat()}};
 el('cancelChat').onclick=()=>flight?.abort();
 document.querySelectorAll('[data-suggest]').forEach(b=>b.onclick=()=>{el('saybox').value=tr8(suggestions[+b.dataset.suggest]);el('saybox').focus()});
 el('issue').textContent=lastIssue||(!state.ai?'Sohbet için Ayarlar’dan modeli aç.':model==='off'||model==='missing'?modelMsg():'');
 window.MaveraRooms20?.dock('teacher');renderChat();el('saybox').focus({preventScroll:true});
}
function renderChat(){
 const l=el('log');if(!l)return;
 l.innerHTML=conversation.length?conversation.map((m,i)=>`<div class="bubble ${m.role}"><div class="who">${m.role==='user'?'Sen':m.checked?'Ders çözümü • model yanıtında tutarsızlık algılandı':'MAVERA • '+esc(m.modelName||'AI modeli')}</div>${m.role==='assistant'&&m.reasoned?'<div class="thoughtDone15">'+esc(thoughtLabel15(m.reasoningMs))+'</div>':m.role==='assistant'&&m.waitMs?'<div class="thoughtDone15">'+esc(waitLabel15(m.waitMs))+'</div>':''}<div class="utter">${esc(m.content)}</div>${m.link?support(m.link):m.role==='assistant'&&m.subject>=0?'<div class="mathNote"><b>Ders notu • '+esc(bank[m.subject].name)+'</b><p>'+esc(bank[m.subject].rule)+'</p></div>':""}
 ${m.role==='assistant'?`<div class="wrap top">${currentLang()==='tr'?'<button class="plain" data-read="'+i+'">'+ic('volume-2',16)+' Dinle</button>':''}</div>${m.cut?'<small>Uzunluk sınırına ulaşıldı. “Devam et” yazabilirsin.</small>':''}`:''}</div>`).join(''):
 '<div class="hello">'+badge(1,'brain-circuit')+'<h2>'+(questionLink?'Bu soruda nerede takıldın?':'Bugün neyi merak ediyorsun?')+'</h2><p class="minor">Bir soru yaz. Gelen yanıtı okuyabilir veya dinleyebilirsin.</p></div>';
 l.querySelectorAll('[data-read]').forEach(b=>b.onclick=()=>readReply(b,conversation[+b.dataset.read].content));
 l.scrollTop=l.scrollHeight
}
function durationLabel15(ms){
 const n=Math.round(Math.max(0,ms)/100)/10;
 return n.toLocaleString(currentLang()==='ar'?'ar':currentLang()==='en'?'en':'tr',{maximumFractionDigits:1});
}
function thoughtLabel15(ms){
 const n=durationLabel15(ms);
 return currentLang()==='en'?n+' seconds of thinking':currentLang()==='ar'?'استغرق التفكير '+n+' ثانية':n+' saniye düşündü';
}
function waitLabel15(ms){
 const n=durationLabel15(ms);
 return currentLang()==='en'?'Answered in '+n+' s':currentLang()==='ar'?'تم الرد خلال '+n+' ثانية':n+' saniyede yanıtladı';
}
function showThinking21(){return false}
function chatHistory15(){
 // Keep complete exchanges in chronological order, up to eight turns and a
 // UTF-8 budget. Failed/aborted messages do not enter the model context.
 const good=conversation.filter(m=>!m.failed),pairs=[];
 for(let i=1;i<good.length;i++)if(good[i-1].role==='user'&&good[i].role==='assistant'){
  pairs.push([good[i-1],good[i]].map(m=>({role:m.role,content:m.content})));
 }
 const enc=new TextEncoder(),history=[];let budget=14000;
 for(const pair of pairs.slice(-8).reverse()){
  const bounded=pair.map(m=>{
   let t=m.content;
   while(enc.encode(t).length>5900)t=t.slice(0,Math.floor(t.length*.85));
   return {role:m.role,content:t};
  });
  const cost=enc.encode(JSON.stringify(bounded)).length;
  if(cost>budget)break;
  budget-=cost;history.unshift(...bounded);
 }
 return history;
}
function unlockChat(){
 if(!el('send'))return;
 el('send').hidden=!!flight;el('cancelChat').hidden=!flight;
 document.querySelectorAll('[data-read]').forEach(b=>b.disabled=!!flight)
}
function extractTriangle(text){
 if(!/dik kenar|pisagor|hipotenüs/i.test(text)){const result=solveFree(text);return result?.t===0?result:null;}
 const nums=text.match(/\d+(?:[.,]\d+)?/g)||[];
 if(nums.length!==2||!nums.every(n=>/^\d{1,2}$/.test(n)&&Number(n)>0))return null;
 let [a,k]=nums.map(Number);let rev=/hipotenüs[^0-9]{0,14}\d|\d+\s*(cm|m)?\s*(ve |olan )?hipotenüslü/i.test(text)&&/dik kenar/i.test(text);
 if(rev){a=Math.min(...nums.map(Number));k=Math.max(...nums.map(Number));if(a===k)return null}
 if(!rev&&!/dik kenar/i.test(text))return null;
 if(/\d+\s*(mm|m|cm|km)\b/gi.test(text)&&new Set(Array.from(text.matchAll(/\d+\s*(mm|m|cm|km)\b/gi),m=>m[1])).size>1)return null;
 const val=rev?k*k-a*a:k*k+a*a,x=Math.sqrt(val),r=String(+x.toFixed(2)).replace('.',','),eq=Number.isInteger(x)?'= ':'≈ ';
 return {t:0,q:{q:text.slice(0,210),v:[a,rev?x:k,rev?k:x,+rev],custom:true,steps:[
  {...extra[rev?1:0],title:'Dik açıyı bul',f:rev?a+'² + x² = '+k+'²':'x² = '+a+'² + '+k+'²'},
  {...extra[rev?3:2],title:rev?'Farkı bul':'Kareleri topla',f:(rev?k*k+' − '+a*a:a*a+' + '+k*k)+' = '+val},
  {...extra[Number.isInteger(x)?4:5],title:'Uzunluğu bul',f:'√'+val+' '+eq+r}
 ]}}
}
function topicOf(s){
 const l=s.toLocaleLowerCase('tr');
 const keys=[/hipotenüs|dik kenar|pisagor|dik üçgen/,/denklem|eşitliğin/,/olasılık|olasılığ|ihtimal|madeni para|yazı tura/,/üslü|kuvveti|üzeri/,/karekök|kare kök|√/,/doğrusal|eğim|sabit artış/,/dna|kromozom|nükleotit|genetik/,/basınç|basıncı|yoğunluk/,/mevsim|ekinoks|gündönüm/,/paragraf|ana düşünce|ana fikir|çıkarım/,/fiilimsi|isim.fiil|sıfat.fiil|zarf.fiil/,/millî mücadele|milli mücadele|samsun|amasya|erzurum|sivas kongresi/,/friendship|davet|would you|how about|ingilizce/];
 if(grade17()!==8){
  // Prefer a prepared topic in the selected grade; never ground in an unrelated grade.
  const tokens=l.match(/[a-zçğıöşü0-9]{4,}/g)||[];
  const scored=allTopics().map(i=>({i,score:tokens.reduce((n,w)=>n+((bank[i].name+' '+bank[i].desc).toLocaleLowerCase('tr').includes(w)?1:0),0)})).sort((a,b)=>b.score-a.score);
  return scored[0]?.score?scored[0].i:-1;
 }
 const local=keys.findIndex(r=>r.test(l));if(local>=0)return local;return [/hypotenuse|pythagor|right triangle|فيثاغورس|الوتر/,/equation|معادلة/,/probability|احتمال/,/exponent|power|أسس/,/square root|جذر/,/linear relationship|علاقة خطية/,/dna|gene|chromosome|الحمض النووي|جين/,/pressure|الضغط/,/season|الفصول/,/main idea|reading comprehension|الفكرة الرئيسة/,/verbals|المشتقات الفعلية/,/national struggle|النضال الوطني/,/invitation|friendship|دعوة/].findIndex(r=>r.test(l))
}
function ground(s,link){
 let i=topicOf(s),more='';
 if(i>=0&&!link)more=bank[i].name+' • '+bank[i].rule+' '+bank[i].reading.sections.map(s=>s.example).join(' ');
 if(i===4||link?.t===0)more+=' Bir uzunluğun karesinden uzunluğa dönmek için pozitif karekökünü alırız. Karekök, pozitif sayılarda kare alma işlemini geri alır.';
 if(link?.t===0&&i===4)more+=' Bu örnekte '+baseSteps(link.q)[2].f+'. Karekökten ÖNCE alanı zaten bulduk. Son aşamada uzunluğu buluyoruz.';
 if(/madeni para|yazı.tura|tura|bozuk para/i.test(s))more+=' Adil bir madeni paranın tek atışta iki eş olasılıklı sonucu vardır. Yazı veya tura gelir. Yazı olasılığı 1/2, tura olasılığı da 1/2 olur. Paranın değeri önemli değildir.';
 return 'Öğrencinin sınıfı: '+grade17()+'. '+more
}
function support(link){
 const q=link.q,form=q.steps.map(s=>s.f).join(' → ');
 return '<div class="mathNote"><b>Ders notu • '+esc(bank[link.t].name)+'</b><div>'+esc(form)+'</div>'+(link.t===0?'Kareler bize alanı verir. Kenar uzunluğuna dönmek için bu alanın pozitif karekökünü alırız.':esc(q.steps[2].s))+'</div>'
}
function chatContext(link){
 if(!link)return '';
 return qContext(link.t,link.q)+(link.wrong?' Öğrencinin seçtiği yanıt: '+link.wrong:'')+(link.note?' Notu: '+link.note:'')
}
function normalizeReply(s){
 return s.replace(/\\sqrt\{([^{}]+)\}/g,'√($1)').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g,'($1)/($2)').replace(/\\(times|cdot)/g,'×').replace(/\\[\[\]()]/g,'').replaceAll('^2','²').replaceAll('**','').replace(/dikkenar/gi,'dik kenar').replace(/\n{3,}/g,'\n\n').trim()
}
async function submitChat(){
 if(flight)return;
 const text=el('saybox').value.trim();if(!text)return;
 if(!state.ai){el('issue').textContent='Sohbet için Ayarlar’dan modeli aç.';return}
 stopVoice();
 const subject=topicOf(text),direct=extractTriangle(text);
 const other=questionLink&&subject>=0&&subject!==questionLink.t&&!(questionLink.t===0&&subject===4);
 const change=other||/başka konu|konuyu değiş|yeni soru|fotosentez|gezegen|tarih|edebiyat/i.test(text);
 const link=direct||(change?null:questionLink);
 questionLink=link;
 const job=flight=new AbortController();
 const past=chatHistory15();
 const one={role:'user',content:text};conversation.push(one);typing='';el('saybox').value='';lastIssue='';el('issue').textContent='';
 renderChat();unlockChat();
 const isThinking=showThinking21(),startedAt=performance.now();
 let l=el('log');
 l.insertAdjacentHTML('beforeend','<div class="bubble assistant"><div class="who">MAVERA • '+esc(selectedModel||'AI modeli')+'</div><div id="stream" class="utter"><div class="thinking15"><span class="thinkingDots15" aria-hidden="true"><i></i><i></i><i></i></span><span id="thinkingText15"></span><span id="thinkingTime15" class="thinkingTime15">0</span></div></div></div>');
 const tick=()=>{
  if(flight!==job||!el('thinkingTime15'))return;
  el('thinkingText15').textContent=tr8(isThinking?'Düşünüyor…':'Yanıt hazırlanıyor…');
  el('thinkingTime15').textContent=Math.floor((performance.now()-startedAt)/1000)+' '+tr8('sn');
 };
 tick();const timer=setInterval(tick,200);l.scrollTop=l.scrollHeight;
 const time=setTimeout(()=>job.abort(),aiConfig21.mode==="relay"?260000:180000);
 try{
  const reply=await infer('chat',[...past,{role:'user',content:text}],chatContext(link)+" "+ground(text,link),job.signal,raw=>{if(flight===job&&el('stream')&&raw.trim()){clearInterval(timer);el('stream').textContent=link?.t===0&&/kare\s*kök|√/i.test(text)?'İşlem kontrol ediliyor…':raw;l.scrollTop=l.scrollHeight}});
  if(job.signal.aborted)throw Error('İptal');
  let content=normalizeReply(reply.text),checked=false;
  if(link?.t===0&&/kare\s*kök|√/i.test(text)&&(/kare\s*kök[^.!?]*karesini (bul|hesapla|elde)|kare\s*kök[^.!?]*karelerini (bul|hesapla|elde)|karesini al[ıi]n?mak|karesine eşit tut/i.test(content)||!checkClaim(content))){
   checked=true;content='Kareleri kullanarak aradığımız kenarın karesini bulduk. Uzunluğu elde etmek için kare alma işlemini geri çeviriyoruz. '+baseSteps(link.q)[2].f+'. Uzunluk pozitif olduğu için pozitif kökü kullanıyoruz.'
  }
  if(!checkClaim(content))throw Error('Yanıtta tutarsız bir matematik işlemi algılandı. Aynı soruyu daha kısa bir açıklamayla tekrar sor.');
  conversation.push({role:'assistant',content,modelName:reply.modelName||selectedModel,tokens:reply.tokens,ms:reply.ms,cut:reply.cut,link,checked,subject,reasoned:reply.reasoned,reasoningMs:reply.reasoningMs,waitMs:reply.waitMs});
  model='ready';el('model').innerHTML=status()
 }catch(e){
  one.failed=true;if(flight===job){lastIssue=job.signal.aborted?'Yanıt durduruldu.':e.message;el('issue').textContent=lastIssue;
  if(!el('saybox').value)el('saybox').value=text;check()}
 }finally{
  clearTimeout(time);clearInterval(timer);
  if(flight===job){flight=null;renderChat();unlockChat();el('saybox').focus()}
 }
}
async function readReply(button,text){
 if(button.dataset.busy){stopVoice();renderChat();return}
 stopVoice();const ticket=sessionNo;
 document.querySelectorAll('[data-read]').forEach(b=>{delete b.dataset.busy;b.textContent='Dinle'});
 button.dataset.busy='1';button.textContent='Ses hazırlanıyor…';
 try{
  const chunks=text.match(/[^.!?\n]+[.!?]?/g)||[text];
  const group=[];for(let s of chunks){while(s.length>220){group.push(s.slice(0,220));s=s.slice(220)}if(s.trim())group.push(s)}
  for(let s of group){
   if(sessionNo!==ticket)return;
   const data=await synthesize(s);
   if(sessionNo!==ticket)return;
   speakerURL=URL.createObjectURL(new Blob([data],{type:'audio/wav'}));
   speaker=new Audio(speakerURL);button.textContent='Durdur';
   await new Promise((yes,no)=>{speaker.onended=yes;speaker.onerror=no;speaker.onpause=()=>{if(sessionNo!==ticket)yes()};speaker.play().catch(no)});
   if(sessionNo!==ticket)return;
   URL.revokeObjectURL(speakerURL);speakerURL=null
  }
 }catch{if(sessionNo===ticket)toast('Ses açılamadı. Ses motoru dosyalarını kontrol et.')}
 finally{if(sessionNo===ticket){stopVoice();renderChat()}}
}

