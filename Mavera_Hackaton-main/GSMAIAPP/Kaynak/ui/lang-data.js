'use strict';
// Content mappings are display-only: original questions, answer indices and model facts never change.
const LANGS={tr:{name:'Türkçe',dir:'ltr'},en:{name:'English',dir:'ltr'},ar:{name:'العربية',dir:'rtl'}};
const langMaps={en:new Map(),ar:new Map()};
function langPair(source,en,ar){if(typeof source!=='string'||!source.trim())return; if(en)langMaps.en.set(source.trim(),en);if(ar)langMaps.ar.set(source.trim(),ar)}
const topicMeta8=[
 ['Pythagorean theorem','نظرية فيثاغورس','Triangles','المثلثات','Find a missing side of a right triangle.','أوجد طول ضلع مجهول في مثلث قائم الزاوية.'],
 ['Linear equations','المعادلات الخطية','Algebra','الجبر','Keep an equation balanced and isolate the unknown.','حافظ على توازن المعادلة واعزل المجهول.'],
 ['Basic probability','الاحتمال البسيط','Probability','الاحتمالات','Count outcomes when making a random choice.','احسب النتائج الممكنة عند الاختيار العشوائي.'],
 ['Powers and exponents','القوى والأسس','Numbers','الأعداد','Multiply powers that have the same base.','اضرب قوى لها الأساس نفسه.'],
 ['Square roots','الجذور التربيعية','Numbers','الأعداد','Find a perfect-square factor and simplify.','استخرج عاملاً مربعاً كاملاً وبسّط الجذر.'],
 ['Linear relationships','العلاقات الخطية','Algebra','الجبر','Distinguish the starting value from the increase per step.','ميّز القيمة الابتدائية عن الزيادة في كل خطوة.'],
 ['DNA and the genetic code','الحمض النووي والشفرة الوراثية','Living things','الكائنات الحية','Discover how hereditary information is stored.','اكتشف كيف تُخزَّن المعلومات الوراثية.'],
 ['Pressure in solids and liquids','الضغط في المواد الصلبة والسوائل','Matter and force','المادة والقوة','Explore pressure, force, area and depth.','استكشف الضغط والقوة والمساحة والعمق.'],
 ['The formation of seasons','تكوّن الفصول','Earth and space','الأرض والفضاء','Understand sunlight angle, day length and hemispheres.','افهم زاوية أشعة الشمس وطول النهار ونصفي الكرة.'],
 ['Reading comprehension','فهم المقروء','Reading','القراءة','Distinguish the topic, main idea and inference.','ميّز الموضوع والفكرة الرئيسة والاستنتاج.'],
 ['Turkish verbals','المشتقات الفعلية التركية','Grammar','القواعد','Recognise Turkish verb-derived nouns, adjectives and adverbs.','ميّز الأسماء والصفات والظروف المشتقة من الأفعال التركية.'],
 ['The Turkish National Struggle: preparation','المرحلة التمهيدية للنضال الوطني التركي','National Struggle','النضال الوطني','Learn the order and aims of the congresses and circulars.','تعرّف ترتيب وأهداف المؤتمرات والبيانات.'],
 ['Friendship and invitations','الصداقة والدعوات','Friendship','الصداقة','Invite, accept and politely refuse in English.','تعلّم الدعوة والقبول والرفض بأدب بالإنجليزية.'],
 ['Four operations • revision','العمليات الأربع • مراجعة','Basic arithmetic','الحساب الأساسي','Practise addition, subtraction, multiplication and division.','تدرّب على الجمع والطرح والضرب والقسمة.']
];
const subjectMeta8=[['Matematik','Mathematics','الرياضيات'],['Fen Bilimleri','Science','العلوم'],['Türkçe','Turkish language','اللغة التركية'],['T.C. İnkılap Tarihi','Turkish history','التاريخ التركي'],['İngilizce','English language','اللغة الإنجليزية']];
for(const row of subjectMeta8)langPair(...row);
const localizedLessons8=[
 // Each topic: introductory rule, then three skill explanations with examples.
 [
  ['In a right triangle, the hypotenuse is opposite the right angle. Its square equals the sum of the squares of the perpendicular sides. To find a missing perpendicular side, subtract the known side’s square from the hypotenuse’s square.','في المثلث القائم، الوتر هو الضلع المقابل للزاوية القائمة. مربع الوتر يساوي مجموع مربعي الضلعين القائمين. لإيجاد ضلع قائم مجهول اطرح مربع الضلع المعلوم من مربع الوتر.'],
  ['Use squares','استخدام المربعات','Do not simply add side lengths. Square the perpendicular sides and add their squares.','لا تجمع أطوال الأضلاع مباشرة. ربّع الضلعين القائمين ثم اجمع مربعيهما.','For sides 9 and 12: 9² + 12² = 225. This is the hypotenuse squared.','إذا كان الضلعان 9 و12: 9² + 12² = 225. هذه قيمة مربع الوتر.'],
  ['Take the square root','أخذ الجذر التربيعي','The result is a squared length, so take its positive square root.','الناتج مربع طول؛ لذا خذ جذره التربيعي الموجب.','If x² = 225, then x = 15.','إذا كان x² = 225 فإن x = 15.'],
  ['Identify the hypotenuse','تحديد الوتر','The longest side lies opposite the right angle. Subtract squares when finding a missing perpendicular side.','الوتر أطول ضلع ويقابل الزاوية القائمة. عند إيجاد ضلع قائم مجهول اطرح المربعين.','Hypotenuse 17 and side 8: x² = 289 − 64 = 225; x = 15.','الوتر 17 والضلع 8: x² = 289 − 64 = 225؛ x = 15.']
 ],
 [
  ['An equation is like a balanced scale. Perform the same operation on both sides, isolate the unknown and substitute the result to check it.','المعادلة مثل ميزان متوازن. نفّذ العملية نفسها على الطرفين، واعزل المجهول ثم عوّض بالناتج للتحقق.'],
  ['Inverse operation','العملية العكسية','Subtract the same constant from both sides.','اطرح الحد الثابت نفسه من طرفي المعادلة.','x + 8 = 19 → x = 11.','x + 8 = 19 ← x = 11.'],
  ['Divide by the coefficient','القسمة على المعامل','Divide both sides by the nonzero coefficient of the unknown.','اقسم الطرفين على معامل المجهول غير الصفري.','4x = 28 → x = 7.','4x = 28، إذن x = 7.'],
  ['Order of operations','ترتيب العمليات','Remove the constant, then divide. Check by substitution.','أزل الحد الثابت ثم اقسم. تحقق بالتعويض.','3x + 5 = 26 → 3x = 21 → x = 7.','3x + 5 = 26، ثم 3x = 21، إذن x = 7.']
 ],
 [
  ['For equally likely outcomes, probability equals favourable outcomes divided by all possible outcomes, between zero and one.','عندما تكون النتائج متساوية الاحتمال، يكون الاحتمال عدد النتائج المطلوبة مقسوماً على جميع النتائج الممكنة، بين الصفر والواحد.'],
  ['Sample space','فضاء العينة','Count every object to find the denominator, not only the other colour.','احسب كل العناصر لتحديد المقام، وليس عناصر اللون الآخر فقط.','3 blue + 2 red = 5 objects in total.','3 أزرق + 2 أحمر = 5 عناصر.'],
  ['Favourable event','الحدث المطلوب','Count only the outcomes that satisfy the question for the numerator.','احسب النتائج التي تحقق شرط السؤال فقط للبسط.','A fair die shows an even number with probability 3/6 = 1/2.','احتمال ظهور عدد زوجي في حجر نرد عادل هو 3/6 = 1/2.'],
  ['Direction of the ratio','اتجاه النسبة','Divide the required number by the total, never the reverse.','اقسم العدد المطلوب على المجموع وليس العكس.','3 blue out of 5: 3/5 = 60%.','3 عناصر زرقاء من أصل 5: 3/5 = 60%.']
 ],
 [
  ['An exponent counts how often the base is multiplied by itself. When multiplying powers with the same base, keep the base and add the exponents.','الأس يحدد عدد مرات ضرب الأساس في نفسه. عند ضرب قوى لها الأساس نفسه، أبقِ الأساس واجمع الأسس.'],
  ['Add exponents','جمع الأسس','Join the two groups of factors; do not multiply the exponents.','اجمع مجموعتي العوامل؛ لا تضرب الأسس.','2³ × 2⁴ = 2⁷.','2³ × 2⁴ = 2⁷.'],
  ['Keep the base','الإبقاء على الأساس','The factor stays the same; count how many copies there are.','يبقى العامل نفسه؛ احسب عدد تكراراته.','5² × 5³ = 5⁵, not 25⁵.','5² × 5³ = 5⁵ وليس 25⁵.'],
  ['Count all factors','عدّ جميع العوامل','For multiplication, combine the two sets of factors.','في الضرب اجمع عدد العوامل في المجموعتين.','3⁴ × 3² = 3⁶.','3⁴ × 3² = 3⁶.']
 ],
 [
  ['Separate a positive number into a perfect square and another factor. Take the square root of the perfect square outside; keep the other factor under the radical.','حلّل العدد الموجب إلى مربع كامل وعامل آخر. استخرج الجذر التربيعي للمربع الكامل وأبقِ العامل الآخر تحت الجذر.'],
  ['Root of a perfect square','جذر المربع الكامل','Find the number whose square is the perfect square.','أوجد العدد الذي مربعه هو المربع الكامل.','√72 = √(36 × 2) = 6√2.','√72 = √(36 × 2) = 6√2.'],
  ['Remaining factor','العامل المتبقي','Do not lose the other factor when simplifying the radical.','لا تفقد العامل الآخر عند تبسيط الجذر.','√50 = 5√2.','√50 = 5√2.'],
  ['Coefficient and radical','المعامل والجذر','The outside coefficient is the square root of the perfect square.','المعامل خارج الجذر هو الجذر التربيعي للمربع الكامل.','4√3 = √(16 × 3) = √48.','4√3 = √(16 × 3) = √48.']
 ],
 [
  ['In a linear relationship y = ax + b, b is the starting value, a is the change per step and x is the number of steps.','في العلاقة الخطية y = ax + b، تمثل b القيمة الابتدائية وa التغير في كل خطوة وx عدد الخطوات.'],
  ['Starting value','القيمة الابتدائية','Include the quantity already present before the first step.','أضف الكمية الموجودة قبل الخطوة الأولى.','Start with 6 litres, add 4 each minute: after 3 minutes, 18 litres.','ابدأ بـ6 لترات وأضف 4 كل دقيقة: بعد 3 دقائق يصبح المجموع 18 لتراً.'],
  ['Constant and variable','الثابت والمتغير','The initial amount is counted only once. Multiply the rate by the number of steps.','احسب القيمة الابتدائية مرة واحدة فقط واضرب معدل التغير في عدد الخطوات.','15 TL plus 8 TL per km: 4 km costs 47 TL.','15 ليرة إضافة إلى 8 لكل كيلومتر: تكلفة 4 كيلومترات 47 ليرة.'],
  ['Change per step','التغير في كل خطوة','Use the unit change for every step, not just the first.','استخدم مقدار التغير لكل خطوة وليس للخطوة الأولى فقط.','Start at 2 and add 5 each step: 2, 7, 12, 17, 22.','ابدأ من 2 وأضف 5 في كل خطوة: 2، 7، 12، 17، 22.']
 ],
 [
  ['A gene is a segment of DNA. DNA is made of nucleotides and packaged with proteins into chromosomes. In DNA, adenine pairs with thymine; guanine pairs with cytosine.','الجين جزء من الحمض النووي DNA. يتكون DNA من النيوكليوتيدات ويُعبَّأ مع البروتينات في الكروموسومات. يقترن الأدينين بالثايمين والغوانين بالسيتوزين.'],
  ['Relationship between concepts','العلاقة بين المفاهيم','A chromosome contains packaged DNA; a gene is a segment of DNA, not the whole chromosome.','يحتوي الكروموسوم على DNA معبّأ؛ والجين جزء من DNA وليس الكروموسوم كله.','A gene region contains many nucleotides.','تحتوي منطقة الجين على عدد كبير من النيوكليوتيدات.'],
  ['Base pairing','اقتران القواعد','A pairs with T, and G pairs with C.','يقترن A مع T، ويقترن G مع C.','A-G-T-C pairs with T-C-A-G.','يقابل التسلسل A-G-T-C التسلسل T-C-A-G.'],
  ['Heredity and variation','الوراثة والتغير','Environmental effects do not necessarily change DNA.','لا تؤدي التأثيرات البيئية بالضرورة إلى تغيير DNA.','Plants grown in different light may grow at different rates.','قد تنمو النباتات بمعدلات مختلفة عند تعرضها لإضاءة مختلفة.']
 ],
 [
  ['In solids, pressure equals perpendicular force divided by contact area. Liquid pressure increases with depth and density under the same gravity.','في المواد الصلبة يساوي الضغط القوة العمودية مقسومة على مساحة التلامس. يزداد ضغط السائل مع العمق والكثافة عند ثبات الجاذبية.'],
  ['Force and area','القوة والمساحة','At the same force, a larger contact area produces less pressure.','عند ثبات القوة يؤدي ازدياد مساحة التلامس إلى انخفاض الضغط.','60 N over 3 m² gives 20 Pa; over 6 m² gives 10 Pa.','60 نيوتن على 3 م² تعطي 20 باسكال؛ وعلى 6 م² تعطي 10 باسكال.'],
  ['Liquid depth','عمق السائل','In the same liquid, deeper points experience greater liquid pressure.','في السائل نفسه يكون الضغط أكبر عند نقاط أعمق.','Pressure at 30 cm is greater than at 10 cm.','الضغط عند عمق 30 سم أكبر منه عند 10 سم.'],
  ['Density and conditions','الكثافة والشروط','At equal depth and gravity, a denser liquid produces greater liquid pressure.','عند تساوي العمق والجاذبية يكون ضغط السائل الأعلى كثافة أكبر.','At equal depth, denser salt water has greater pressure than fresh water.','عند تساوي العمق يكون ضغط الماء المالح الأعلى كثافة أكبر من الماء العذب.']
 ],
 [
  ['Seasons result from Earth’s axial tilt and revolution around the Sun. These change the angle of sunlight and the length of the day.','تنتج الفصول عن ميل محور الأرض ودورانها حول الشمس، مما يغير زاوية أشعة الشمس وطول النهار.'],
  ['Cause of seasons','سبب الفصول','The main cause is axial tilt and revolution, not distance from the Sun alone.','السبب الرئيس هو ميل المحور والدوران حول الشمس، وليس المسافة وحدها.','When the Northern Hemisphere tilts towards the Sun, it experiences summer.','عندما يميل نصف الكرة الشمالي نحو الشمس يحل فيه الصيف.'],
  ['Sunlight angle and energy','زاوية الأشعة والطاقة','More direct sunlight concentrates the same energy on a smaller area.','تركّز الأشعة الأكثر عمودية الطاقة نفسها على مساحة أصغر.','Spreading the same flashlight beam over a larger area reduces energy per unit area.','توزيع ضوء المصباح نفسه على مساحة أكبر يقلل الطاقة لكل وحدة مساحة.'],
  ['Hemispheres','نصفا الكرة الأرضية','The two hemispheres have opposite seasons.','الفصول في نصفي الكرة متعاكسة.','When Türkiye has summer, Australia has winter.','عندما يكون الصيف في تركيا يكون الشتاء في أستراليا.']
 ],
 [
  ['The topic is what a paragraph discusses. The main idea is the author’s central message. An inference must be supported by the text.','الموضوع هو ما تتحدث عنه الفقرة. الفكرة الرئيسة رسالة الكاتب الأساسية. يجب أن يستند الاستنتاج إلى النص.'],
  ['Topic and main idea','الموضوع والفكرة الرئيسة','Express the topic as a short phrase and the main idea as a complete statement.','عبّر عن الموضوع بعبارة قصيرة وعن الفكرة الرئيسة بجملة كاملة.','A text about reading may argue that reading helps people develop.','قد يتحدث نص عن القراءة ويؤكد أنها تساعد الإنسان على التطور.'],
  ['Supporting detail','الفكرة الداعمة','One example supports the main idea but is not necessarily the main idea itself.','المثال يدعم الفكرة الرئيسة لكنه ليس بالضرورة الفكرة نفسها.','Going to bed early may be a detail supporting the benefits of regular sleep.','النوم المبكر قد يكون تفصيلاً يدعم فوائد النوم المنتظم.'],
  ['Evidence-based inference','الاستنتاج القائم على الدليل','Do not add conclusions that the passage cannot support.','لا تضف استنتاجات لا يدعمها النص.','Reading daily helped Deniz form a habit; this does not prove everyone must read ten pages.','ساعدت القراءة اليومية دنيز على تكوين عادة؛ ولا يثبت ذلك أن الجميع يجب أن يقرؤوا عشر صفحات.']
 ],
 [
  ['In Turkish, verbals are derived from verbs but act as nouns, adjectives or adverbs instead of finite verbs. Keep the Turkish example words when classifying them.','في التركية تُشتق هذه الكلمات من الأفعال وتعمل كأسماء أو صفات أو ظروف بدلاً من الأفعال المصرفة. احتفظ بالكلمات التركية الأصلية عند تصنيفها.'],
  ['Verbal noun','الاسم المشتق من الفعل','It names an action and can act as a noun.','يسمّي الحدث ويعمل عمل الاسم.','“Yürümek bana iyi geliyor.” Yürümek is a verbal noun.','في «Yürümek bana iyi geliyor.» كلمة Yürümek اسم مشتق من فعل.'],
  ['Participle','الصفة المشتقة من الفعل','A participle describes a noun.','تصف الصفة المشتقة من الفعل اسماً.','“Okuduğum kitap” — okuduğum describes kitap.','في «Okuduğum kitap» تصف okuduğum كلمة kitap.'],
  ['Adverbial participle','الظرف المشتق من الفعل','It explains how or when another action happens.','يبيّن كيف أو متى يحدث فعل آخر.','“Bitirince dışarı çıktık.” Bitirince tells when we went out.','في «Bitirince dışarı çıktık.» توضح Bitirince وقت الخروج.']
 ],
 [
  ['Mustafa Kemal arrived in Samsun on 19 May 1919. The Amasya Circular emphasised national will; the Erzurum and Sivas congresses strengthened organised independence.','وصل مصطفى كمال إلى سامسون في 19 مايو 1919. أكد بيان أماسيا الإرادة الوطنية، وعزّز مؤتمرا أرضروم وسيواس تنظيم النضال من أجل الاستقلال.'],
  ['Chronology','التسلسل الزمني','Put developments in their correct date order.','رتّب التطورات حسب تواريخها الصحيحة.','May: Samsun; June: Amasya; July: Erzurum; September: Sivas.','مايو: سامسون؛ يونيو: أماسيا؛ يوليو: أرضروم؛ سبتمبر: سيواس.'],
  ['National will','الإرادة الوطنية','Relate independence to the people’s determination and decision.','اربط الاستقلال بعزم الشعب وقراره.','Amasya emphasised the nation’s determination.','أكد بيان أماسيا عزم الأمة وقرارها.'],
  ['Scope of congresses','نطاق المؤتمرات','Erzurum was regionally convened but made national decisions; Sivas was national in scope.','عُقد مؤتمر أرضروم بمشاركة إقليمية واتخذ قرارات وطنية؛ وكان مؤتمر سيواس وطنياً في نطاقه.','Sivas united national associations under a common organisation.','وحّد مؤتمر سيواس الجمعيات الوطنية تحت تنظيم مشترك.']
 ],
 [
  ['“Would you like to…?” is an invitation. “Sure, I’d love to” accepts. “Sorry, I can’t” politely refuses.','تُستخدم “Would you like to…?” للدعوة، و“Sure, I’d love to” للقبول، و“Sorry, I can’t” للرفض بأدب.'],
  ['Invitations','الدعوات','“Would you like to…?” and “How about…?” suggest activities.','تُستخدم “Would you like to…?” و“How about…?” لاقتراح الأنشطة.','“How about going to the cinema?”','“How about going to the cinema?” أي: ما رأيك بالذهاب إلى السينما؟'],
  ['Accepting','القبول','“Sure, I’d love to” is a positive acceptance; read the whole reply.','تشير “Sure, I’d love to” إلى القبول؛ اقرأ الرد كاملاً.','A: Would you like to join us? B: Sure, I’d love to.','A: Would you like to join us? B: Sure, I’d love to.'],
  ['Refusing and giving reasons','الرفض وذكر السبب','“Sorry, I can’t” followed by a reason is a polite refusal.','تشكل “Sorry, I can’t” متبوعة بسبب رفضاً مهذباً.','Sorry, I can’t. I have to study.','Sorry, I can’t. I have to study. أي: آسف، لا أستطيع. يجب أن أدرس.']
 ],
 [
  ['Addition combines quantities; subtraction finds the difference; multiplication combines equal groups; division shares equally.','يجمع الجمع الكميات؛ ويجد الطرح الفرق؛ ويجمع الضرب المجموعات المتساوية؛ وتوزع القسمة بالتساوي.'],
  ['Addition','الجمع','Add tens and ones, carrying when necessary.','اجمع العشرات والآحاد مع الحمل عند الحاجة.','37 + 25 = 62; check 62 − 25 = 37.','37 + 25 = 62؛ تحقق: 62 − 25 = 37.'],
  ['Subtraction','الطرح','Remove the amount from the starting quantity. Check by addition.','اطرح الكمية من القيمة الابتدائية وتحقق بالجمع.','52 − 18 = 34; check 34 + 18 = 52.','52 − 18 = 34؛ تحقق: 34 + 18 = 52.'],
  ['Multiplication and division','الضرب والقسمة','Count equal groups or share them equally. These operations are inverse.','احسب المجموعات المتساوية أو وزّعها بالتساوي. العمليتان متعاكستان.','4 × 6 = 24; 24 ÷ 4 = 6.','4 × 6 = 24؛ 24 ÷ 4 = 6.']
 ]
];
// The question order is identical to the original bank. Numeric answers stay unchanged.
const qLocale8=Array.from({length:bank.length},()=>[]);
function addQ8(t,i,en,ar,enOpts=null,arOpts=null,whyEn='',whyAr=''){
 const q=bank[t].items[i];qLocale8[t][i]={en:{q:en,opts:enOpts||q.opts,why:whyEn},ar:{q:ar,opts:arOpts||q.opts,why:whyAr}};
 langPair(q.q,en,ar);
 q.opts.forEach((v,j)=>langPair(v,enOpts?.[j]||v,arOpts?.[j]||v));
}
for(let t of [0,1,2,3,4,5,13])bank[t].items.forEach((q,i)=>{
 const [a,b,c,d]=q.v||[],n=q.opts[0];let en,ar,we,wa;
 if(t===0){
  if(/dikdörtgen/.test(q.q)){en='A rectangular screen is '+a+' cm wide and '+b+' cm long. How long is its diagonal?';ar='شاشة مستطيلة عرضها '+a+' سم وطولها '+b+' سم. ما طول قطرها؟'}
  else if(/merdiven/.test(q.q)){en='A '+c+' m ladder has its foot '+a+' m from a vertical wall. How high does it reach?';ar='سلم طوله '+c+' م تبعد قاعدته '+a+' م عن جدار عمودي. ما ارتفاع وصوله؟'}
  else if(/robot/.test(q.q)){en='A robot moves '+a+' m east, then '+b+' m north. How far is it in a straight line from the start?';ar='يتحرك روبوت '+a+' م شرقاً ثم '+b+' م شمالاً. ما المسافة المستقيمة من البداية؟'}
  else if(d){en='A right triangle has a hypotenuse of '+c+' cm and one perpendicular side of '+a+' cm. Find the other side.';ar='مثلث قائم وتره '+c+' سم وأحد ضلعيه القائمين '+a+' سم. أوجد الضلع الآخر.'}
  else{en='A right triangle has perpendicular sides of '+a+' cm and '+b+' cm. What is the hypotenuse?';ar='مثلث قائم ضلعاه القائمان '+a+' سم و'+b+' سم. ما طول الوتر؟'}
  we=d?'Subtract the known perpendicular side squared from the hypotenuse squared, then take the positive square root.':'Add the squares of the perpendicular sides, then take the positive square root.';
  wa=d?'اطرح مربع الضلع القائم المعلوم من مربع الوتر، ثم خذ الجذر التربيعي الموجب.':'اجمع مربعي الضلعين القائمين، ثم خذ الجذر التربيعي الموجب.';
 }else if(t===1){
  if(/defter/.test(q.q)){en=a+' identical notebooks and an eraser costing '+b+' TL cost '+c+' TL total. What is the price of one notebook?';ar=a+' دفاتر متطابقة وممحاة ثمنها '+b+' ليرة مجموع ثمنها '+c+' ليرة. ما ثمن دفتر واحد؟'}
  else if(/sayının/.test(q.q)){en=a+' times a number plus '+b+' equals '+c+'. Find the number.';ar=a+' أضعاف عدد مضافاً إليها '+b+' تساوي '+c+'. أوجد العدد.'}
  else{en='Find x in '+a+'x + '+b+' = '+c+'.';ar='أوجد x في المعادلة '+a+'x + '+b+' = '+c+'.'}
  we='Subtract '+b+' from both sides, then divide by '+a+'.';wa='اطرح '+b+' من الطرفين ثم اقسم على '+a+'.';
 }else if(t===2){
  const obj=/bilye/.test(q.q)?['marbles','كرات زجاجية']:/kart/.test(q.q)?['cards','بطاقات']:['tokens','قطع'];
  en='A box contains '+a+' blue and '+b+' orange '+obj[0]+'. All are equally likely to be drawn. What is the probability of drawing blue?';
  ar='صندوق يحتوي على '+a+' و'+b+' من '+obj[1]+' باللونين الأزرق والبرتقالي على الترتيب. لكل عنصر احتمال السحب نفسه. ما احتمال سحب عنصر أزرق؟';
  we='There are '+c+' equally likely outcomes and '+a+' blue ones. Divide '+a+' by '+c+'.';wa='هناك '+c+' نتائج متساوية الاحتمال منها '+a+' زرقاء. اقسم '+a+' على '+c+'.';
 }else if(t===3){const expr=q.steps[0].f;en='Write '+expr+' as a single power.';ar='اكتب '+expr+' في صورة قوة واحدة.';we='Keep the base '+a+' and add the exponents '+b+' and '+c+'.';wa='أبقِ الأساس '+a+' واجمع الأسين '+b+' و'+c+'.';}
 else if(t===4){en='Simplify √'+c+'.';ar='بسّط √'+c+'.';we='Factor '+c+' as '+a*a+' × '+b+'; take '+a+' outside the radical.';wa='حلّل '+c+' إلى '+a*a+' × '+b+'؛ أخرج '+a+' من الجذر.';}
 else if(t===5){
  if(/depo/.test(q.q)){en='A tank initially holds '+b+' litres of water. '+a+' litres are added per minute. How much is in the tank after '+c+' minutes?';ar='يحتوي خزان في البداية على '+b+' لترات ماء. تضاف '+a+' لترات كل دقيقة. كم يصبح بعد '+c+' دقائق؟'}
  else if(/bisiklet/.test(q.q)){en='A bicycle rental costs '+b+' TL upfront plus '+a+' TL per hour. What is the total for '+c+' hours?';ar='استئجار دراجة يكلف '+b+' ليرة ثابتة و'+a+' ليرة لكل ساعة. ما التكلفة لـ'+c+' ساعات؟'}
  else{en='On the line y = '+a+'x + '+b+', what is y when x = '+c+'?';ar='على المستقيم y = '+a+'x + '+b+'، ما قيمة y عندما x = '+c+'؟'}
  we='Multiply '+a+' by '+c+', then add the starting value '+b+'.';wa='اضرب '+a+' في '+c+' ثم أضف القيمة الابتدائية '+b+'.';
 }else{const expr=q.q.split(' işleminin')[0];en='Calculate '+expr+'.';ar='احسب '+expr+'.';we='Apply the indicated operation and check with the inverse operation.';wa='نفّذ العملية المحددة وتحقق باستخدام العملية العكسية.';}
 addQ8(t,i,en,ar,null,null,we,wa)
});
const sci8={
6:[
 ['How are genes and DNA related?','ما العلاقة بين الجين والحمض النووي؟',['A gene is a specific region of DNA.','DNA is a single base inside a gene.','A gene is the name for the union of A and T.','A gene is only the surrounding temperature.'],['الجين منطقة محددة من DNA.','DNA قاعدة واحدة داخل الجين.','الجين اسم اتحاد A وT.','الجين هو درجة حرارة البيئة فقط.'],'A gene is a segment of DNA.','الجين جزء من DNA.'],
 ['Which base pairs with A on a DNA strand?','ما القاعدة التي تقترن مع A في شريط DNA؟',['Thymine','Chromosome','Guanine','Light'],['الثايمين','الكروموسوم','الغوانين','الضوء'],'A pairs with T (thymine).','يقترن A مع T (الثايمين).'],
 ['What is found in the structure of chromosomes?','ماذا يوجد في تركيب الكروموسومات؟',['DNA packaged with proteins','Only one gene','Only an unpaired A base','Only environmental temperature'],['DNA معبّأ مع البروتينات','جين واحد فقط','قاعدة A غير مقترنة فقط','حرارة البيئة فقط'],'Chromosomes contain DNA packaged with proteins.','تحتوي الكروموسومات على DNA معبّأ مع البروتينات.'],
 ['If one strand has G-A-C, what are the complementary bases?','إذا كان تسلسل الشريط G-A-C فما القواعد المكملة؟',['C-T-G','DNA-gene-chromosome','A-G-T','G-A-C (environment decides)'],['C-T-G','DNA-جين-كروموسوم','A-G-T','G-A-C (تحددها البيئة)'],'G pairs with C; A with T; C with G.','يقترن G مع C وA مع T وC مع G.'],
 ['What does different growth of two plants of the same species in different light show?','ماذا يوضح اختلاف نمو نباتين من النوع نفسه تحت إضاءة مختلفة؟',['Environment can affect growth.','Chromosomes are parts of genes.','All bases pair with one another.','Every growth difference is an inherited mutation.'],['قد تؤثر البيئة في النمو.','الكروموسومات أجزاء من الجينات.','جميع القواعد تقترن بعضها ببعض.','كل اختلاف في النمو طفرة موروثة.'],'Environmental conditions can affect growth without an inherited change.','قد تؤثر الظروف البيئية في النمو دون تغير وراثي.'],
 ['What is the structural unit of DNA?','ما الوحدة البنائية لـDNA؟',['Nucleotide','Chromosome','Only a base pair','Temperature'],['النيوكليوتيد','الكروموسوم','زوج قواعد فقط','درجة الحرارة'],'DNA consists of nucleotides.','يتكون DNA من النيوكليوتيدات.'],
 ['Which base pairs with cytosine in DNA?','ما القاعدة التي تقترن مع السيتوزين في DNA؟',['Guanine','Gene','Thymine','Food'],['الغوانين','الجين','الثايمين','الغذاء'],'C pairs with G.','يقترن C مع G.'],
 ['Which molecule carries hereditary information?','ما الجزيء الذي يحمل المعلومات الوراثية؟',['DNA','The outer coating of a single chromosome','Only a free thymine base','Ambient light'],['DNA','الغلاف الخارجي لكروموسوم واحد','قاعدة ثايمين حرة فقط','ضوء البيئة'],'DNA carries hereditary information.','يحمل DNA المعلومات الوراثية.'],
 ['What is the complementary strand of T-C-A?','ما تسلسل الشريط المكمل لـT-C-A؟',['A-G-T','Gene-DNA-gene','C-A-G','T-C-A (depends on environment)'],['A-G-T','جين-DNA-جين','C-A-G','T-C-A (حسب البيئة)'],'T pairs with A, C with G, A with T.','يقترن T مع A وC مع G وA مع T.'],
 ['A plant wilts because it lacks water. Which statement is true?','يذبل نبات بسبب نقص الماء. أي عبارة صحيحة؟',['Water conditions can affect appearance.','A gene is the entire chromosome.','A always pairs with G.','Wilting is definitely inherited.'],['قد تؤثر ظروف الماء في المظهر.','الجين هو الكروموسوم كله.','يقترن A دائماً مع G.','الذبول يورث حتماً.'],'Lack of water can alter appearance without changing DNA.','قد يغير نقص الماء المظهر دون تغيير DNA.'],
 ['Which three basic components make up a nucleotide?','ما المكونات الثلاثة الأساسية للنيوكليوتيد؟',['Sugar, phosphate, base','Chromosome, gene, cell','Only two paired bases and protein','Light, water, soil'],['سكر وفوسفات وقاعدة','كروموسوم وجين وخلية','قاعدتان مقترنتان وبروتين فقط','ضوء وماء وتربة'],'Each nucleotide has a sugar, phosphate and nitrogenous base.','يتكون كل نيوكليوتيد من سكر وفوسفات وقاعدة نيتروجينية.']
],
7:[
 ['Two boxes have equal weight. How is the pressure of the one with smaller contact area?','صندوقان لهما الوزن نفسه. كيف يكون ضغط الصندوق ذي مساحة التلامس الأصغر؟',['Greater','Smaller','Always depends on depth','Depends only on liquid density'],['أكبر','أصغر','يعتمد دائماً على العمق','يعتمد فقط على كثافة السائل'],'At equal force, smaller area means greater pressure.','عند ثبات القوة تعني المساحة الأصغر ضغطاً أكبر.'],
 ['A force of 80 N acts perpendicular to an area of 4 m². What is the pressure in Pa?','تؤثر قوة 80 نيوتن عمودياً على مساحة 4 م². ما الضغط بالباسكال؟',null,null,'80 ÷ 4 = 20 Pa.','80 ÷ 4 = 20 باسكال.'],
 ['In the same water, which point has greater liquid pressure, 10 cm or 30 cm below the surface?','في الماء نفسه، أي نقطة ضغطها أكبر عند عمق 10 سم أم 30 سم؟',['At 30 cm','At 10 cm because it is close to the surface','Always equal','In the wider container'],['عند عمق 30 سم','عند 10 سم لأنها أقرب للسطح','متساويان دائماً','في الوعاء الأعرض'],'Liquid pressure increases with depth.','يزداد ضغط السائل بالعمق.'],
 ['At equal depth, compare water with a liquid denser than water. How does pressure change?','عند العمق نفسه، قارن الماء بسائل أعلى كثافة منه. كيف يتغير الضغط؟',['Greater in the denser liquid','Greater at smaller contact area','Always equal at equal depth','Greater in the less dense liquid'],['أكبر في السائل الأعلى كثافة','أكبر عند مساحة تلامس أصغر','متساوٍ دائماً عند تساوي العمق','أكبر في السائل الأقل كثافة'],'Greater density means greater liquid pressure at the same depth.','الكثافة الأعلى تعني ضغطاً أكبر عند العمق نفسه.'],
 ['If a book is placed on its narrow face instead of the wide face, how does its pressure change?','إذا وضعنا كتاباً على وجهه الضيق بدلاً من الواسع، كيف يتغير ضغطه؟',['Increases','Decreases','Depends on water depth','Determined by liquid density'],['يزداد','ينخفض','يعتمد على عمق الماء','تحدده كثافة السائل'],'The same weight acts over less area.','يؤثر الوزن نفسه على مساحة أصغر.'],
 ['Same liquid and depth in containers of different widths. How is liquid pressure?','السائل نفسه والعمق نفسه في وعاءين مختلفي العرض. كيف يكون الضغط؟',['Equal','Lower in the wider container','Greater in the narrower one without changing depth','Determined by volume alone'],['متساوٍ','أقل في الوعاء الأعرض','أكبر في الأضيق دون تغير العمق','يحدده الحجم وحده'],'At equal depth, density and gravity, container width does not determine pressure.','عند ثبات العمق والكثافة والجاذبية لا يحدد عرض الوعاء الضغط.'],
 ['A force of 90 N acts perpendicular to 3 m². What is the pressure in Pa?','تؤثر قوة 90 نيوتن عمودياً على مساحة 3 م². ما الضغط بالباسكال؟',null,null,'90 ÷ 3 = 30 Pa.','90 ÷ 3 = 30 باسكال.'],
 ['In water, which point at 5 cm or 25 cm below the surface has the greatest pressure?','في الماء، أي نقطة ضغطها أكبر على عمق 5 سم أم 25 سم من السطح؟',['25 cm','5 cm','Equal','Cannot tell without the container area'],['25 سم','5 سم','متساوٍ','لا يمكن تحديده دون مساحة الوعاء'],'The deeper point has greater pressure.','النقطة الأعمق ضغطها أكبر.'],
 ['At equal depth, compare water and oil with lower density. Which has greater liquid pressure?','عند عمق متساوٍ، قارن الماء والزيت الأقل كثافة. أيهما ضغطه أكبر؟',['Water','Whichever has smaller area','Definitely equal because depth is the same','Oil'],['الماء','ذو المساحة الأصغر','متساويان حتماً لأن العمق نفسه','الزيت'],'Water is denser under these conditions.','الماء أعلى كثافة في هذه الظروف.'],
 ['Why are snowshoes made with wide soles?','لماذا تُصنع أحذية الثلج بنعال عريضة؟',['To reduce pressure by increasing contact area','To increase pressure','To increase liquid depth','To change sole density'],['لتقليل الضغط بزيادة مساحة التلامس','لزيادة الضغط','لزيادة عمق السائل','لتغيير كثافة النعل'],'A wider sole spreads the same force over a larger area.','يوزع النعل الأعرض القوة نفسها على مساحة أكبر.'],
 ['What can be said about pressure at two points at the same depth in still water?','ماذا نقول عن الضغط عند نقطتين على العمق نفسه في ماء ساكن؟',['It is equal','Greater at the smaller contact area','Zero because they are near the surface','Container shape alone determines it'],['متساوٍ','أكبر عند مساحة التلامس الأصغر','صفر لأنهما قرب السطح','يحدده شكل الوعاء وحده'],'The same still liquid has equal pressure at the same depth.','للسائل الساكن نفسه ضغط متساوٍ عند العمق نفسه.']
],
8:[
 ['Which two factors mainly cause seasons?','ما العاملان الرئيسان في تكوّن الفصول؟',['Axial tilt and revolution around the Sun','Only moving closer to the Sun','Only the daily sunlight angle','Both hemispheres experiencing the same season'],['ميل المحور والدوران حول الشمس','الاقتراب من الشمس فقط','زاوية أشعة الشمس اليومية فقط','مرور نصفي الكرة بالفصل نفسه'],'Earth’s tilted axis and yearly orbit change sunlight angle and day length.','يغير ميل محور الأرض ومدارها السنوي زاوية الأشعة وطول النهار.'],
 ['How does energy per unit area change when rays carrying equal energy strike more directly?','كيف تتغير الطاقة لكل وحدة مساحة عندما تسقط أشعة متساوية الطاقة بشكل أكثر عمودية؟',['Increases','Does not increase unless distance changes','Decreases','Both hemispheres necessarily get equal energy'],['تزداد','لا تزداد ما لم تتغير المسافة','تنخفض','يتلقى نصفا الكرة طاقة متساوية حتماً'],'Direct rays concentrate energy on a smaller area.','تركز الأشعة العمودية الطاقة على مساحة أصغر.'],
 ['When it is summer in the Northern Hemisphere, what season is it in the Southern Hemisphere?','عندما يكون الصيف في نصف الكرة الشمالي، ما الفصل في الجنوبي؟',['Winter','Summer because Earth is closer to the Sun','Autumn because angle is irrelevant','Summer'],['الشتاء','الصيف لأن الأرض أقرب للشمس','الخريف لأن الزاوية غير مهمة','الصيف'],'The hemispheres have opposite seasons.','الفصول في نصفي الكرة متعاكسة.'],
 ['If other conditions are equal, how does a longer day affect solar energy received by a surface?','إذا تساوت الظروف الأخرى، كيف يؤثر طول النهار في الطاقة الشمسية التي يتلقاها السطح؟',['Increases it','Distance to the Sun is the only condition','Decreases it','It must be the same in the other hemisphere'],['يزيدها','المسافة إلى الشمس هي الشرط الوحيد','يقللها','تتساوى حتماً في النصف الآخر'],'A longer day allows more time to receive solar energy.','يتيح النهار الأطول وقتاً أكبر لتلقي الطاقة الشمسية.'],
 ['When sunlight spreads over a wider area, what happens to energy per unit area?','عندما تنتشر أشعة الشمس على مساحة أوسع، ماذا يحدث للطاقة لكل وحدة مساحة؟',['Decreases','Only the orbit determines it','Increases','It is equal everywhere'],['تنخفض','يحددها المدار وحده','تزداد','تتساوى في كل مكان'],'Same energy spread over more area means less energy per area.','توزيع الطاقة نفسها على مساحة أكبر يقلل الطاقة لكل وحدة مساحة.'],
 ['Which event is associated with approximately equal day and night lengths?','ما الحدث المرتبط بتساوي طول الليل والنهار تقريباً؟',['Equinox','Being closest to the Sun','Rays always striking directly at two places','Summer everywhere'],['الاعتدال','أقرب نقطة إلى الشمس','سقوط الأشعة عمودياً في مكانين دائماً','الصيف في كل مكان'],'An equinox has approximately equal day and night.','في الاعتدال يتساوى الليل والنهار تقريباً.'],
 ['What primarily explains seasonal differences on Earth?','ما التفسير الرئيس لاختلاف الفصول على الأرض؟',['Axial tilt and revolution','Distance to the Sun alone','Only daily rotation','Same season in all regions'],['ميل المحور والدوران حول الشمس','المسافة إلى الشمس وحدها','الدوران اليومي فقط','الفصل نفسه في كل المناطق'],'Axial tilt and revolution account for the changes.','يفسر ميل المحور والدوران حول الشمس هذه التغيرات.'],
 ['A flashlight held at an angle spreads light over a larger area. What happens to energy per unit area?','عند إمالة مصباح يدوي ينتشر الضوء على مساحة أكبر. ماذا يحدث للطاقة لكل وحدة مساحة؟',['Decreases','The flashlight must always be very close','Increases','Angle has no effect'],['تنخفض','يجب أن يكون المصباح قريباً جداً دائماً','تزداد','لا تأثير للزاوية'],'The same beam is spread over more area.','تنتشر الحزمة نفسها على مساحة أكبر.'],
 ['If it is summer in the Southern Hemisphere, what season is it in the Northern Hemisphere?','إذا كان الصيف في نصف الكرة الجنوبي، فما الفصل في الشمالي؟',['Winter','Summer because of closeness','Spring because rays arrive the same way','Summer'],['الشتاء','الصيف بسبب القرب','الربيع لأن الأشعة تصل بالطريقة نفسها','الصيف'],'The two hemispheres have opposite seasons.','الفصول في نصفي الكرة متعاكسة.'],
 ['What effect do longer summer days contribute to?','ما الأثر الذي يساهم فيه طول النهار صيفاً؟',['The surface receives solar energy for longer','Moving closer to the Sun','Less illumination','Summer in both hemispheres'],['يتلقى السطح الطاقة الشمسية مدة أطول','الاقتراب من الشمس','إضاءة أقل','الصيف في نصفي الكرة'],'Longer daytime increases the time of illumination.','يطيل النهار زمن الإضاءة.'],
 ['Equal-power light illuminates two surfaces. How is the energy density in the smaller spot?','يضيء ضوء متساوي القدرة سطحين. كيف تكون كثافة الطاقة في بقعة الضوء الأصغر؟',['Greater','Cannot tell unless distance is the same','Smaller','Always equal by hemisphere'],['أكبر','لا يمكن تحديدها إلا إذا تساوت المسافة','أصغر','متساوية دائماً حسب نصف الكرة'],'Equal power concentrated onto less area gives greater energy density.','تركيز القدرة نفسها على مساحة أصغر يزيد كثافة الطاقة.']
]};
for(const [t,rows] of Object.entries(sci8))rows.forEach((r,i)=>addQ8(+t,i,...r));
const social8={
9:[
 ['“Trees provide shade, improve air and shelter living things. Therefore, urban trees should be protected.” What is the main idea?','«توفر الأشجار الظل وتحسن الهواء وتؤوي الكائنات الحية. لذلك ينبغي حماية أشجار المدن.» ما الفكرة الرئيسة؟',['Urban trees should be protected.','Trees','Trees provide shade.','There are no trees in cities.'],['ينبغي حماية أشجار المدن.','الأشجار','توفر الأشجار الظل.','لا توجد أشجار في المدن.'],'The benefits support the conclusion that trees should be protected.','تدعم الفوائد استنتاج ضرورة حماية الأشجار.'],
 ['“Ece takes a short walk every evening. She feels more energetic afterward.” What is the topic?','«تتمشى إجه كل مساء مسافة قصيرة، وتشعر بعدها بالنشاط.» ما الموضوع؟',['Ece’s walking habit','Walking always energises everyone.','The length of the evening','Ece is a professional athlete.'],['عادة المشي لدى إجه','المشي ينشط الجميع دائماً.','طول المساء','إجه رياضية محترفة.'],'The passage describes one person’s habit, not a universal claim.','يصف النص عادة شخص واحد ولا يقدم حكماً عاماً.'],
 ['“Cycling can ease transportation. It also provides regular physical activity.” Which is a supporting detail?','«قد يسهل ركوب الدراجة التنقل. ويوفر أيضاً نشاطاً بدنياً منتظماً.» ما الفكرة الداعمة؟',['It provides regular physical activity.','Cycling','Cycling is beneficial.','Everyone must cycle.'],['يوفر نشاطاً بدنياً منتظماً.','ركوب الدراجة','ركوب الدراجة مفيد.','يجب على الجميع ركوب الدراجة.'],'Regular activity is a supporting benefit.','النشاط المنتظم فائدة داعمة.'],
 ['“Ali was walking carefully on the snow-covered road.” What can definitely be inferred?','«كان علي يمشي بحذر على الطريق المغطى بالثلج.» ما الذي يمكن استنتاجه يقيناً؟',['The road is covered with snow.','The topic is all winter sports.','Ali walks every day.','Ali definitely slipped and fell.'],['الطريق مغطى بالثلج.','موضوع النص كل الرياضات الشتوية.','علي يمشي يومياً.','انزلق علي وسقط حتماً.'],'Only the snow-covered road is supported directly by the text.','يدعم النص مباشرة وجود الثلج على الطريق فقط.'],
 ['“Students who review regularly may remember more easily. Short breaks also help them concentrate.” What is the main idea?','«قد يتذكر الطلاب الذين يراجعون بانتظام المعلومات بسهولة أكبر. وتساعدهم الاستراحات القصيرة على التركيز.» ما الفكرة الرئيسة؟',['Planned study can support learning.','Students','Taking short breaks','A student who never reviews cannot pass.'],['قد تدعم الدراسة المنظمة التعلم.','الطلاب','أخذ استراحات قصيرة','من لا يراجع لا يستطيع النجاح.'],'Both examples support organised study.','يدعم المثالان الدراسة المنظمة.'],
 ['“Observing birds in the school garden helps children learn about their environment.” What is the topic?','«تساعد مراقبة الطيور في حديقة المدرسة الأطفال على التعرف إلى بيئتهم.» ما الموضوع؟',['Bird observation in the school garden','All students must love birds.','The children’s ages','All birds migrate.'],['مراقبة الطيور في حديقة المدرسة','يجب أن يحب جميع الطلاب الطيور.','أعمار الأطفال','كل الطيور مهاجرة.'],'The subject is bird observation in the garden.','الموضوع هو مراقبة الطيور في الحديقة.'],
 ['“Saving water is important. Turning off taps and repairing leaks are ways to do so.” What is the main idea?','«ترشيد الماء مهم. إغلاق الصنابير وإصلاح التسربات من طرق ذلك.» ما الفكرة الرئيسة؟',['Saving water is important.','Water','Turning off the tap','Water will never run out.'],['ترشيد الماء مهم.','الماء','إغلاق الصنبور','لن ينفد الماء أبداً.'],'The actions support the importance of conserving water.','تدعم الأفعال أهمية ترشيد الماء.'],
 ['“Mert went to the library and completed his research.” What is the topic?','«ذهب مرت إلى المكتبة وأكمل بحثه.» ما الموضوع؟',['Mert’s research','Libraries should be mandatory.','The length of the trip','Mert goes to the library every week.'],['بحث مرت','يجب أن تكون المكتبات إلزامية.','مدة الرحلة','يذهب مرت إلى المكتبة أسبوعياً.'],'The sentence is about Mert completing his research.','تتحدث الجملة عن إكمال مرت بحثه.'],
 ['“Sports support physical health. For example, regular swimming helps muscles work.” Which is a supporting detail?','«تدعم الرياضة الصحة البدنية. مثلاً تساعد السباحة المنتظمة العضلات على العمل.» ما الفكرة الداعمة؟',['Swimming helps muscles work.','Sports','Sports support health.','Only swimmers are healthy.'],['تساعد السباحة العضلات على العمل.','الرياضة','تدعم الرياضة الصحة.','السباحون وحدهم أصحاء.'],'Swimming is an example supporting the main idea.','السباحة مثال يدعم الفكرة الرئيسة.'],
 ['“Ayşe missed the bus and waited for the next one.” What follows from the passage?','«فاتت عائشة الحافلة فانتظرت الرحلة التالية.» ماذا نستنتج من النص؟',['Ayşe waited for the next bus.','The topic is all public transport.','Ayşe misses the bus every day.','Ayşe was definitely late for an exam.'],['انتظرت عائشة الحافلة التالية.','الموضوع جميع وسائل النقل العام.','تفوت عائشة الحافلة يومياً.','تأخرت عائشة عن امتحان حتماً.'],'Only waiting for the next bus is explicitly supported.','يدعم النص صراحة انتظار الحافلة التالية فقط.'],
 ['“Recycling makes use of waste and helps preserve resources.” What is the main idea?','«تستفيد إعادة التدوير من النفايات وتساعد في حفظ الموارد.» ما الفكرة الرئيسة؟',['Recycling helps conserve resources.','Waste','Types of waste','No waste remains in the world.'],['تساعد إعادة التدوير في حفظ الموارد.','النفايات','أنواع النفايات','لا تبقى أي نفايات في العالم.'],'The central message is the conservation benefit of recycling.','الرسالة الأساسية هي فائدة إعادة التدوير في حفظ الموارد.']
],
10:[
 ['In “Yüzmek sağlığa yararlıdır”, classify the Turkish word “yüzmek”.','في «Yüzmek sağlığa yararlıdır»، ما نوع الكلمة التركية “yüzmek”؟',['Verbal noun','Finite verb','Participle','Adverbial participle'],['اسم مشتق من فعل','فعل مصرف','صفة مشتقة من فعل','ظرف مشتق من فعل'],'Yüzmek names the action of swimming.','تسمّي Yüzmek فعل السباحة.'],
 ['In “Gülen çocuk yanıma geldi”, classify “Gülen”.','في «Gülen çocuk yanıma geldi»، ما نوع “Gülen”؟',['Participle','Verbal noun','Finite verb','Adverbial participle'],['صفة مشتقة من فعل','اسم مشتق من فعل','فعل مصرف','ظرف مشتق من فعل'],'Gülen describes the child.','تصف Gülen الطفل.'],
 ['In “Koşarak okula gittim”, classify “Koşarak”.','في «Koşarak okula gittim»، ما نوع “Koşarak”؟',['Adverbial participle','Verbal noun','Participle','Finite verb'],['ظرف مشتق من فعل','اسم مشتق من فعل','صفة مشتقة من فعل','فعل مصرف'],'Koşarak tells how the person went.','توضح Koşarak كيف ذهب الشخص.'],
 ['In “Şarkı söylemek beni mutlu ediyor”, classify “Söylemek”.','في «Şarkı söylemek beni mutlu ediyor»، ما نوع “Söylemek”؟',['Verbal noun','Finite verb','Participle','Adverbial participle'],['اسم مشتق من فعل','فعل مصرف','صفة مشتقة من فعل','ظرف مشتق من فعل'],'Söylemek names the action.','تسمّي Söylemek الفعل.'],
 ['In “Bitince haber ver”, classify “Bitince”.','في «Bitince haber ver»، ما نوع “Bitince”؟',['Adverbial participle','Verbal noun','Participle','Finite verb'],['ظرف مشتق من فعل','اسم مشتق من فعل','صفة مشتقة من فعل','فعل مصرف'],'Bitince tells when to give notice.','توضح Bitince متى يجب الإخبار.'],
 ['In “Yapılacak işler listede”, classify “Yapılacak”.','في «Yapılacak işler listede»، ما نوع “Yapılacak”؟',['Participle','Verbal noun','Finite verb','Adverbial participle'],['صفة مشتقة من فعل','اسم مشتق من فعل','فعل مصرف','ظرف مشتق من فعل'],'Yapılacak describes işler (tasks).','تصف Yapılacak كلمة işler (المهام).'],
 ['In “Yazmak düşünmemi kolaylaştırır”, classify “Yazmak”.','في «Yazmak düşünmemi kolaylaştırır»، ما نوع “Yazmak”؟',['Verbal noun','Finite verb','Participle','Adverbial participle'],['اسم مشتق من فعل','فعل مصرف','صفة مشتقة من فعل','ظرف مشتق من فعل'],'Yazmak names the action of writing.','تسمّي Yazmak فعل الكتابة.'],
 ['In “Solmuş çiçekleri topladık”, classify “Solmuş”.','في «Solmuş çiçekleri topladık»، ما نوع “Solmuş”؟',['Participle','Verbal noun','Finite verb','Adverbial participle'],['صفة مشتقة من فعل','اسم مشتق من فعل','فعل مصرف','ظرف مشتق من فعل'],'Solmuş describes the flowers.','تصف Solmuş الزهور.'],
 ['In “Gülerek konuştu”, classify “Gülerek”.','في «Gülerek konuştu»، ما نوع “Gülerek”؟',['Adverbial participle','Verbal noun','Participle','Finite verb'],['ظرف مشتق من فعل','اسم مشتق من فعل','صفة مشتقة من فعل','فعل مصرف'],'Gülerek tells how the person spoke.','توضح Gülerek كيف تحدث الشخص.'],
 ['In “Okuma alışkanlığı kazandı”, classify “Okuma”.','في «Okuma alışkanlığı kazandı»، ما نوع “Okuma”؟',['Verbal noun','Finite verb','Participle','Adverbial participle'],['اسم مشتق من فعل','فعل مصرف','صفة مشتقة من فعل','ظرف مشتق من فعل'],'Okuma names reading as an action.','تسمّي Okuma فعل القراءة.'],
 ['In “Otururken kitabı okudu”, classify “Otururken”.','في «Otururken kitabı okudu»، ما نوع “Otururken”؟',['Adverbial participle','Verbal noun','Participle','Finite verb'],['ظرف مشتق من فعل','اسم مشتق من فعل','صفة مشتقة من فعل','فعل مصرف'],'Otururken tells when the person read.','توضح Otururken متى قرأ الشخص.']
],
11:[
 ['Which event happened first?','أي الأحداث وقع أولاً؟',['Arrival in Samsun','Sivas Congress','Amasya Circular','Erzurum Congress'],['الوصول إلى سامسون','مؤتمر سيواس','بيان أماسيا','مؤتمر أرضروم'],'Mustafa Kemal arrived in Samsun on 19 May 1919, before the other events.','وصل مصطفى كمال إلى سامسون في 19 مايو 1919 قبل الأحداث الأخرى.'],
 ['The Amasya Circular linked liberation to the nation’s determination and decision. Which concept is emphasised?','ربط بيان أماسيا التحرير بعزم الأمة وقرارها. أي مفهوم يؤكد؟',['National will','Chronology','Decision-making power of foreign states','Only regional participation'],['الإرادة الوطنية','التسلسل الزمني','سلطة القرار للدول الأجنبية','المشاركة الإقليمية فقط'],'The nation’s decision is central to national will.','قرار الأمة هو جوهر الإرادة الوطنية.'],
 ['Which congress convened regionally but adopted national decisions?','أي مؤتمر عُقد إقليمياً واتخذ قرارات وطنية؟',['Erzurum Congress','Amasya Circular','Arrival in Samsun','Sivas Congress'],['مؤتمر أرضروم','بيان أماسيا','الوصول إلى سامسون','مؤتمر سيواس'],'Erzurum had a regional meeting but national decisions.','كانت مشاركة أرضروم إقليمية وقراراته وطنية.'],
 ['Which development occurred after the Erzurum Congress?','أي تطور وقع بعد مؤتمر أرضروم؟',['Sivas Congress','Arrival in Samsun','Amasya Circular','Havza Circular'],['مؤتمر سيواس','الوصول إلى سامسون','بيان أماسيا','بيان هافزا'],'Sivas followed Erzurum in 1919.','جاء سيواس بعد أرضروم في 1919.'],
 ['What was the purpose of uniting national associations at Sivas?','ما هدف توحيد الجمعيات الوطنية في سيواس؟',['To conduct the struggle under a common organisation','To determine the date of June','To leave decisions to foreign states','To limit resistance to one province'],['إدارة النضال تحت تنظيم مشترك','تحديد تاريخ شهر يونيو','ترك القرارات للدول الأجنبية','حصر المقاومة في ولاية واحدة'],'Unification strengthens coordinated national struggle.','يعزز التوحيد النضال الوطني المنظم.'],
 ['In which year was the Amasya Circular issued?','في أي سنة صدر بيان أماسيا؟',null,null,'The Amasya Circular was issued in 1919.','صدر بيان أماسيا عام 1919.'],
 ['Which chronological order is correct?','أي ترتيب زمني صحيح؟',['Samsun, Amasya, Erzurum, Sivas','Sivas, Erzurum, Amasya, Samsun','Erzurum, Samsun, Sivas, Amasya','Amasya, Sivas, Samsun, Erzurum'],['سامسون، أماسيا، أرضروم، سيواس','سيواس، أرضروم، أماسيا، سامسون','أرضروم، سامسون، سيواس، أماسيا','أماسيا، سيواس، سامسون، أرضروم'],'These events happened in May, June, July and September 1919.','وقعت هذه الأحداث في مايو ويونيو ويوليو وسبتمبر 1919.'],
 ['What does national sovereignty mean?','ماذا تعني السيادة الوطنية؟',['The power to govern rests with the nation','The chronological order of an event','Decisions belong only to foreign powers','A congress has regional participation'],['تستند سلطة الحكم إلى الأمة','الترتيب الزمني لحدث','القرار للدول الأجنبية وحدها','مشاركة إقليمية في مؤتمر'],'Sovereignty means governing authority belongs to the nation.','تعني السيادة أن سلطة الحكم للأمة.'],
 ['Which congress had national scope?','أي مؤتمر كان ذا نطاق وطني؟',['Sivas Congress','Havza Circular','Amasya Circular','Erzurum Congress'],['مؤتمر سيواس','بيان هافزا','بيان أماسيا','مؤتمر أرضروم'],'Sivas was a congress of national scope.','كان مؤتمر سيواس ذا نطاق وطني.'],
 ['Which congress began after the Amasya Circular?','أي مؤتمر بدأ بعد بيان أماسيا؟',['Erzurum Congress','Arrival in Samsun','Havza Circular','Sivas Congress immediately'],['مؤتمر أرضروم','الوصول إلى سامسون','بيان هافزا','مؤتمر سيواس مباشرة'],'Erzurum followed Amasya before Sivas.','جاء أرضروم بعد أماسيا وقبل سيواس.'],
 ['Which idea is strengthened by uniting national associations?','ما الفكرة التي يعززها توحيد الجمعيات الوطنية؟',['Joint organised struggle','A discontinuity between dates','Leaving independence to foreign will','Each association staying in its own region'],['النضال المشترك المنظم','انقطاع بين التواريخ','ترك الاستقلال للإرادة الأجنبية','بقاء كل جمعية في منطقتها فقط'],'Uniting associations strengthens organised cooperation.','يعزز توحيد الجمعيات التعاون المنظم.']
]};
for(const [t,rows] of Object.entries(social8))rows.forEach((r,i)=>addQ8(+t,i,...r));
// English is itself the learning target. Preserve the English answer choices in Arabic mode.
const englishAr8=[
 ['أي جملة تمثل دعوة؟','The invitation asks someone to come over.','الدعوة تطلب من شخص أن يأتي للزيارة.'],
 ['اقرأ الحوار الإنجليزي. ماذا يفعل B؟','“Sure, I’d love to” accepts the invitation.','عبارة “Sure, I’d love to” تقبل الدعوة.'],
 ['أي رد إنجليزي يُعدّ رفضاً مهذباً؟','A polite refusal can include a reason.','يمكن أن يتضمن الرفض المهذب سبباً.'],
 ['أكمل الصيغة الإنجليزية: How about ___ football?','After “How about”, use the -ing form.','بعد “How about” نستخدم الصيغة المنتهية بـ-ing.'],
 ['اقرأ الحوار الإنجليزي. ماذا يفعل B؟','The reply after “but” gives a reason to refuse.','الرد بعد “but” يقدم سبباً للرفض.'],
 ['أي جملة تقدم سبباً للرفض؟','Having to finish homework is a reason.','وجوب إنهاء الواجب سبب للرفض.'],
 ['أي جملة تمثل دعوة إلى نزهة؟','“Would you like to” suggests an activity.','تستخدم “Would you like to” لاقتراح نشاط.'],
 ['اقرأ الحوار الإنجليزي. ماذا يفعل B؟','“That sounds great!” accepts.','“That sounds great!” تعبر عن القبول.'],
 ['دعاك صديق ولكن عليك الدراسة. أي رد مهذب؟','A refusal with an explanation is polite.','الرفض مع توضيح السبب مهذب.'],
 ['أكمل الصيغة الإنجليزية: Would you like to ___ tennis?','After “would you like to”, use the base verb.','بعد “would you like to” استخدم صيغة الفعل الأساسية.'],
 ['اقرأ الحوار الإنجليزي. ماذا يفعل B؟','“Sorry” and “maybe next time” indicate a polite refusal.','تشير “Sorry” و“maybe next time” إلى رفض مهذب.']
];
bank[12].items.forEach((q,i)=>addQ8(12,i,q.q,q.q+' — '+englishAr8[i][0],null,null,englishAr8[i][1],englishAr8[i][2]));
const skillName8=(t,i,lang)=>localizedLessons8[t][i+1][lang==='ar'?1:0];
const topicRule8=(t,lang)=>localizedLessons8[t][0][lang==='ar'?1:0];
const lessonExample8=(t,i,lang)=>localizedLessons8[t][i+1][lang==='ar'?5:4];
function initLocalContent8(){
 bank.forEach((t,i)=>{
  const m=topicMeta8[i],data=localizedLessons8[i];
  langPair(t.name,m[0],m[1]);langPair(t.unit,m[2],m[3]);langPair(t.desc,m[4],m[5]);
  for(const k of [t.rule,t.reading.intro,t.reading.recap])langPair(k,...data[0]);
  t.hints.forEach((h,j)=>{const l=data[j+1],s=t.reading.sections[j];langPair(h.name,l[0],l[1]);for(let v of [h.s,s.text,s.tip])langPair(v,l[2],l[3]);langPair(s.example,l[4],l[5]);});
  t.items.forEach((q,j)=>{
   const loc=qLocale8[i][j],skill=(q.primarySkill||q.focusMap?.[1]||1)-1;
   if(!loc)return;
   const explanationEn=loc.en.why||data[skill+1][2],explanationAr=loc.ar.why||data[skill+1][3];
   const skillEn=skillName8(i,skill,'en'),skillAr=skillName8(i,skill,'ar');
   q.steps.forEach((s,k)=>{
    // The original detailed narration remains available in Turkish; this is a concise accurate localized explanation.
    const en=k===0?'Identify the idea: '+skillEn+'.':k===1?explanationEn:'Correct answer: '+loc.en.opts[0]+'.';
    const ar=k===0?'حدّد الفكرة: '+skillAr+'.':k===1?explanationAr:'الإجابة الصحيحة: '+loc.ar.opts[0]+'.';
    langPair(s.s,en,ar);
    // Formulas are intentionally preserved unless they are prose.
    if(i>=6&&i<=12){langPair(s.f,k===0?skillEn:k===1?explanationEn:loc.en.opts[0],k===0?skillAr:k===1?explanationAr:loc.ar.opts[0]);}
    else if(/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(s.f)&&i!==1&&i!==5){
     langPair(s.f,s.f.replace('Mavi','Blue').replace('Sonuç','Result'),s.f.replace('Mavi','أزرق').replace('Sonuç','الناتج'));
    }
   });
  });
 });
}
initLocalContent8();
