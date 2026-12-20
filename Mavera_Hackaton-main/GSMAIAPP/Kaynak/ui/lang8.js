'use strict';
const UI8=[
['Ana sayfa','Home','الرئيسية'],['Konu anlatımları','Lessons','الدروس'],['Testler','Tests','الاختبارات'],['Hata defteri','Mistake notebook','دفتر الأخطاء'],['İlerlemem','My progress','تقدّمي'],['Ayarlar','Settings','الإعدادات'],['Oyunlar','Games','الألعاب'],['Yapay öğretmenim','AI tutor','معلّمي الذكي'],['Sana özel','For you','خاص بك'],['Kendi sorunu çöz','Solve your own question','حل سؤالك'],
['Dil','Language','اللغة'],['Cihazda çalışır','Runs on device','يعمل على الجهاز'],['Model hazır','Model ready','النموذج جاهز'],['Model aranıyor','Checking model','جارٍ فحص النموذج'],['Model eksik','Model missing','النموذج غير موجود'],['Ollama kapalı','Ollama offline','Ollama غير متصل'],['Kural modu','Rule mode','وضع القواعد'],['Öğrenci','Student','طالب'],['8. sınıf','Grade 8','الصف الثامن'],['Bugün ne öğrenelim?','What shall we learn today?','ماذا نتعلّم اليوم؟'],['Kendi hızında öğren','Learn at your own pace','تعلّم بالسرعة التي تناسبك'],['Bugün bir konu keşfet','Discover a topic today','اكتشف موضوعاً اليوم'],['Matematik, fen, Türkçe, İngilizce ve inkılap tarihi derslerini örneklerle keşfet.','Explore mathematics, science, Turkish, English and history through examples.','اكتشف الرياضيات والعلوم والتركية والإنجليزية والتاريخ بالأمثلة.'],['Konuları keşfet','Explore lessons','استكشف الدروس'],['Testleri gör','Browse tests','عرض الاختبارات'],['Yapay öğretmenimle konuş','Talk to my AI tutor','تحدّث إلى معلّمي الذكي'],['Sorunu yaz, yerel öğretmeninden açıklama iste.','Write a question and ask your local tutor to explain.','اكتب سؤالك واطلب شرحاً من معلّمك المحلي.'],['Oyunlarla öğren','Learn with games','تعلّم بالألعاب'],['Dört eğitici oyun. Bilgini pekiştir, puan kazan.','Four learning games. Practise and earn points.','أربع ألعاب تعليمية. تدرّب واكسب النقاط.'],['Test yanıtı','Test answers','إجابات الاختبار'],['Doğru oranı','Accuracy','نسبة الصواب'],['Tekrar bekleyen','Needs revision','يحتاج إلى مراجعة'],['Sana özel öğrenme','Personalised learning','تعلّم مخصص'],['Çalışma planı','Study plan','خطة الدراسة'],['Derslerin','Your subjects','موادك'],['Tüm konular','All topics','جميع المواضيع'],['İlk testini veya oyununu tamamla','Complete your first test or game','أكمل اختبارك أو لعبتك الأولى'],['Şimdilik açık bir tekrar önerin yok','No revision recommendations yet','لا توجد توصيات مراجعة حالياً'],['Yanlış yanıtlarını inceleyip sana özel çalışma sırası oluşturacağız. Benzer soruyu doğru çözdüğünde öneri güncellenir.','We analyse incorrect answers and recommend what to revise. Correct answers to similar questions update your plan.','نحلل إجاباتك الخاطئة ونقترح ما تراجعه. تُحدّث الإجابات الصحيحة على الأسئلة المشابهة خطتك.'],['Testlere git','Go to tests','انتقل للاختبارات'],['Tümü','All','الكل'],['5 soru','5 questions','5 أسئلة'],['Henüz tamamlanmadı','Not completed','لم يكتمل بعد'],['Dersi açtın','Lesson opened','فتحت الدرس'],['2 sayfa · örnekli anlatım','2 pages · worked examples','صفحتان · أمثلة محلولة'],['Teste başla','Start test','ابدأ الاختبار'],['Dersi aç','Open lesson','افتح الدرس'],['Test','Test','اختبار'],['Yanlış cevaplarından sana özel çalışma önerileri oluşur.','Your incorrect answers guide your personal study plan.','تحدد إجاباتك الخاطئة خطة دراستك الشخصية.'],['Karma test','Mixed test','اختبار مختلط'],['Karma teste başla','Start mixed test','ابدأ الاختبار المختلط'],['Soru yaz','Write a question','اكتب سؤالاً'],['Veri tabanında olmayan bir matematik sorusuna yeni çözüm ve video üret.','Generate a new explanation and video for a math question not in the question bank.','أنشئ شرحاً وفيديو جديدين لمسألة رياضيات غير موجودة في بنك الأسئلة.'],['Konu testleri','Topic tests','اختبارات المواضيع'],['Yanıtladığın sorular bu cihazda saklanır.','Your answers are stored on this device.','تُحفظ إجاباتك على هذا الجهاز.'],['Benzer soru','Similar question','سؤال مشابه'],['Pekiştirme','Practice','تدريب'],['Anlatımdan sonra benzer bir soruyla dene.','Try a similar question after the lesson.','جرّب سؤالاً مشابهاً بعد الدرس.'],['Nasıl düşündün?','How did you think about it?','كيف فكّرت؟'],['İsteğe bağlı','Optional','اختياري'],['Hangi işlemi yaptığını yazabilirsin.','You can write the calculation you tried.','يمكنك كتابة العملية التي جرّبتها.'],['Kişisel bilgi yazma.','Do not enter personal information.','لا تكتب معلومات شخصية.'],['Yanıtı kontrol et','Check answer','تحقق من الإجابة'],['Bir ipucu','A hint','تلميح'],['İpucunu aç','Show hint','اعرض التلميح'],['Tekrar çalışması','Revision practice','تمرين المراجعة'],['Test durumu','Test status','حالة الاختبار'],['Testlere dön','Back to tests','العودة للاختبارات'],['Teste dön','Back to test','العودة للاختبار'],['Benzer sorunun sonucu ayrı kaydedilir. İlk test puanın değişmez.','Practice is recorded separately; your original test score stays the same.','يُسجّل التدريب بشكل منفصل؛ لا تتغير نتيجة اختبارك الأصلي.'],['Yanlış','Incorrect','خطأ'],['Doğru','Correct','صحيح'],['Doğru cevap','Correct answer','الإجابة الصحيحة'],['Sonraki soru','Next question','السؤال التالي'],['Testi bitir','Finish test','إنهاء الاختبار'],['Çözüm videosu','Solution video','فيديو الحل'],['Soru çözümü','Question solution','حل السؤال'],['Çözümü gör','View solution','عرض الحل'],['Çözümü incele','Review solution','راجع الحل'],['Videoyu oluştur','Create video','أنشئ الفيديو'],['Videolu çözüm','Video explanation','شرح بالفيديو'],['Sana özel anlatımı aç','Open personalised lesson','افتح الدرس المخصص'],['Konu anlatımı','Lesson','شرح الدرس'],['Sana özel konu anlatımı','Your personalised lesson','شرح مخصص لك'],['Konulara dön','Back to lessons','العودة للدروس'],['Önerilere dön','Back to recommendations','العودة للتوصيات'],['Örnek','Example','مثال'],['Aklında kalsın','Remember','تذكّر'],['Çözümlü örnek','Worked example','مثال محلول'],['Yeni pekiştirme örneği','New practice example','مثال تدريبي جديد'],['Kısa özet','Summary','ملخص'],['Sonraki sayfa','Next page','الصفحة التالية'],['Önceki sayfa','Previous page','الصفحة السابقة'],['5 soruluk teste geç','Take the 5-question test','انتقل لاختبار من 5 أسئلة'],['Bu derste','In this lesson','في هذا الدرس'],['Bilgini dene','Test yourself','اختبر نفسك'],['Konu testini çöz','Take topic test','حل اختبار الموضوع'],['Öğretmenime sor','Ask my tutor','اسأل معلّمي'],['Standart anlatım','Standard lesson','الشرح العادي'],['İçerik kaynağı','Content source','مصدر المحتوى'],['8. sınıf düzeyine uygun, bu prototip için hazırlanmış yerel açıklamalar ve örnekler. MEB kitabından birebir alıntı içermez.','Original local grade-8 explanations and examples for this prototype, not copied from MEB textbooks.','شروحات وأمثلة محلية أصلية للصف الثامن، وليست اقتباساً حرفياً من كتب وزارة التعليم التركية.'],['Test ve oyun yanıtlarından oluşturulan kişisel çalışma planı','A study plan based on test and game answers','خطة دراسة مبنية على إجابات الاختبارات والألعاب'],['Çalışma planın','Your study plan','خطتك الدراسية'],['En çok zorlandığın konulardan başlayarak okuma, örnek çözüm ve pekiştirme yap.','Start with your most difficult topics: read, study examples and practise.','ابدأ بالمواضيع الأصعب عليك: اقرأ الأمثلة وتدرّب.'],['Önerilen konu','Recommended topics','مواضيع مقترحة'],['Açık soru','Unresolved questions','أسئلة للمراجعة'],['Olası eksik','Possible gaps','ثغرات محتملة'],['Öncelik sırasına göre','By priority','حسب الأولوية'],['Yanlış seçeneğe ve varsa model yorumuna göre','Based on incorrect choices and model feedback, when available','حسب الإجابات الخاطئة وتحليل النموذج إن توفر'],['Önerilen tekrar','Recommended revision','مراجعة مقترحة'],['Bu ders neden sana önerildi?','Why is this lesson recommended?','لماذا يُقترح هذا الدرس؟'],['Yapay öğretmeninin özgün konu anlatımı','Original lesson from your AI tutor','شرح أصلي من معلّمك الذكي'],['Yanlış cevaplarından sana özel metin hazırlanıyor.','Preparing your lesson from your incorrect answers.','جارٍ إعداد شرح خاص بك من إجاباتك الخاطئة.'],['Yeniden dene','Try again','حاول مجدداً'],['Olası kavram yanılgısı','Possible misconception','فهم خاطئ محتمل'],['Yanlış yaklaşım','Incorrect approach','طريقة خاطئة'],['Eksik kalan işlem','Missing step','الخطوة الناقصة'],['Doğru işlem','Correct calculation','العملية الصحيحة'],['Nasıl düşünmüş olabilirsin?','What might you have been thinking?','كيف ربما فكّرت؟'],['Bu yöntem neden işe yaramıyor?','Why does this method not work?','لماذا لا تنجح هذه الطريقة؟'],['Doğru yöntemi öğren','Learn the correct method','تعلّم الطريقة الصحيحة'],['Günlük hayattan farklı bir örnek','A new everyday example','مثال جديد من الحياة اليومية'],['Kendini kontrol et','Check your understanding','تحقق من فهمك'],['Yeni pekiştirme örneği • doğrulanmış çözüm','New practice example • verified solution','مثال تدريبي جديد • حل متحقق منه'],['Model sana özel anlatımı yazıyor…','The model is writing your personal explanation…','يكتب النموذج شرحك المخصص…'],['Model, hatana özel metin üretiyor.','The model is explaining your specific mistake.','يشرح النموذج خطأك المحدد.'],['Model ile yeniden dene','Retry with the model','حاول مجدداً مع النموذج'],['Yeni anlatım oluştur','Generate a new explanation','أنشئ شرحاً جديداً'],['Kural tabanlı hata analizi • model kapalı; özgün metin üretilmedi','Rule-based mistake analysis • Model off; no model-generated text','تحليل الأخطاء بالقواعد • النموذج متوقف؛ لم يُنشأ نص بالنموذج'],['Yerel hata analizi • model metni alınamadı veya doğrulamadan geçmedi','Local mistake analysis • Model text unavailable or not validated','تحليل أخطاء محلي • نص النموذج غير متاح أو لم يجتز التحقق'],
['Sohbet bu oturumda kalır. Kişisel bilgi paylaşma.','Chat stays in this session. Do not share personal information.','تبقى المحادثة في هذه الجلسة. لا تشارك معلومات شخصية.'],['Yeni sohbet','New chat','محادثة جديدة'],['Sohbet','Chat','محادثة'],['Öğretmenime mesaj','Message my tutor','رسالة إلى معلّمي'],['Sorunu yaz…  Enter ile gönder','Write your question… Press Enter to send','اكتب سؤالك… اضغط Enter للإرسال'],['Yanıtı kontrol et. Model hata yapabilir.','Check answers. The model can make mistakes.','تحقق من الإجابة. قد يخطئ النموذج.'],['Gönder','Send','إرسال'],['Durdur','Stop','إيقاف'],['Şu anki soru','Current question','السؤال الحالي'],['Sorabileceğin sorular','Questions to ask','أسئلة يمكنك طرحها'],['Buradan başla','Start here','ابدأ هنا'],['Hata defterinden sor','Ask from your mistakes','اسأل من دفتر الأخطاء'],['Soru çözümüne dön','Back to the solution','العودة للحل'],['Derse dön','Back to lesson','العودة للدرس'],['Teste geri dön','Back to test','العودة للاختبار'],['Mesajlar bu bilgisayardaki Ollama’ya gider. En son konuşma turları takip sorularında kullanılır. Yeni sohbet mesajları temizler.','Messages go to Ollama on this computer. Recent messages provide context; New chat clears them.','تُرسل الرسائل إلى Ollama على هذا الجهاز. توفر الرسائل الأخيرة السياق؛ والمحادثة الجديدة تمسحها.'],['Sen','You','أنت'],['Bugün neyi merak ediyorsun?','What are you curious about today?','ما الذي يثير فضولك اليوم؟'],['Bu soruda nerede takıldın?','Where did you get stuck?','أين واجهت صعوبة؟'],['Bir soru yaz. Gelen yanıtı okuyabilir veya dinleyebilirsin.','Write a question and read the response.','اكتب سؤالاً واقرأ الإجابة.'],['İlk adımı daha basit açıklar mısın?','Can you explain the first step more simply?','هل يمكنك تبسيط الخطوة الأولى؟'],['Nerede hata yapmış olabilirim?','Where might I have made a mistake?','أين ربما أخطأت؟'],['Günlük hayattan bir örnek verir misin?','Can you give an everyday example?','هل يمكنك إعطاء مثال من الحياة اليومية؟'],['Dik kenarları 8 ve 15 cm olan üçgende hipotenüsü nasıl bulurum?','How do I find the hypotenuse of a right triangle with legs 8 and 15 cm?','كيف أجد وتر مثلث قائم ضلعاه القائمان 8 و15 سم؟'],['DNA ile gen arasındaki fark nedir?','What is the difference between DNA and a gene?','ما الفرق بين الحمض النووي والجين؟'],['Ana düşünceyi nasıl bulurum?','How do I find the main idea?','كيف أجد الفكرة الرئيسة؟'],['Dinle','Listen','استمع'],['Yanıt durduruldu.','Response stopped.','تم إيقاف الرد.'],
['Bir soru yaz','Write a question','اكتب سؤالاً'],['Dik üçgen, basit denklem veya dört işlem.','Right triangles, simple equations or arithmetic.','المثلثات القائمة أو المعادلات البسيطة أو الحساب.'],['Soru metni','Question text','نص السؤال'],['Senin cevabın (isteğe bağlı)','Your answer (optional)','إجابتك (اختياري)'],['Nasıl düşündün? (isteğe bağlı)','Your reasoning (optional)','طريقة تفكيرك (اختياري)'],['Soruyu çöz','Solve question','حل السؤال'],['Örnek soru biçimleri','Example question formats','أشكال الأسئلة النموذجية'],['Desteklenen türler hesaplanarak doğrulanır. Diğer soruları Yapay öğretmenim bölümünde sorabilirsin.','Supported questions are verified by calculation. Ask the AI tutor for other questions.','يتم التحقق من المسائل المدعومة بالحساب. اسأل المعلّم الذكي عن الأسئلة الأخرى.'],['Dik kenarları 12 ve 35 cm olan bir dik üçgenin hipotenüsü kaç cm?','Find the hypotenuse of a right triangle with legs 12 and 35 cm.','أوجد وتر مثلث قائم ضلعاه القائمان 12 و35 سم.'],['Hipotenüsü 17 cm, bir dik kenarı 8 cm olan üçgenin diğer dik kenarı kaç cm?','The hypotenuse is 17 cm and one leg is 8 cm. Find the other leg.','الوتر 17 سم وأحد الضلعين القائمين 8 سم. أوجد الضلع الآخر.'],['3x + 8 = 26 denklemini çöz.','Solve 3x + 8 = 26.','حل المعادلة 3x + 8 = 26.'],['47 + 38 işleminin sonucu kaçtır?','Calculate 47 + 38.','احسب 47 + 38.'],
['Yerel öğretmen','Local tutor','المعلّم المحلي'],['Profil','Profile','الملف الشخصي'],['Takma ad','Nickname','الاسم المستعار'],['Kaydet','Save','حفظ'],['Öğrenci profilleri','Student profiles','ملفات الطلاب'],['Her öğrenci için ayrı test geçmişi ve öneriler. Takma ad kullan.','Separate test history and recommendations for each student. Use a nickname.','سجل اختبارات وتوصيات منفصل لكل طالب. استخدم اسماً مستعاراً.'],['Etkin','Active','نشط'],['Geç','Switch','تبديل'],['Yeni öğrenci','New student','طالب جديد'],['Profil oluştur','Create profile','إنشاء ملف'],['Verilerim','My data','بياناتي'],['İlerlemeyi sıfırla','Reset progress','إعادة ضبط التقدم'],['İçerik ve yöntem','Content and method','المحتوى والطريقة'],['Sohbet ve derslerde model kullan','Use the model for chat and lessons','استخدم النموذج للمحادثة والدروس'],['Sesli anlatımı aç','Enable Turkish audio','تفعيل الصوت التركي'],['Bağlantıyı denetle','Check connection','فحص الاتصال'],['qwen2.5:3b cihazda bulundu. Sohbet ve dersler Ollama üzerinden bu cihazda çalışır.','qwen2.5:3b is installed. Chat and lessons run on this device through Ollama.','qwen2.5:3b مثبت. تعمل المحادثة والدروس على هذا الجهاز عبر Ollama.'],['Ollama açık. PowerShell’de ollama pull qwen2.5:3b çalıştır.','Ollama is open. Run ollama pull qwen2.5:3b in PowerShell.','Ollama يعمل. نفّذ ollama pull qwen2.5:3b في PowerShell.'],['Ollama uygulamasını açıp yeniden kontrol et. Bu sırada yerel kurallarla çalışabilirsin.','Start Ollama and check again. Rule-based learning remains available.','شغّل Ollama وتحقق مجدداً. يبقى التعلم بالقواعد متاحاً.'],
['Cihazında üretildi','Generated on your device','تم الإنشاء على جهازك'],['Videoyu kaydet ↓','Save video ↓','حفظ الفيديو ↓'],['Üretim ayrıntıları','Generation details','تفاصيل الإنشاء'],['Yeniden üret','Generate again','إنشاء مجدداً'],['Metni oku','Read text','اقرأ النص'],['İptal','Cancel','إلغاء'],['Vazgeç','Cancel','إلغاء'],['GÖRSEL MODEL','VISUAL MODEL','نموذج بصري'],['EKSİK KALAN ADIM','MISSING STEP','الخطوة الناقصة'],['OLASI YANLIŞ YOL','POSSIBLE ERROR','خطأ محتمل'],['SORUDA VERİLEN','GIVEN INFORMATION','المعطيات'],['DOĞRU YAKLAŞIM','CORRECT APPROACH','الطريقة الصحيحة'],['DOĞRULANMIŞ SONUÇ','VERIFIED RESULT','نتيجة متحقق منها'],['Sonucu değil, yöntemi kontrol et.','Check the method, not just the answer.','تحقق من الطريقة لا النتيجة فقط.'],['Adımları sırayla kontrol et.','Check the steps in order.','تحقق من الخطوات بالترتيب.'],['Her adım bir sonrakini hazırlar.','Each step prepares the next one.','كل خطوة تمهّد للتي تليها.'],
['Dik açıyı bul','Find the right angle','حدّد الزاوية القائمة'],['Kareleri topla','Add the squares','اجمع المربعات'],['Farkı bul','Find the difference','أوجد الفرق'],['Uzunluğu bul','Find the length','أوجد الطول'],['Görsel model','Visual model','نموذج بصري'],['Karşılaştırma','Comparison','مقارنة'],['İşlem kartı','Calculation card','بطاقة حساب'],['Adımlar','Steps','خطوات'],['Sonuç','Result','النتيجة'],
['Olası yanlış düşünce','Possible mistaken reasoning','تفكير خاطئ محتمل'],['Yanlışları incele','Review mistakes','راجع الأخطاء'],['Devam et','Continue','تابع'],['Teste devam et','Resume test','استأنف الاختبار'],['Kaldığın yerden devam et','Pick up where you left off','تابع من حيث توقفت'],['Yarım kalan testin seni bekliyor.','Your unfinished test is waiting.','اختبارك غير المكتمل بانتظارك.'],['Sana özel çalışma önerisi','Personal study recommendation','توصية دراسة خاصة بك']
];
UI8.forEach(x=>langPair(...x));
function currentLang(){return LANGS[state.lang]?state.lang:'tr'}
function tr8(s,lang=currentLang()){
 if(lang==='tr'||typeof s!=='string')return s;
 const z=s.trim();if(!z)return s;const m=langMaps[lang];
 if(m.has(z))return s.replace(z,m.get(z));
 const ar=lang==='ar';let result=z;
 const patterns=[
 [/^(\d+)\. sınıf • (\d+) ders • (\d+) konu$/u,ar?'الصف $1 • $2 مواد • $3 موضوعاً':'Grade $1 • $2 subjects • $3 topics'],[/^(\d+)\. sınıf$/u,ar?'الصف $1':'Grade $1'],
 [/^(\d+) konu • Örnekli, iki sayfalık yazılı anlatımlar$/u,ar?'$1 موضوعاً • دروس من صفحتين مع أمثلة':'$1 topics • two-page lessons with examples'],
 [/^(\d+) konu$/u,ar?'$1 موضوعاً':'$1 topics'],[/^(\d+) yanıt$/u,ar?'$1 إجابات':'$1 answers'],
 [/^Soru (\d+) \/ (\d+)$/u,ar?'السؤال $1 / $2':'Question $1 / $2'],[/^Sayfa (\d+) \/ (\d+)$/u,ar?'الصفحة $1 / $2':'Page $1 / $2'],[/^Merhaba, (.+)!$/u,ar?'مرحباً، $1!':'Hello, $1!'],
 [/^(\d+) tekrar bekleyen soru$/u,ar?'$1 أسئلة للمراجعة':'$1 questions to revise'],[/^%([0-9]+) doğru$/u,'$1%'],
 [/^Son sonuç (.+)$/u,ar?'آخر نتيجة $1':'Last result $1'],
 [/^Her konudan bir soru • (\d+) soru$/u,ar?'سؤال لكل موضوع • $1 أسئلة':'One question per topic • $1 questions'],
 [/^(\d+) yanıt kaydedildi\. Kaldığın yerden devam edebilirsin\.$/u,ar?'تم حفظ $1 إجابات. يمكنك المتابعة.':'$1 answers saved. Continue anytime.'],
 [/^(.+) için öneriler$/u,ar?'توصيات لـ $1':'Recommendations for $1'],
 
 [/^ADIM (.+)$/u,ar?'الخطوة $1':'STEP $1'],
 [/^Model yazıyor • (\d+) karakter$/u,ar?'النموذج يكتب • $1 حرفاً':'Model writing • $1 characters']
 ];
 for(const [p,v] of patterns)if(p.test(z))return s.replace(z,z.replace(p,v));
 // Match composite UI labels only by known complete segments; never mutate the question bank.
 if(z.includes(' · ')||z.includes(' • ')||z.includes(' / ')){
  const p=z.split(/( · | • | \/ )/);return s.replace(z,p.map(x=>/^( · | • | \/ )$/.test(x)?x:tr8(x,lang)).join(''))
 }
 const numbered=z.match(/^(\d+\. )(.*)$/);if(numbered&&m.has(numbered[2]))return s.replace(z,numbered[1]+m.get(numbered[2]));
 for(const [p,en,a] of [['Senin yanıtın • ','Your answer • ','إجابتك • '],['Ders notu • ','Lesson note • ','ملاحظة الدرس • '],['Doğru: ','Correct: ','الصحيح: '],['Yanıtın: ','Your answer: ','إجابتك: ']])if(z.startsWith(p))return s.replace(z,(ar?a:en)+(m.get(z.slice(p.length))||z.slice(p.length)));
 return s;
}
function questionDisplay8(t,q,lang=currentLang()){
 if(lang==='tr'||t>=14)return {...q,why:q.steps[2].s};
 const j=bank[t]?.items.indexOf(q);if(j>=0)return qLocale8[t][j][lang];
 return {q:tr8(q.q,lang),opts:q.opts?.map(x=>tr8(x,lang)),why:topicRule8(Math.max(0,t),lang)}
}
let observer8=null,scanPending8=false;
const processed8=new WeakMap();
function scan8(){
 scanPending8=false;const lg=currentLang();
 document.documentElement.lang=lg;document.body.classList.toggle('rtl8',lg==='ar');
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 for(let n=walker.nextNode();n;n=walker.nextNode()){
  if(n.parentElement?.closest('script,style,textarea,input,.utter,#stream,.json7,[data-no-translate],.newLesson7 section p'))continue;
  const old=processed8.get(n),src=old?.last===n.data?old.src:n.data;
  const next=tr8(src,lg);processed8.set(n,{src,last:next});if(n.data!==next)n.data=next;
 }
 if(lg!=='tr')document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(e=>{if(e.closest('[data-no-translate]'))return;for(const attr of ['placeholder','title','aria-label'])if(e.hasAttribute(attr)){const k=e.getAttribute(attr),v=tr8(k,lg);if(v!==k)e.setAttribute(attr,v)}});
}
function queueScan8(){if(!scanPending8){scanPending8=true;requestAnimationFrame(scan8)}}
function startLocalization8(){if(!observer8){observer8=new MutationObserver(queueScan8);observer8.observe(document.body,{childList:true,subtree:true,characterData:true})}queueScan8()}
function changeLanguage8(lang){if(!LANGS[lang]||lang===state.lang)return;clearChat();studyCache.clear();state.lang=lang;save();home();scan8()}
function languagePicker8(){return '<label class="langPick8"><span> '+tr8('Dil')+'</span><select id="langSelect" data-no-translate aria-label="Language">'+Object.entries(LANGS).map(([k,v])=>'<option value="'+k+'" '+(currentLang()===k?'selected':'')+'>'+v.name+'</option>').join('')+'</select></label>'}
function localeVoiceNote8(){return currentLang()==='en'?'Turkish audio • English explanatory captions':currentLang()==='ar'?'صوت تركي • شرح مكتوب بالعربية':'Türkçe ses ve altyazı'}
function localScene8(t,q,steps,i){
 const lg=currentLang();if(lg==='tr'||t>=14)return {};
 const loc=questionDisplay8(t,q,lg),ar=lg==='ar',step=steps[i];let caption;
 if(i===0)caption=ar?'حدّد المعطيات وطريقة الحل: '+topicMeta8[t][1]: 'Identify the given information and method: '+topicMeta8[t][0];
 else if(i===1)caption=loc.why||topicRule8(t,lg);
 else caption=(ar?'النتيجة المتحقق منها: ':'Verified result: ')+(loc.opts?.[0]||step.f);
 const title=ar?['المعطيات','الحل خطوة بخطوة','النتيجة'][i]:['Given information','Step-by-step solution','Result'][i];
 const formula=t>=6&&t<=12?(i===0?topicMeta8[t][ar?1:0]:i===1?caption:loc.opts?.[0]||tr8(step.f)):tr8(step.f);
 return {caption,title,head:title,f:formula};
}
[
['Matematik Yılanı','Math Snake','ثعبان الرياضيات'],['Kavram Eşleştirme','Concept Matching','مطابقة المفاهيم'],['Kelime Hafızası','Word Memory','ذاكرة الكلمات'],['Bilgi Labirenti','Knowledge Maze','متاهة المعرفة'],['Bilgini pekiştir • İnternetsiz','Practise • Offline','تدرّب • دون إنترنت'],['Öğrenme alanı','Practice zone','منطقة التدريب'],['Bir oyun seç, kendini geliştir','Choose a game and practise','اختر لعبة وتدرّب'],['Doğru cevaplarla puan kazan. Yanlış cevaplardan sana özel tekrar önerileri oluşur.','Earn points with correct answers. Mistakes guide personal revision.','اكسب النقاط بالإجابات الصحيحة. تحدد الأخطاء مراجعتك الخاصة.'],['Toplam puan','Total points','مجموع النقاط'],['Tamamlanan tur','Completed rounds','جولات مكتملة'],['Doğru sayıya ulaş, yılanını büyüt. Dört işlem pratiği yap.','Reach the correct number and grow your snake. Practise arithmetic.','صل إلى العدد الصحيح وكبّر ثعبانك. تدرّب على الحساب.'],['Kavramları doğru açıklamalarla birleştir.','Match concepts with their definitions.','طابق المفاهيم مع تعريفاتها.'],['Eş kartları bul, kelimelerin anlamlarını hatırla.','Find matching cards and recall word meanings.','اعثر على البطاقات المتطابقة وتذكّر معاني الكلمات.'],['Soruları çözerek kapıları aç ve çıkışa ulaş.','Solve questions to open doors and reach the exit.','أجب عن الأسئلة لفتح الأبواب والوصول إلى المخرج.'],['Alıştırma seç','Choose activity','اختر تمريناً'],['Oyna','Play','العب'],['Oyunlara dön','Back to games','العودة للألعاب'],['Önerilerim','My recommendations','توصياتي'],['Toplama','Addition','الجمع'],['Çıkarma','Subtraction','الطرح'],['Çarpma ve bölme','Multiplication and division','الضرب والقسمة'],['Karışık dört işlem','Mixed arithmetic','حساب متنوع'],['DNA ve genetik kod','DNA and genetic code','الحمض النووي والشفرة الوراثية'],['Basınç','Pressure','الضغط'],['Fiilimsiler','Turkish verbals','المشتقات الفعلية'],['Millî Mücadele','National Struggle','النضال الوطني'],['Davet ve yanıtlar','Invitations and responses','الدعوات والردود'],['Arkadaşlık kelimeleri','Friendship vocabulary','مفردات الصداقة'],['Karışık dersler','Mixed subjects','مواد متنوعة'],['Puanlar test notlarından ayrıdır.','Game points are separate from test scores.','نقاط الألعاب منفصلة عن درجات الاختبارات.'],['Soru çözüm videosu','Solution video','فيديو الحل'],['Konu dağılımı','Topic breakdown','توزيع المواضيع'],['Önerilen tekrarlar','Recommended revision','مراجعات مقترحة'],['Test geçmişi','Test history','سجل الاختبارات'],['Yanıt yok','No answers','لا إجابات'],['Henüz tamamlanan test yok.','No completed tests yet.','لا اختبارات مكتملة بعد.'],['Pekiştirilenler','Revised','تمت المراجعة'],['Tekrar bekleyen soru yok','No questions to revise','لا توجد أسئلة للمراجعة'],['Yanlış yanıtların ve sana özel çözümler burada görünür.','Incorrect answers and personalised solutions appear here.','تظهر هنا إجاباتك الخاطئة وحلولك المخصصة.'],['Testleri aç','Open tests','افتح الاختبارات'],['Çalışma tercihlerin ve model bağlantısı','Learning preferences and model connection','تفضيلات التعلّم واتصال النموذج'],['8. sınıf • MAVERA','Grade 8 • MAVERA','الصف الثامن • MAVERA'],['Veri tabanı dışında yeni soru • Doğrulanmış çözüm ve dinamik video','New question • verified solution and dynamic video','سؤال جديد • حل متحقق منه وفيديو متحرك'],['Dik kenarları doğrudan toplama','Adding the legs directly','جمع الضلعين مباشرة'],['Karekök adımını unutma','Forgetting the square root','نسيان الجذر التربيعي'],['Kenarları doğrudan çıkarma','Subtracting sides directly','طرح الضلعين مباشرة'],['Hipotenüs ile dik kenarı toplama','Adding the hypotenuse and leg','جمع الوتر والضلع القائم'],['Katsayıya bölmeyi unutma','Forgetting to divide by the coefficient','نسيان القسمة على المعامل'],['Kavramı yeniden değerlendirme','Reconsider the concept','راجع المفهوم'],['Dik kenarları doğrudan toplamayız. Önce iki kenarın karelerini toplar, çıkan değerin pozitif karekökünü alırız.','Do not add the legs directly. Add their squares, then take the positive square root.','لا تجمع الضلعين مباشرة. اجمع مربعيهما ثم خذ الجذر التربيعي الموجب.'],['Karelerin toplamı veya farkı uzunluğun karesidir. Son olarak pozitif karekök alarak uzunluğu buluruz.','The sum or difference of squares is a squared length. Take its positive square root to get the length.','مجموع المربعات أو فرقها يمثل مربع الطول. خذ الجذر التربيعي الموجب للحصول على الطول.'],['Hipotenüsün karesinden bilinen dik kenarın karesini çıkarır, sonra karekök alırız.','Subtract the known leg’s square from the hypotenuse’s square, then take the square root.','اطرح مربع الضلع القائم المعلوم من مربع الوتر، ثم خذ الجذر التربيعي.'],['Hipotenüsü bulurken iki dik kenarın karelerini toplar ve karekök alırız.','To find the hypotenuse, add the squares of both legs and take the square root.','لإيجاد الوتر، اجمع مربعي الضلعين القائمين وخذ الجذر التربيعي.'],['Seçilen yanıt doğru sonuçtan farklı. Bu seçim tek başına öğrencinin hangi işlemi yaptığını kanıtlamaz; gerekçesini sor.','The selected answer differs from the correct result. It alone cannot prove the method used; ask for the reasoning.','تختلف الإجابة المختارة عن الصحيحة. لا تثبت وحدها الطريقة المستخدمة؛ اسأل عن السبب.'],['Sabit terimi iki taraftan çıkarınca bilinmeyenin katsayısı kalır. İki tarafı katsayıya böl.','After subtracting the constant on both sides, divide both sides by the coefficient of the unknown.','بعد طرح الثابت من الطرفين، اقسم الطرفين على معامل المجهول.'],['Yanıtın','Your answer','إجابتك'],['Soru','Question','السؤال'],['Olası hata','Possible mistake','خطأ محتمل'],['Deftere dön','Back to notebook','العودة للدفتر'],['Doğru!','Correct!','صحيح!'],['Doğru! Bu hatayı kapattın.','Correct! You fixed this mistake.','صحيح! عالجت هذا الخطأ.'],['Aşağıdaki paragraflar model tarafından yazıldı. Hesaplamaları üstteki doğrulanmış kuralla ve yeni örnekle birlikte değerlendir.','The model wrote the text below. Check calculations against the verified rule and new example above.','كتب النموذج النص أدناه. تحقق من الحساب وفق القاعدة المتحققة والمثال الجديد أعلاه.']
].forEach(x=>langPair(...x));
function misDisplay8(r){
 const m=recordMisconception(r);if(currentLang()==='tr')return m;
 const ar=currentLang()==='ar';let hyp=tr8(m.hyp);
 if(hyp===m.hyp)hyp=(m.wrongEq?m.wrongEq+' • ':'')+(ar?'قد تشير الإجابة إلى هذا الخطأ، لكنها لا تثبت وحدها طريقة التفكير.':'The selected answer may suggest this misconception, but does not prove the reasoning.');
 return {...m,label:tr8(m.label),hyp,correction:tr8(m.correction)}
}
function normalizeNumerals8(text){return text.replace(/[٠-٩۰-۹]/g,x=>String(x.charCodeAt(0)-(x.charCodeAt(0)<1776?1632:1776)))}
function solveFree(text){
 let s=normalizeNumerals8(text).trim(),r=solveFreeTR(s);if(r)return r;
 const lower=s.toLowerCase();
 if(/hypotenuse|pythagor|right triangle|الوتر|فيثاغورس|مثلث قائم/.test(lower)){
  const nums=s.match(/\d+/g)||[];if(nums.length!==2)return null;
  const units=[...new Set((s.match(/\b(?:mm|cm|km|m)\b|سم|مم|كم|متر/g)||[]).map(u=>({'سم':'cm','مم':'mm','كم':'km','متر':'m'}[u]||u)))];if(units.length>1)return null;const u=units[0]||'cm';
  if(/other leg|missing leg|other side|الضلع الآخر|الضلع المجهول/.test(lower)){
   const h=lower.match(/(?:hypotenuse|الوتر)[^\d]{0,18}(\d+)/);if(!h)return null;
   const c=+h[1],a=nums.map(Number).find(n=>n!==c);if(!a)return null;
   r=solveFreeTR('Hipotenüsü '+c+' '+u+', bir dik kenarı '+a+' '+u+' olan üçgenin diğer dik kenarı kaç '+u+'?');
  }else if(/legs|perpendicular sides|ضلعاه|الضلعين القائمين|ضلعين قائمين/.test(lower)){
   r=solveFreeTR('Dik kenarları '+nums[0]+' ve '+nums[1]+' '+u+' olan dik üçgenin hipotenüsü kaç '+u+'?')
  }
 }else{
  const normalized=lower.replace(/^(?:solve(?: the equation)?|calculate|find|حل المعادلة|حل|احسب)\s+/, '').replace(/[.؟?]+$/,'').trim();
  if(normalized!==lower)r=solveFreeTR(normalized)
 }
 if(r)r.q.q=text.trim();return r;
}
[
['Yerel çözüm','Local explanation','شرح محلي'],['Benzer soru çöz','Solve a similar question','حل سؤالاً مشابهاً'],['Benzer soruyla pekiştir','Practise with a similar question','تدرّب بسؤال مشابه'],['Oyunda tekrar dene','Retry in the game','أعد المحاولة في اللعبة'],['Son yanlışın','Your latest mistake','آخر خطأ لك'],['Öneriler nasıl belirleniyor?','How are recommendations determined?','كيف تُحدد التوصيات؟'],['Henüz pekiştirilen soru yok','No revised questions yet','لا أسئلة تمت مراجعتها بعد'],['Tüm yanıtların ve pekiştirme çalışmaların • Bu cihaz','All answers and revision work • This device','كل الإجابات والمراجعات • هذا الجهاز'],['Hata defterini aç','Open mistake notebook','افتح دفتر الأخطاء'],['Yanlış yanıtlardaki olası eksikler burada sıralanır.','Possible gaps from incorrect answers appear here.','تظهر هنا الثغرات المحتملة المستنتجة من الأخطاء.'],['Dik kenarları 12 ve 35 cm olan üçgenin hipotenüsü kaç cm?','Find the hypotenuse of a right triangle with legs 12 and 35 cm.','أوجد وتر مثلث قائم ضلعاه القائمان 12 و35 سم.'],['Örn. 47','E.g. 47','مثلاً 47'],['Kenarları topladım…','I added the sides…','جمعت الأضلاع…'],['Adım adım','Step by step','خطوة بخطوة'],['ADIM ADIM','STEP BY STEP','خطوة بخطوة'],['KARŞILAŞTIRMA','COMPARISON','مقارنة'],['İŞLEM KARTI','CALCULATION','حساب'],['SONUÇ','RESULT','النتيجة'],['Yerel sahne planı • model kapalı','Local scene plan • Model off','خطة مشاهد محلية • النموذج متوقف'],['Yerel sahne planı','Local scene plan','خطة مشاهد محلية'],['Oluşturulacak sahneler','Scenes to generate','المشاهد المراد إنشاؤها'],['Etkin sahne senaryosu','Active scene script','سيناريو المشاهد الفعلي'],['Sahne planı seçildi. Sesler ve görüntüler şimdi oluşturuluyor.','Scene plan selected. Generating audio and visuals now.','تم اختيار خطة المشاهد. يجري إنشاء الصوت والصور.'],['Yeni video hazırlanıyor','Preparing new video','جارٍ إعداد فيديو جديد'],['Model sahne senaryosu yazıyor','The model is writing the scene script','يكتب النموذج سيناريو المشاهد'],['Yerel model','Local model','النموذج المحلي'],['Yapay öğretmeninin özgün konu anlatımı','Original explanation from your AI tutor','شرح أصلي من معلّمك الذكي'],['Sohbet için Ayarlar’dan modeli aç.','Enable the model in Settings to chat.','فعّل النموذج في الإعدادات للمحادثة.']
].forEach(x=>langPair(...x));
function exampleDisplay8(q){
 const lg=currentLang(),ar=lg==='ar';if(lg==='tr')return q;
 const t=bank.findIndex(b=>b.items.includes(q));
 if(t>=14)return q;
 if(t>=0){const L=questionDisplay8(t,q),seq=q.steps.map((s,i)=>{const r=localScene8(t,q,q.steps,i);return {...s,title:r.title,s:r.caption,f:r.f}});return {...q,q:L.q,steps:seq}}
 if(q.v&&q.steps[0].f.includes('²')){
  const [a,b,c,d]=q.v,u=q.steps.at(-1).f.match(/\s(cm|mm|km|m|birim)$/)?.[1]||'cm';
  const unit=ar?({'cm':'سم','mm':'مم','km':'كم','m':'م','birim':'وحدة'}[u]||u):u;
  const question=d?(ar?'وتر مثلث قائم '+c+' '+unit+' وأحد ضلعيه '+a+' '+unit+'. أوجد الضلع الآخر.':'A right triangle has hypotenuse '+c+' '+unit+' and one leg '+a+' '+unit+'. Find the other leg.'):(ar?'ضلعا مثلث قائم '+a+' و'+b+' '+unit+'. أوجد الوتر.':'The legs of a right triangle are '+a+' and '+b+' '+unit+'. Find the hypotenuse.');
  const seq=q.steps.map((s,i)=>({...s,title:ar?['المعطيات','الحساب','الجذر التربيعي'][i]:['Given information','Calculation','Square root'][i],s:i===0?topicRule8(0,lg):i===1?(ar?'احسب مربع الطول المطلوب.':'Calculate the square of the missing length.'):(ar?'خذ الجذر التربيعي الموجب.':'Take the positive square root.')}));
  return {...q,q:question,steps:seq}
 }
 return q
}
function evidenceLine8(d,t){
 const lg=currentLang(),focus=d.focus.length?d.focus.map(f=>tr8(t.hints[f-1].name)).join(', '):tr8(t.name);
 if(lg==='en')return '<b>'+d.errors.length+' distinct questions</b> need revision. Start with '+esc(focus)+'. This is a possible learning need.';
 if(lg==='ar')return '<b>'+d.errors.length+' أسئلة مختلفة</b> تحتاج إلى مراجعة. ابدأ بموضوع '+esc(focus)+'. هذه حاجة تعليمية محتملة.';
 return '<b>'+d.errors.length+' farklı soruda</b> tekrar gerekiyor. Önce '+esc(d.focus.length?d.focus.map(f=>t.hints[f-1].name).join(', '):'temel kavram')+' üzerinde çalışacağız. Bu olası bir ihtiyaçtır.';
}

