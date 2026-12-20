'use strict';
importScripts('piper_phonemize.js','ort.wasm.min.js');
let session,phonemes,ids=[],pending=Promise.resolve();
async function setup(){
 if(session)return;
 ort.env.wasm.numThreads=1;
 ort.env.wasm.wasmPaths=new URL('./',self.location).href;
 ort.env.logLevel='error';
 const [ph,ses]=await Promise.all([
 createPiperPhonemize({
  print:line=>{try{let r=JSON.parse(line);if(r.phoneme_ids)ids.push(...r.phoneme_ids)}catch{}},
  printErr:s=>console.warn(String(s).slice(0,180)),
  locateFile:n=>new URL(n.split('/').pop(),self.location).href
 }),
 ort.InferenceSession.create('tr.onnx',{executionProviders:['wasm'],graphOptimizationLevel:'all'})
 ]);
 phonemes=ph;session=ses
}
async function speak(text){
 await setup();
 ids=[];
 phonemes.callMain(['-l','tr','--input',JSON.stringify([{text}]),'--espeak_data','/espeak-ng-data']);
 if(ids.length<3||ids.length>1350)throw new Error('Sesbirim oluşturulamadı');
 const t=(type,data,shape)=>new ort.Tensor(type,data,shape);
 const y=await session.run({input:t('int64',BigInt64Array.from(ids,BigInt),[1,ids.length]),input_lengths:t('int64',BigInt64Array.from([BigInt(ids.length)]),[1]),scales:t('float32',new Float32Array([.50,1,.333]),[3])});
 let f=y.output.data,peak=.08;for(const n of f)peak=Math.max(peak,Math.abs(n));
 let buf=new ArrayBuffer(44+2*f.length),v=new DataView(buf);
 for(let [i,s] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j));
 for(let [i,x] of [[4,buf.byteLength-8],[16,16],[24,22050],[28,44100],[40,2*f.length]])v.setUint32(i,x,true);
 for(let [i,x] of [[20,1],[22,1],[32,2],[34,16]])v.setUint16(i,x,true);
 for(let i=0;i<f.length;i++)v.setInt16(44+2*i,Math.round(f[i]*30000/peak),true);
 return buf
}
onmessage=e=>{
 const {id,text}=e.data;
 pending=pending.then(async()=>{try{
 const buf=text?await speak(text):null;postMessage({id,buf},buf?[buf]:[])
 }catch(e){postMessage({id,error:String(e).slice(0,256)})}})
}
