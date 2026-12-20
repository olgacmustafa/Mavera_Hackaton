'use strict';
const GAME_META={
 snake:{name:'Matematik Yılanı',icon:'gamepad-2',subject:'Matematik',desc:'Doğru sayıya ulaş, yılanını büyüt. Dört işlem pratiği yap.',color:'green'},
 match:{name:'Kavram Eşleştirme',icon:'layers',subject:'Fen • Türkçe • İnkılap',desc:'Kavramları doğru açıklamalarla birleştir.',color:'blue'},
 memory:{name:'Kelime Hafızası',icon:'brain-circuit',subject:'İngilizce',desc:'Eş kartları bul, kelimelerin anlamlarını hatırla.',color:'purple'},
 maze:{name:'Bilgi Labirenti',icon:'target',subject:'5 ders',desc:'Soruları çözerek kapıları aç ve çıkışa ulaş.',color:'amber'}
};
const GAME_LEVELS=[
 {label:'Başlangıç',snake:5,match:4,memory:4,maze:3,tick:320,obstacles:0},
 {label:'Orta',snake:7,match:5,memory:5,maze:4,tick:240,obstacles:5},
 {label:'İleri',snake:10,match:6,memory:6,maze:5,tick:175,obstacles:10}
];
const shuffleGame=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const GDECKS={
 snake:[['Toplama',0],['Çıkarma',1],['Çarpma ve bölme',2],['Karışık dört işlem',3]],
 match:[['DNA ve genetik kod',0],['Basınç',1],['Fiilimsiler',2],['Millî Mücadele',3]],
 memory:[['Davet ve yanıtlar',0],['Arkadaşlık kelimeleri',1]],
 maze:[['Karışık dersler',-1]]
};
function arithmeticQuestion(a,op,b){
 const n=op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:a/b,f=op==='+'?1:op==='−'?2:3;
 const t=grade17()===8?13:allTopics().find(i=>bank[i].practice),q=a+' '+op+' '+b+' = ?',rule=bank[t].hints[f-1].s;
 const candidates=[n+1,Math.max(0,n-1),n+3,Math.max(0,n-3),n+5];const wrong=[...new Set(candidates.filter(v=>v!==n))].slice(0,3);
 return {key:'arit-'+a+op+b,t,q,opts:[n,...wrong].map(String),focusMap:[0,f,f,f],steps:[{title:'İşlemi belirle',s:rule,f:q},{title:'Hesapla',s:a+' '+op+' '+b+' = '+n,f:String(n)},{title:'Kontrol et',s:'Doğru sonuç '+n+'.',f:String(n)}]};
}
const pairDecks=[
 {t:6,p:[['DNA','Kalıtsal bilgiyi taşıyan molekül',1],['Gen','DNA’nın belirli bir bölümü',1],['Kromozom','Paketlenmiş DNA ve protein',1],['Adenin','Timin ile eşleşen baz',2],['Guanin','Sitozin ile eşleşen baz',2],['Mutasyon','DNA dizisinde değişim',3]]},
 {t:7,p:[['Katı basıncı','Kuvvet / yüzey alanı',1],['Geniş taban','Aynı kuvvette daha az basınç',1],['Derinlik artışı','Sıvı basıncını artırır',2],['Yoğunluk artışı','Aynı derinlikte basıncı artırır',3],['Basınç birimi','Pascal (Pa)',1],['Dar taban','Aynı kuvvette daha çok basınç',1]]},
 {t:10,p:[['Okumak','-mak ekiyle isim-fiil',1],['Gelen öğrenci','-en ekiyle sıfat-fiil',2],['Koşarak geldi','-arak ekiyle zarf-fiil',3],['Gülüş','-üş ekiyle isim-fiil',1],['Okunacak kitap','-acak ekiyle sıfat-fiil',2],['Gülünce sevindi','-ünce ekiyle zarf-fiil',3]]},
 {t:11,p:[['19 Mayıs 1919','Samsun’a çıkış',1],['Amasya Genelgesi','Milletin kararlılığı ve bağımsızlık',2],['Erzurum Kongresi','Bölgesel toplanış, millî kararlar',3],['Sivas Kongresi','Millî cemiyetlerin birleştirilmesi',3],['23 Nisan 1920','TBMM’nin açılması',1],['Millî irade','Yönetimde milletin söz sahibi olması',2]]}
];
const memoryDecks=[
 {t:12,p:[['Would you like to…?','… ister misin?',1],['Sure!','Elbette!',2],['Sorry, I can’t.','Üzgünüm, yapamam.',3],['I’d love to.','Çok isterim.',2],['How about…?','… yapmaya ne dersin?',1],['Maybe next time.','Belki bir dahaki sefere.',3]]},
 {t:12,p:[['Invite','Davet etmek',1],['Accept','Kabul etmek',2],['Refuse','Reddetmek',3],['Excuse','Mazeret',3],['Invitation','Davet',1],['Agree','Aynı fikirde olmak',2]]}
];
function pairQuestion(pack,idx,kind){
 const [left,right,f]=pack.p[idx],wrong=pack.p.filter((_,i)=>i!==idx).map(x=>x[1]);
 return {key:kind+'-'+pack.t+'-'+left,t:pack.t,q:(kind==='memory'?'“'+left+'” ne demektir?':'“'+left+'” için doğru eşleşme hangisi?'),left,right,opts:[right,...shuffleGame(wrong).slice(0,3)],focusMap:[0,f,f,f],steps:[{title:'Kavramı tanı',s:left,f:left},{title:'Eşini bul',s:left+' → '+right,f:right},{title:'Pekiştir',s:bank[pack.t].hints[f-1].s,f:right}]};
}
function generatedArithmetic(deck,level){
 const ints=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
 const set=new Map(),ops=deck===0?['+']:deck===1?['−']:deck===2?['×','÷']:['+','−','×','÷'];
 for(let i=0;i<100;i++){
  const op=ops[ints(0,ops.length-1)];let a,b;
  const max=grade17()===1?[5,8,10][level]:[20,60,120][level]||20;
  if(op==='+'){a=ints(2,max);b=ints(1,max)}
  else if(op==='−'){a=ints(3,max*2);b=ints(1,a-1)}
  else if(op==='×'){a=ints(2,[9,12,20][level]);b=ints(2,[9,12,16][level])}
  else{b=ints(2,[9,12,15][level]);a=b*ints(2,[9,14,20][level])}
  const q=arithmeticQuestion(a,op,b);set.set(q.key,q);
 }
 return [...set.values()];
}
function gameQuestions(kind,deck,level=0){
 if(kind==='snake'){
  const groups=[[[8,'+',7],[16,'+',9],[27,'+',15],[35,'+',18],[42,'+',29],[19,'+',6],[5,'+',8],[24,'+',37]],[[18,'−',9],[33,'−',14],[45,'−',17],[72,'−',29],[61,'−',18],[26,'−',8],[50,'−',16],[88,'−',28]],[[6,'×',4],[7,'×',8],[9,'×',3],[54,'÷',6],[48,'÷',8],[36,'÷',4],[8,'×',5],[63,'÷',7]]];
  const classic=grade17()===1?[]:(deck===3?groups.flat():groups[deck]||groups[0]).map(x=>arithmeticQuestion(...x));return [...new Map([...classic,...generatedArithmetic(deck,level)].map(q=>[q.key,q])).values()];
 }
 if(kind==='match'||kind==='memory'){
  const pack=grade17()===8?((kind==='match'?pairDecks:memoryDecks)[deck]||(kind==='match'?pairDecks:memoryDecks)[0]):{t:deck,p:bank[deck]?.pairs?.map((p,i)=>[p[0],p[1],Math.min(i+1,3)])||[]};
  return pack.p.map((_,i)=>pairQuestion(pack,i,kind));
 }
 const subject=subjects()[deck],ids=allTopics().filter(i=>deck===-1||bank[i].subject===subject);
 let rec=recommendationRows().map(r=>r.t).filter(t=>ids.includes(t));
 const ordered=[...new Set([...rec,...shuffleGame(ids)])];
 return ordered.flatMap(t=>bank[t].items.slice(1).map((q,i)=>({...q,t,key:'bank-'+t+'-'+(i+1)})));
}