[
 ['Ollama modeli','Ollama model','نموذج Ollama'],
 ['Model seç','Select a model','اختر نموذجًا'],
 ['Yüklü model yok','No installed models','لا توجد نماذج مثبتة'],
 ['Model seçimi kaydedildi.','Model selection saved.','تم حفظ اختيار النموذج.'],
 ['Model tercihi kaydedilemedi.','Could not save model preference.','تعذر حفظ تفضيل النموذج.'],
 ['Geçerli bir model seç.','Select a valid model.','اختر نموذجًا صالحًا.'],
 ['Ollama uygulaması açık değil.','Ollama is not running.','Ollama غير قيد التشغيل.'],
 ['Model artık listede yok. Bağlantıyı yeniden denetle.','Model is no longer installed. Check the connection again.','النموذج لم يعد موجودًا. تحقق من الاتصال مرة أخرى.'],
 ['Seçilen model cihazda bulundu. Sohbet ve dersler Ollama üzerinden bu cihazda çalışır.','The selected model is installed. Chat and lessons run locally through Ollama.','النموذج المحدد مثبت. تعمل المحادثة والدروس محليًا عبر Ollama.'],
 ['Aşağıdaki listeden kullanmak istediğin modeli seç.','Select the model you want to use from the list below.','اختر النموذج الذي تريد استخدامه من القائمة أدناه.'],
 ['Ollama açık ancak yüklü model bulunamadı.','Ollama is running, but no installed model was found.','Ollama يعمل لكن لم يتم العثور على نموذج مثبت.'],
 ['Ollama uygulamasını açıp yeniden kontrol et. Bu sırada yerel kurallarla çalışabilirsin.','Start Ollama and check again. Local rule-based features still work.','شغّل Ollama وتحقق مجددًا. لا تزال الميزات المحلية المبنية على القواعد تعمل.']
].forEach(x=>langPair(...x));

