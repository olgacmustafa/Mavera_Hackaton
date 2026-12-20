// Arithmetic verification for AI tutor, no separate question-solver UI.
'use strict';
function solveFreeTR(text){
 const question=text.trim().replace(/\s+/g,' '),lower=question.toLocaleLowerCase('tr');
 if(question.length<3||question.length>260)return null;
 if(/hipotenüs|pisagor|dik üçgen|dik kenar/.test(lower)){
  const nums=Array.from(lower.matchAll(/(?<![\d.,-])\d{1,2}(?:[.,]\d+)?(?![\d.,])/g),m=>m[0]);
  if(nums.length!==2||nums.some(n=>/[.,]/.test(n)))return null;
  const units=[...new Set(Array.from(lower.matchAll(/\d+\s*(cm|mm|km|m)\b/g),m=>m[1]))];
  const unit=units[0]||'birim';if(units.length>1)return null;
  let [a,b]=nums.map(Number);if(a<1||b<1||a>50||b>50)return null;
  const missing=/diğer dik kenar|öteki dik kenar|bilinmeyen dik kenar/.test(lower)&&/hipotenüs/.test(lower);
  if(missing){
   const hyp=lower.match(/hipotenüs(?:ü|ün|u)?\s*(?:uzunluğu\s*)?(\d{1,2})\b/)||lower.match(/(\d{1,2})\s*(?:cm|mm|km|m)?\s*hipotenüs/);
   if(!hyp)return null;const c=+hyp[1],known=a===c?b:a;
   if(c<=known||c!==a&&c!==b)return null;
   return {t:0,q:triangleItem(known,c,true,unit,question)};
  }
  if(!/dik kenar/.test(lower)||!/hipotenüs|köşegen/.test(lower)||/hipotenüs(?:ü|ün|u)?\s*\d/.test(lower))return null;
  return {t:0,q:triangleItem(a,b,false,unit,question)}
 }
 const lin=lower.match(/^\s*(\d{1,2})\s*x\s*\+\s*(\d{1,2})\s*=\s*(\d{1,3})(?:\s+denklemin(?:i)?\s*çöz\.?)?\s*\??$/);
 if(lin){
  const [,A,B,C]=lin.map(Number),x=(C-B)/A;if(A<1||A>9||!Number.isInteger(x)||x<1||x>30||C>200)return null;
  return {t:1,q:{q:question,v:[A,B,C,x],opts:[String(x)],focusMap:[0],steps:[{title:'Denklemi dengele',s:'Eşitliğin iki tarafından '+B+' çıkar.',f:A+'x + '+B+' = '+C},{title:'Bilinmeyeni yalnız bırak',s:C+' sayısından '+B+' çıkarınca '+(C-B)+' kalır.',f:A+'x = '+(C-B)},{title:'Katsayıya böl',s:'İki tarafı '+A+' sayısına böl. Sonuç '+x+'.',f:'x = '+x}]}};
 }
 const ar=lower.match(/^\s*(\d{1,3})\s*([+\-−×*÷/])\s*(\d{1,3})(?:\s*(?:işleminin sonucu kaçtır\??|işlemi kaç\??|\=\s*\?|\?))?\s*$/);
 if(ar){
  let [,a,op,b]=ar;a=+a;b=+b;op=op==='-'?'−':op==='*'?'×':op==='/'?'÷':op;
  if(op==='÷'&&(!b||a%b!==0)||op==='−'&&a<b||op==='×'&&a*b>9999)return null;
  const n=op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:a/b,f=op==='+'?1:op==='−'?2:3,rule=bank[13].hints[f-1].s;
  return {t:13,q:{q:question,opts:[String(n)],focusMap:[0],steps:[{title:'İşlemi tanı',f:a+' '+op+' '+b,s:rule},{title:'Hesapla',f:a+' '+op+' '+b+' = '+n,s:'İşlemi yaptığında '+n+' elde edersin.'},{title:'Sonucu kontrol et',f:'Sonuç: '+n,s:'Sonuç '+n+'. Ters işlemle kontrol et.'}]}};
 }
 return null
}