function resetGameDecks17(){
 const g=grade17(),all=allTopics();
 GDECKS.snake=g===1?[['Toplama',0],['Çıkarma',1]]:[['Toplama',0],['Çıkarma',1],['Çarpma ve bölme',2],['Karışık dört işlem',3]];
 GDECKS.maze=[['Karışık dersler',-1],...subjects().map((s,i)=>[s,i])];
 if(g===8){
  GDECKS.match=[['DNA ve genetik kod',0],['Basınç',1],['Fiilimsiler',2],['Millî Mücadele',3]];
  GDECKS.memory=[['Davet ve yanıtlar',0],['Arkadaşlık kelimeleri',1]];
 }else{
  GDECKS.match=all.filter(i=>bank[i].pairs&&!bank[i].practice).map(i=>[bank[i].name,i]);
  const words=all.filter(i=>bank[i].subject==='İngilizce'&&bank[i].pairs);
  GDECKS.memory=(words.length?words:all.filter(i=>bank[i].subject==='Türkçe'&&bank[i].pairs)).map(i=>[bank[i].name,i]);
 }
 if(typeof gamePrefs11!=='undefined')for(const kind of Object.keys(GDECKS)){gamePrefs11[kind]={deck:GDECKS[kind][0]?.[1]??0,level:0}}
 GAME_META.maze.subject=subjects().length+' ders';
 GAME_META.match.subject='Sınıfa uygun kavramlar';
 GAME_META.memory.subject=g===1?'Türkçe':'İngilizce';
}