[
['Öğrenme merkezi','Learning centre','مركز التعلم'],['Öğrenme','Learning','التعلم'],['Araçlar','Tools','الأدوات'],['İlerleme','Progress','التقدم'],['Tercihler','Preferences','التفضيلات'],['Menü','Menu','القائمة'],['Hızlı erişim','Quick access','الوصول السريع'],
['Dört oyun • Bilgini pratikle güçlendir','Four games • Practise your knowledge','أربع ألعاب • تدرب على معرفتك'],['Oyun merkezi','Game centre','مركز الألعاب'],['Bir sonraki seviyeye geç.','Take your skills to the next level.','انتقل إلى المستوى التالي.'],['Oyun kütüphanesi','Game library','مكتبة الألعاب'],['4 oyun','4 games','٤ ألعاب'],['Zorluk','Difficulty','الصعوبة'],['Başlangıç','Beginner','مبتدئ'],['Orta','Intermediate','متوسط'],['İleri','Advanced','متقدم'],['Seri','Streak','تتابع'],['Tur ilerlemesi','Round progress','تقدم الجولة'],['rekor','best','أفضل نتيجة'],['Yeni rekor!','New record!','رقم قياسي جديد!'],['Doğruluk','Accuracy','الدقة'],['En iyi seri','Best streak','أفضل تتابع'],['Süre','Time','الوقت'],['Hafızanı kullan','Use your memory','استخدم ذاكرتك'],['Kavram bağlantıları','Concept connections','روابط المفاهيم'],['Yol ipucu','Path hint','تلميح المسار'],['hamle','moves','محاولات'],['eş','pairs','أزواج'],['Kapılar','Gates','البوابات'],['Hazır mısın?','Ready?','مستعد؟'],['Devam etmek için başlat','Start to continue','ابدأ للمتابعة'],['Yanıtı birlikte inceleyelim','Let’s review the answer','لنراجع الإجابة'],['Doğru cevap!','Correct answer!','إجابة صحيحة!'],['Süre sınırı yok','No time limit','لا يوجد حد زمني']
].forEach(x=>langPair(...x));

