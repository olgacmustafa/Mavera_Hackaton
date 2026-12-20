'use strict';
let smsViewTimer=null,smsUiBusy=false,smsDraft9={gateway:'http://10.41.244.101:8080',user:'sms',mode:'test',phone:'',limit:15,memoryMode:'disk'},smsLast9=null;
function stopSMSView9(){if(smsViewTimer)clearInterval(smsViewTimer);smsViewTimer=null}
function smsPanel9(){
 mount('sms',10,'MAVERA SMS','');
 el('page').innerHTML=` <div class="smsGrid9 gap"><div class="vcol"><article class="card"><h3>Merkez SMS servisi · Gemini</h3>
 <form id="smsForm9" class="vcol top" autocomplete="off">
 <label>Gateway adresi<input type="text" id="smsGateway9" value="${esc(smsDraft9.gateway)}" placeholder="http://192.168.1.10:8080" required></label>
 <div class="two"><label>Kullanıcı adı<input type="text" id="smsUser9" value="${esc(smsDraft9.user)}" required></label><label>Gateway şifresi<input id="smsPass9" type="password" required autocomplete="new-password" placeholder="Telefonda görünen şifre"></label></div>
 <label>Erişim modu<select id="smsMode9"><option value="test">Test modu — tek numara</option><option value="jury">Jüri modu — tüm numaralar</option></select></label>
 <label id="smsPhoneRow10">Test yapacak öğrencinin telefon numarası<input type="tel" id="smsPhone9" value="${esc(smsDraft9.phone)}" placeholder="+90 5xx xxx xx xx" inputmode="tel" required><small class="minor">SMS gönderen kişinin numarası.</small></label>
 <label>En fazla SMS gönderim isteği<select id="smsLimit9"><option value="5">5</option><option value="10">10</option><option value="15">15</option><option value="30">30 (GSM veri, test)</option><option value="60">60 (GSM veri, test)</option></select><small class="minor">Uzun yanıt birden fazla SMS parçası olabilir.</small></label>
 <label>Sohbet hafızası<select id="smsMemory13"><option value="disk">Kalıcı — bu bilgisayarda sakla</option><option value="ram">Geçici — yalnızca uygulama açıkken</option></select><small class="minor">Kalıcı hafıza bu cihazda şifresiz saklanır.</small></label>
 <label class="line smsConsent9"><input id="smsConsent9" type="checkbox" required> <span id="smsConsentText10">Numara sahibinin izni var; SMS ücretini kabul ediyorum.</span></label>
 <div class="wrap"><button type="submit" id="smsStart9" class="btn primary">${ic('play')} SMS servisini başlat</button><button type="button" id="smsStop9" class="btn warn" disabled>${ic('square')} Durdur</button></div><p id="smsError9" role="status" class="minor"></p></form>
 <p class="minor top">SMS komut örneği: <code>MAVERA Pisagor nedir?</code></p></article></div>
 <div class="vcol"><article class="card smsStatusCard9"><div class="apart"><h3>Servis durumu</h3><span id="smsBadge9" class="pill off"><i class="dot off"></i> Kapalı</span></div><p id="smsDetail9" class="top minor" role="status">Bağlantı kontrol ediliyor…</p><div class="smsCounts9 gap"><div><b id="smsReceived9">0</b><small>Alınan komut</small></div><div><b id="smsSent9">0</b><small>Kuyruğa kabul</small></div><div><b id="smsAttempts9">0 / 15</b><small>SMS isteği</small></div></div><p class="minor top" id="smsActive9"></p></article>
 <article class="card memoryPanel13"><div class="apart"><h3>Numaraya özel hafıza</h3><span class="pill soft" id="smsMemoryMode13">Hazır</span></div><div class="memoryCounts13"><div><b id="smsMemorySessions13">0</b><span>Numara oturumu</span></div><div><b id="smsMemoryTurns13">0</b><span>Kayıtlı tur</span></div></div><p class="minor" id="smsMemoryError13" role="status"></p><button id="smsClear13" class="btn warn" type="button">${ic('trash-2',16)} Tüm SMS hafızasını temizle</button></article>
 <article class="card smsLogCard9"><div class="apart"><h3>Canlı işlem geçmişi</h3></div><div id="smsLog9" class="smsLog9 top" role="log"><div class="empty"><p class="minor">Henüz işlem yok.</p></div></div><p class="minor top">Gateway kabulü teslimat onayı değildir.</p></article>
</div></div>`;
 el('smsLimit9').value=String(smsDraft9.limit);el('smsMemory13').value=smsDraft9.memoryMode;
 el('smsMode9').value=smsDraft9.mode;
 const refreshMode=()=>{const jury=el('smsMode9').value==='jury';el('smsPhoneRow10').style.display=jury?'none':'';el('smsPhone9').required=!jury;for(const o of el('smsLimit9').options){o.disabled=jury&&Number(o.value)>15}if(jury&&Number(el('smsLimit9').value)>15){el('smsLimit9').value='15';smsDraft9.limit=15}el('smsConsentText10').textContent=jury?'Tüm geçerli numaralara SMS gönderimini ve olası ücreti onaylıyorum.':'Numara sahibinin izni var; SMS ücretini kabul ediyorum.'};
 refreshMode();
 el('smsMode9').addEventListener('change',()=>{smsDraft9.mode=el('smsMode9').value;el('smsConsent9').checked=false;refreshMode()});
 const ids={gateway:'smsGateway9',user:'smsUser9',phone:'smsPhone9',limit:'smsLimit9',memoryMode:'smsMemory13'};
 for(const [k,id] of Object.entries(ids))el(id).addEventListener('input',e=>{smsDraft9[k]=k==='limit'?Number(e.target.value):e.target.value});
 el('smsForm9').onsubmit=async e=>{e.preventDefault();if(smsUiBusy)return;smsUiBusy=true;el('smsError9').textContent='';el('smsStart9').disabled=true;
 try{
  if(!el('smsConsent9').checked)throw Error('Test iznini onayla.');
  const result=await post('sms/start',{...smsDraft9,password:el('smsPass9').value});
  if(!result.ok)throw Error(result.error||'Başlatılamadı.');
  if(view==='sms'&&el('smsPass9'))el('smsPass9').value='';
 }catch(err){if(view==='sms'&&el('smsError9'))el('smsError9').textContent=err.message==='404'?'SMS servisi yalnızca Mavera.exe sürümünde çalışır.':err.message}
 finally{smsUiBusy=false;await refreshSMS9()}
 };
 el('smsClear13').onclick=async()=>{if(!window.confirm('Bu bilgisayardaki tüm numaralara ait kayıtlı SMS sohbetleri silinsin mi?'))return;try{const r=await post('sms/clear-memory',{});if(!r.ok)throw Error(r.error||'Silinemedi.');toast('SMS hafızası temizlendi.')}catch(e){toast(e.message)}await refreshSMS9()};
 el('smsStop9').onclick=async()=>{el('smsStop9').disabled=true;try{await post('sms/stop',{})}catch{toast('SMS durdurma isteği alınamadı.')}await refreshSMS9()};
 refreshSMS9();smsViewTimer=setInterval(refreshSMS9,1000)
}
async function refreshSMS9(){
 if(view!=='sms'||!el('smsBadge9'))return;
 let v;try{v=await get('sms/status')}catch{if(view!=='sms')return;el('smsDetail9').textContent='SMS modülü bu sunucuda yok. Mavera.exe ile aç.';el('smsStart9').disabled=true;return}
 if(view!=='sms'||!el('smsBadge9'))return;
 const names={idle:'Kapalı',connecting:'Bağlanıyor',listening:'Dinliyor',thinking:'Model düşünüyor',sending:'Gönderiliyor',retry:'Bağlantı bekliyor',error:'Hata',stopping:'Durduruluyor',limit:'Sınır doldu'};
 const good=['listening','thinking','sending'].includes(v.phase);
 el('smsBadge9').className='pill '+(good?'':'off');
 el('smsBadge9').innerHTML='<i class="dot '+(good?'':'off')+'"></i>'+esc(names[v.phase]||'Kapalı');
 el('smsDetail9').textContent=v.detail;
 el('smsReceived9').textContent=v.received;el('smsSent9').textContent=v.sent;el('smsAttempts9').textContent=v.attempts+' / '+(v.limit||smsDraft9.limit);
 el('smsActive9').textContent=v.running?(v.gateway+' • '+(v.mode==='jury'?'Jüri modu — tüm numaralar':'Test modu — '+v.phone)):'';
 el('smsMemorySessions13').textContent=v.memorySessions||0;el('smsMemoryTurns13').textContent=v.memoryTurns||0;
 el('smsMemoryMode13').textContent=v.memoryMode==='disk'?'Kalıcı':v.memoryMode==='ram'?'Geçici':'Hazır';
 el('smsMemoryError13').textContent=v.memoryError||'';
 el('smsClear13').disabled=v.running;
 el('smsStart9').disabled=v.running||smsUiBusy;el('smsStop9').disabled=!v.running||v.phase==='stopping';
 for(const id of ['smsGateway9','smsUser9','smsPass9','smsMode9','smsPhone9','smsLimit9','smsMemory13','smsConsent9'])el(id).disabled=v.running;
 const sig=JSON.stringify(v.logs);
 if(smsLast9!==sig||!el('smsLog9').dataset.loaded){
  smsLast9=sig;el('smsLog9').dataset.loaded='1';
  const tags={system:'Sistem',in:'Gelen SMS',model:'AI modeli',out:'Kuyruğa alındı',error:'Hata'};
  el('smsLog9').innerHTML=v.logs.length?v.logs.map(x=>'<div class="smsEvent9 '+esc(x.kind)+'"><div class="apart"><b>'+esc(tags[x.kind]||x.kind)+'</b><small>'+esc(x.at)+'</small></div><p data-no-translate>'+esc(x.text)+'</p></div>').join(''):'<div class="empty"><p class="minor">Henüz işlem yok.</p></div>';
  el('smsLog9').scrollTop=el('smsLog9').scrollHeight
 }
}
[
 ['MAVERA SMS','MAVERA SMS','MAVERA SMS'],['Öğrenci internetsiz • merkez Gemini internet bağlantılı','Access your AI tutor via SMS without internet','الوصول إلى المعلّم الذكي عبر الرسائل دون إنترنت'],['Bağlantı ayarları','Connection settings','إعدادات الاتصال'],['Yerel SMSGate ağı','Local network','شبكة محلية'],['Gateway adresi','Gateway address','عنوان البوابة'],['Kullanıcı adı','Username','اسم المستخدم'],['Gateway şifresi','Gateway password','كلمة مرور البوابة'],['Test yapacak öğrencinin telefon numarası','Test student phone number','رقم هاتف الطالب للاختبار'],['Erişim modu','Access mode','وضع الوصول'],['Test modu — tek numara','Test mode — one number','وضع الاختبار — رقم واحد'],['Jüri modu — tüm numaralar','Jury mode — all numbers','وضع اللجنة — جميع الأرقام'],['En fazla SMS gönderim isteği','Maximum SMS requests','أقصى عدد لطلبات الرسائل'],['SMS servisini başlat','Start SMS service','ابدأ خدمة الرسائل'],['Durdur','Stop','إيقاف'],['Servis durumu','Service status','حالة الخدمة'],['Kapalı','Stopped','متوقفة'],['Alınan komut','Commands received','الأوامر المستلمة'],['Kuyruğa kabul','Accepted by gateway','قُبلت للارسال'],['SMS isteği','SMS requests','طلبات الرسائل'],['Canlı işlem geçmişi','Live activity log','سجل النشاط المباشر'],['Henüz işlem yok.','No activity yet.','لا نشاط بعد.']
].forEach(x=>langPair(...x));
[
 ['SMS gönderen kişinin numarası.','Phone number of the sender.','رقم هاتف المرسل.'],
 ['Uzun yanıt birden fazla SMS parçası olabilir.','Long replies may use multiple SMS segments.','قد يتكون الرد الطويل من عدة رسائل.'],
 ['Kalıcı hafıza bu cihazda şifresiz saklanır.','Persistent memory is stored unencrypted on this device.','تُحفظ الذاكرة الدائمة دون تشفير على هذا الجهاز.'],
 ['Numara sahibinin izni var; SMS ücretini kabul ediyorum.','The number owner has consented; I accept SMS charges.','وافق صاحب الرقم، وأقبل تكاليف الرسائل.'],
 ['Tüm geçerli numaralara SMS gönderimini ve olası ücreti onaylıyorum.','I authorize sending to all valid numbers and accept possible charges.','أوافق على الإرسال إلى كل الأرقام الصالحة والتكاليف المحتملة.']
].forEach(x=>langPair(...x));
