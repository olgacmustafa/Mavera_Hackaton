'use strict';
// The same-origin backend routes AI via Gemini or SMS; speech synthesis stays local.
async function infer(mode,messages,context,signal,progress){
 if(!state.ai)throw Error('AI modeli Ayarlar bölümünde kapalı.');
 const res=await fetch('api/teacher',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({mode,messages,context,grade:grade17(),lang:currentLang()}),signal});
 if(!res.ok){const detail=await res.text();throw Error(detail.trim().slice(0,350)||'AI bağlantısı yanıt vermedi. Ayarları kontrol et.');}
 const reader=res.body.getReader(),dec=new TextDecoder();let all='',buf='',meta;
 while(true){
  const {done,value}=await reader.read();buf+=dec.decode(value,{stream:!done});
  const rows=buf.split('\n');buf=done?'':rows.pop();
  for(const row of rows){if(!row.trim())continue;const obj=JSON.parse(row);
   if(obj.error)throw Error('AI yanıtı tamamlayamadı.');
   all+=obj.message?.content||'';if(obj.done)meta=obj;
   if(progress&&all.trim())progress(all)
  }
  if(done)break;
 }
 if(!meta||!all.trim())throw Error('Model yanıtı eksik kaldı.');
 return {text:all.trim(),modelName:meta.model||selectedModel,transport:meta.transport||"",tokens:meta.eval_count||0,ms:Math.round((meta.total_duration||0)/1e6),load:Math.round((meta.load_duration||0)/1e6),cut:meta.done_reason==='length',reasoned:meta.reasoned===true,reasoningMs:Number(meta.reasoning_ms)||0,waitMs:Number(meta.wait_ms)||0}
}
let synthesizer=null,tid=0;
const backlog=new Map();
function synthesize(text,signal){
 if(signal?.aborted)return Promise.reject(new DOMException('İptal','AbortError'));
 if(!synthesizer){
  const w=synthesizer=new Worker('voice/synth.js');
  w.onmessage=({data})=>{const item=backlog.get(data.id);if(!item)return;
   backlog.delete(data.id);clearTimeout(item.timer);
   if(data.error)item.reject(Error(data.error));else item.resolve(data.buf)};
  w.onerror=()=>{for(const item of backlog.values()){clearTimeout(item.timer);item.reject(Error('Türkçe ses motoru yüklenemedi.'))}backlog.clear();w.terminate();synthesizer=null}
 }
 const id=++tid;
 return new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>{backlog.delete(id);reject(Error('Ses üretimi zaman aşımına uğradı.'))},60000);
  backlog.set(id,{resolve,reject,timer});
  signal?.addEventListener('abort',()=>{if(backlog.delete(id)){clearTimeout(timer);reject(new DOMException('İptal','AbortError'))}},{once:true});
  synthesizer.postMessage({text:voiceText(text),id})
 })
}
function voiceText(s){
 return s.replace(/(\d+)\s*\/\s*(\d+)/g,'$1 bölü $2').replaceAll('²',' kare ').replaceAll('√',' karekök ').replaceAll('×',' çarpı ').replaceAll('÷',' bölü ').replaceAll(' + ',' artı ').replaceAll(' = ',' eşittir ').replaceAll('≈',' yaklaşık ').replaceAll(' − ',' eksi ').replace(/\bcm\b/g,'santimetre').replace(/[*_$#`\\]/g,' ').trim()
}
function clean(s,n=175){
 if(typeof s!=='string')return '';
 return s.replace(/[<>*#_`$]/g,'').replace(/\s+/g,' ').trim().slice(0,n)
}
function checkClaim(s){
 for(const m of s.matchAll(/(?:√\s*\(?(\d+)\)?|(\d+)['’]?(?:in|un|ün|ın)?\s*karekökü)\s*(?:=|eşittir|ise|:)\s*(\d+)(?!\d|[,.]\d|\s*[-+×÷−])/gi)){
  if(Number(m[1]||m[2])!==Number(m[3])**2)return false
 }
 return true
}
function qContext(t,q){return bank[t].name+'. '+q.q+'\nDoğru çözüm: '+q.steps.map(s=>s.f+' ('+s.s+')').join('; ')+'. '+bank[t].rule}
function safePlan(m){
 let j=JSON.parse(m.text);
 return ['giris','ipucu','kontrol'].map(k=>{const s=clean(j[k],146);return s.length>=7&&!/[0-9=√²×]/.test(s)&&!/[\u3400-\u9fff]/.test(s)&&s.length<146?s:''})
}