[
['Her gün yeni bir keşif.','Discover something new every day.','اكتشف شيئًا جديدًا كل يوم.'],
['Derslerini keşfet, bilgini oyunlarla pekiştir ve kendi öğretmeninle öğren.','Explore lessons, practise with games and learn with your tutor.','استكشف الدروس وعزز معرفتك بالألعاب وتعلم مع معلمك.'],
['Öğrenmeye başla','Start learning','ابدأ التعلم'],
['Öğrenme durumun','Your learning progress','تقدم تعلمك'],
['Konu ilerlemesi','Topic progress','تقدم الموضوعات'],
['Tekrar','Review','مراجعة'],
['Öğrenme araçların','Your learning tools','أدوات التعلم الخاصة بك'],
['Merak ettiğini sor, kişisel açıklama al.','Ask a question and get a personal explanation.','اطرح سؤالك واحصل على شرح خاص.'],
['Kesintisiz oyna, bilgini güçlendir.','Play continuously and strengthen your knowledge.','العب باستمرار وعزز معرفتك.'],
['Telefonla çevrimdışı öğren.','Learn offline by phone.','تعلم دون إنترنت عبر الهاتف.'],
['Bir oyun ve zorluk seç. Turlar sen bitirene kadar otomatik devam eder.','Pick a game and difficulty. Rounds continue automatically until you stop.','اختر لعبة ومستوى صعوبة. تستمر الجولات تلقائيًا حتى تنهيها.'],
['Duraklat','Pause','إيقاف مؤقت'],
['Sürdür','Resume','استئناف'],
['Oyunu bitir','End game','إنهاء اللعبة'],
['Oyun bitti!','Game over!','انتهت اللعبة!'],
['Otomatik devam','Automatic continuation','متابعة تلقائية'],
['Otomatik oyun','Continuous play','لعب مستمر'],
['Bir sonraki tur','Next round','الجولة التالية'],
['Oyun duraklatıldı. Sürdür düğmesine basarak kaldığın yerden devam et.','Game paused. Press Resume to continue.','تم إيقاف اللعبة مؤقتًا. اضغط استئناف للمتابعة.'],
['Sohbet hafızası','Conversation memory','ذاكرة المحادثة'],
['Kalıcı — bu bilgisayarda sakla','Persistent — save on this computer','دائمة — احفظ على هذا الكمبيوتر'],
['Geçici — yalnızca uygulama açıkken','Temporary — while the app is open','مؤقتة — أثناء تشغيل التطبيق'],
['Numaraya özel hafıza','Per-number memory','ذاكرة خاصة بكل رقم'],
['Numara oturumu','Number sessions','جلسات الأرقام'],
['Kayıtlı tur','Stored turns','الجولات المحفوظة'],
['Tüm SMS hafızasını temizle','Clear all SMS memory','مسح ذاكرة الرسائل كلها']
].forEach(x=>langPair(...x));

langPair('Düşünüyor…','Thinking…','يفكر…');
langPair('Yanıt hazırlanıyor…','Preparing a reply…','جارٍ إعداد الرد…');
langPair('sn','s','ث');
[
 ['Bilgi kütüphanesi','Knowledge library','مكتبة المعرفة'],
 ['Çalışma odası','Study room','غرفة الدراسة'],
 ['Sınav istasyonu','Test station','محطة الاختبارات'],
 ['Soru laboratuvarı','Question lab','مختبر الأسئلة'],
 ['Başarı arenası','Achievement arena','ساحة الإنجاز'],
 ['Çözüm tiyatrosu','Solution theatre','مسرح الحلول'],
 ['Onarım atölyesi','Revision workshop','ورشة المراجعة'],
 ['Gelişim gözlemevi','Progress observatory','مرصد التقدم'],
 ['Kişisel rota merkezi','Personal route centre','مركز المسار الشخصي'],
 ['Yapay öğretmen laboratuvarı','AI tutor lab','مختبر المعلم الذكي'],
 ['Arcade evreni','Arcade universe','عالم الألعاب'],
 ['Canlı oyun istasyonu','Live game station','محطة اللعب الحي'],
 ['Müfredat arşivi','Curriculum archive','أرشيف المناهج'],
 ['Kazanım çalışma odası','Learning outcomes room','غرفة أهداف التعلم'],
 ['Kontrol merkezi','Control centre','مركز التحكم'],
 ['İletişim üssü','Communication base','قاعدة الاتصالات'],
 ['CANLI 3D · YEREL','LIVE 3D · LOCAL','ثلاثي الأبعاد · محلي'],
 ['Sürükle · Yakınlaştır','Drag · Zoom','اسحب · قرّب'],
 ['Sohbete hazır','Ready to chat','جاهز للمحادثة'],
 ['Öğretmen yanıt hazırlıyor','Tutor preparing an answer','المعلم يعد الرد'],
 ['Öğretmen sesli anlatıyor','Tutor is speaking','المعلم يشرح صوتيًا'],
 ['Gateway ayarları','Gateway settings','إعدادات البوابة'],
 ['Cihazda oluşturulan çözüm','Locally generated solution','حل منشأ على الجهاز'],
 ['Kişisel rota','Personal route','المسار الشخصي'],
 ['Konu kütüphanesi','Topic library','مكتبة الموضوعات'],
 ['Tam ekran','Full screen','ملء الشاشة'],
 ['3D aç','Enable 3D','تشغيل العرض ثلاثي الأبعاد'],
 ['Oyun hazırlanıyor','Preparing game','جارٍ إعداد اللعبة'],
 ['Oyun tamamlandı','Game completed','اكتملت اللعبة']
].forEach(x=>langPair(...x));
