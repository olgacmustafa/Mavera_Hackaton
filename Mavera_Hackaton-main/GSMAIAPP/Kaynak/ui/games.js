'use strict';
let gameSession=null,gameSeq=0;
const gameLedger=()=>state.games||(state.games={latest:{},totals:{}});
const gameRecords=()=>Object.values(gameLedger().latest);
const openGameEvidence=()=>gameRecords().filter(r=>r.choice!==0).sort((a,b)=>b.at-a.at);
const gameFind=id=>gameRecords().find(r=>r.id===id);
const evidenceQuestion=r=>r.game?r.gq:bank[r.t].items[r.i];
const evidenceRetry=r=>r.game?'gameRetry:'+r.id:'retry:'+r.id;
const gameTotals=kind=>gameLedger().totals[kind]||{answers:0,correct:0,points:0,rounds:0};
const gameStats=()=>Object.values(gameLedger().totals).reduce((a,v)=>({answers:a.answers+v.answers,correct:a.correct+v.correct,points:a.points+v.points,rounds:a.rounds+v.rounds}),{answers:0,correct:0,points:0,rounds:0});
function recordGame(s,q,n){
 const l=gameLedger(),k=s.kind+'|'+q.key,at=Date.now();
 const r={id:at*1000+(gameSeq++%1000),at,t:q.t,choice:n,focus:q.focusMap[n]||0,key:q.key,game:s.kind,deck:s.deck,level:s.level,via:'game',gq:{key:q.key,t:q.t,q:q.q,opts:q.opts,steps:q.steps,focusMap:q.focusMap,left:q.left,right:q.right}};
 l.latest[k]=r;
 // Preserve the newest 180 distinct game questions per student. Aggregate counts are kept independently.
 const values=Object.values(l.latest);if(values.length>180){values.sort((a,b)=>a.at-b.at);const a=values[0];delete l.latest[a.game+'|'+a.key]}
 const c=l.totals[s.kind]||(l.totals[s.kind]={answers:0,correct:0,points:0,rounds:0});
 c.answers++;s.answers++;s.roundAnswers++;if(n===0){c.correct++;c.points+=10;s.score+=10;s.roundScore+=10;s.correct++;s.streak++;s.bestStreak=Math.max(s.bestStreak,s.streak);s.roundBestStreak=Math.max(s.roundBestStreak,s.streak)}else{s.streak=0}
 s.last=r;state.last=q.t;save();return r
}
// Original local educational arcade: all gameplay, drawing and audio is on-device.
const gamePrefs11={snake:{deck:0,level:0},match:{deck:0,level:0},memory:{deck:0,level:0},maze:{deck:-1,level:0}};
function gameTile(kind){
 const previews={
  snake:'<div class="miniSnake"><i></i><i></i><i></i><i></i><b>12</b><b>15</b><b>18</b></div>',
  match:'<div class="miniMatch"><span>DNA</span><i></i><span>Genetik</span><span>Gen</span><i></i><span>Kalıtım</span></div>',
  memory:'<div class="miniMemory"><span>Hi!</span><span>?</span><span>?</span><span>Merhaba</span></div>',
  maze:'<div class="miniMaze"><span>●</span>'+Array.from({length:16},(_,i)=>'<i class="m'+i+'">'+(i===15?'★':'')+'</i>').join('')+'</div>'
 };
 return '<div class="gamePreview '+GAME_META[kind].color+'" aria-hidden="true"><div class="previewGlow"></div><div class="previewStage">'+previews[kind]+'</div><span class="previewSymbol">'+ic(GAME_META[kind].icon,25)+'</span></div>'
}
function gameLobby(){
 mount('games',6,'Oyunlarla öğren','Dört oyun • Bilgini pratikle güçlendir');
 const gs=gameStats(),rate=gs.answers?Math.round(gs.correct/gs.answers*100):0;
 el('page').innerHTML='<section class="gamesHero"><div class="gameHeroIntro"><span class="heroGameIcon">'+ic('gamepad-2',36)+'</span><div><div class="label">Oyun merkezi</div><h2>Bir sonraki seviyeye geç.</h2><p>Bir oyun ve zorluk seç. Turlar sen bitirene kadar otomatik devam eder.</p></div></div><div class="gameHeroStats"><div><b>'+gs.points+'</b><small>Toplam puan</small></div><div><b>'+gs.rounds+'</b><small>Tamamlanan tur</small></div><div><b>'+(gs.answers?rate+'%':'—')+'</b><small>Doğruluk</small></div></div></section><div class="section apart"><h2>Oyun kütüphanesi</h2><small>4 oyun</small></div><div class="gameGrid">'+Object.entries(GAME_META).map(([kind,t])=>{const prefs=gamePrefs11[kind],tot=gameTotals(kind),best=tot.bestScore||0;return '<article class="card gameTile">'+gameTile(kind)+'<div class="gameTileBody"><div class="apart"><span class="pill soft">'+esc(t.subject)+'</span><small>'+ic('award',15)+' '+best+' '+tr8('rekor')+'</small></div><h2>'+t.name+'</h2><p>'+t.desc+'</p><div class="gameConfig"><label class="gameLabel">Alıştırma seç<select id="deck-'+kind+'">'+GDECKS[kind].map(([label,val])=>'<option value="'+val+'" '+(prefs.deck===val?'selected':'')+'>'+esc(label)+'</option>').join('')+'</select></label><label class="gameLabel">Zorluk<select id="level-'+kind+'">'+GAME_LEVELS.map((l,i)=>'<option value="'+i+'" '+(prefs.level===i?'selected':'')+'>'+l.label+'</option>').join('')+'</select></label></div><div class="gameCardFoot"><span>'+ic('target',16)+' '+tot.correct+' '+tr8('Doğru')+'</span><button class="btn primary gamePlay" data-do="game:'+kind+'">'+ic('play',17)+' Oyna</button></div></div></article>'}).join('')+'</div><div class="card gap gameNote">'+ic('lightbulb')+' <div><b>Oyun puanların ayrı tutulur.</b><p class="minor">Bilgi hataları Sana özel ve Hata defteri bölümlerine eklenir. Hız, hareket ve kart çevirme hataları test puanını etkilemez.</p></div>'+btn('nav:8','Önerilerim','arrow-right')+'</div>'
}
// Every timeout, canvas loop and input handler is scoped to the active session.
function clearRound(s){
 s.loop?.stop();clearTimeout(s.timer);s.timer=null;s.nextAction=null;cancelAnimationFrame(s.frame||0);cancelAnimationFrame(s.linkFrame||0);
 window.removeEventListener('keydown',s.keyHandler);window.removeEventListener('blur',s.blurHandler);window.removeEventListener('resize',s.resizeHandler);s.resizeObserver?.disconnect();
 s.keyHandler=s.blurHandler=s.resizeHandler=null;s.frame=s.linkFrame=0;
}
function stopGame(){
 const s=gameSession;if(!s)return;
 s.live=false;clearRound(s);clearInterval(s.clock);gameSession=null;
}
function scheduleGame(s,fn,ms){
 clearTimeout(s.timer);s.nextAction=fn;s.nextRemaining=ms;s.nextDue=performance.now()+ms;
 if(!s.userPaused)s.timer=setTimeout(()=>{s.timer=null;s.nextAction=null;if(s.live&&!s.complete&&!s.userPaused)fn()},ms)
}
function gamePause(s){
 if(!s?.live||s.complete)return;
 s.userPaused=!s.userPaused;
 if(s.userPaused){
  s.pauseAt=performance.now();
  if(s.nextAction){s.nextRemaining=Math.max(0,s.nextDue-performance.now());clearTimeout(s.timer);s.timer=null}
 }else{
  s.started+=performance.now()-s.pauseAt;s.lastStep=performance.now();
  if(s.nextAction)scheduleGame(s,s.nextAction,s.nextRemaining)
 }
 el('gamePause').innerHTML=ic(s.userPaused?'play':'pause')+(s.userPaused?' Sürdür':' Duraklat');
 el('gamePause').setAttribute('aria-pressed',String(s.userPaused));
 el('gameLayout13').classList.toggle('isPaused13',s.userPaused);
 el('gamePaused13').hidden=!s.userPaused;
 if(el('gameAuto13'))el('gameAuto13').style.animationPlayState=s.userPaused?'paused':'running';
}
function roundQuestions(kind,d,lv,retry=null){
 const cfg=GAME_LEVELS[lv],pool=gameQuestions(kind,d,lv);
 if(!pool.length)return [];
 let questions=shuffleGame(pool);
 if(kind==='maze'){
  const unique=[],seen=new Set(),usedSubjects=new Set(),topics=[...new Set(pool.map(q=>q.t))];
  for(const t of topics){const sub=bank[t].subject;if(d===-1&&usedSubjects.has(sub))continue;const q=shuffleGame(pool.filter(q=>q.t===t))[0];unique.push(q);seen.add(q.key);usedSubjects.add(sub)}
  questions=[...unique,...shuffleGame(pool.filter(q=>!seen.has(q.key)))];
 }
 if(retry){const same=pool.find(q=>q.key===retry.key)||retry.gq;questions=[same,...questions.filter(q=>q.key!==same.key)]}
 questions=questions.slice(0,cfg[kind]);
 if(kind==='match')questions=questions.map(q=>({...q,opts:[q.right,...questions.filter(x=>x.key!==q.key).map(x=>x.right)],focusMap:[0,...questions.slice(1).map(()=>q.focusMap[1]||1)]}));
 return questions
}
function gameStart(kind,deck,retry=null,level=0){
 if(!GAME_META[kind])return gameLobby();
 const d=Number(deck),lv=Math.max(0,Math.min(2,Number(level)||0)),cfg=GAME_LEVELS[lv],questions=roundQuestions(kind,d,lv,retry);
 if(!questions.length)return toast('Bu alıştırma için soru bulunamadı.');
 gamePrefs11[kind]={deck:d,level:lv};
 mount('game',6,GAME_META[kind].name,GDECKS[kind].find(x=>x[1]===d)?.[0]||GAME_META[kind].subject);
 const s=gameSession={kind,deck:d,level:lv,cfg,live:true,questions,score:0,answers:0,correct:0,index:0,waiting:false,complete:false,last:null,streak:0,bestStreak:0,started:performance.now(),moves:0,crashes:0,round:1,roundAnswers:0,roundScore:0,roundBestStreak:0,completedRounds:0,userPaused:false};
 el('page').innerHTML='<div class="gameTop apart"><div class="line">'+btn('nav:6','Oyunlara dön','arrow-left')+'<span class="gameMode" data-no-translate>'+esc(tr8(cfg.label))+'</span></div><div class="gamePills"><span>'+ic('clock-3',17)+' <b id="gameClock">00:00</b></span><span>'+ic('sparkles',17)+' <b id="gameCombo">0</b> '+tr8('Seri')+'</span><span>'+ic('award',17)+' <b id="gameScore">0</b> '+tr8('puan')+'</span></div><div class="gameActions13" id="gameActions13"><button id="gamePause" data-do="gamePause" class="btn" aria-pressed="false">'+ic('pause')+' Duraklat</button>'+btn('gameEnd','Oyunu bitir','square','btn warn')+'</div></div><div class="gameRunProgress"><div><span>Tur <b id="gameRound">1</b> · '+tr8('Tur ilerlemesi')+'</span><b id="gameProgress">0 / '+questions.length+'</b></div><div class="meter"><i id="gameBar" style="width:0%"></i></div></div><div class="gamePauseNotice13" id="gamePaused13" hidden>'+ic('pause',20)+' Oyun duraklatıldı. Sürdür düğmesine basarak kaldığın yerden devam et.</div><div id="gameLayout13" class="gameLayout"><section class="card gameStage game-'+kind+'" id="gameStage"></section><section class="card gameSide" id="gameSide" tabindex="-1"></section></div>';
 window.MaveraRooms20?.dock('game');s.clock=setInterval(()=>updateClock(s),1000);launchRound(s,questions)
}
function launchRound(s,questions){
 if(!s.live||s.complete)return;
 clearRound(s);s.questions=questions;s.index=0;s.waiting=false;s.knowledge=false;s.roundAnswers=0;s.roundScore=0;s.roundBestStreak=0;s.moves=0;s.crashes=0;
 el('gameRound').textContent=s.round;updateGame(s);
 if(s.kind==='snake')snakeStart(s);else if(s.kind==='match')matchStart(s);else if(s.kind==='memory')memoryStart(s);else mazeStart(s)
}
function durationText(ms){const q=Math.max(0,Math.floor(ms/1000));return String(Math.floor(q/60)).padStart(2,'0')+':'+String(q%60).padStart(2,'0')}
function updateClock(s){if(s.live&&!s.complete&&!s.userPaused&&el('gameClock'))el('gameClock').textContent=durationText(performance.now()-s.started)}
function updateGame(s){
 if(!s.live)return;el('gameProgress').textContent=s.roundAnswers+' / '+s.questions.length;el('gameScore').textContent=s.score;el('gameCombo').textContent=s.streak;
 el('gameBar').style.width=(100*s.roundAnswers/Math.max(1,s.questions.length))+'%';
 const g=el('gameScore');g.classList.remove('popScore');void g.offsetWidth;g.classList.add('popScore')
}
function showPanel(s,focus=false){
 const p=el('gameSide');p.classList.remove('panelFlash');void p.offsetWidth;p.classList.add('panelFlash');
 if(focus&&window.innerWidth<960)p.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})
}
function questionPanel(s,header,extra='',options=false){
 const q=s.questions[s.index];
 el('gameSide').innerHTML='<div class="questionEyebrow">'+ic('target',17)+' '+esc(header)+'</div><h2>'+esc(q.q)+'</h2><p class="minor">'+esc(bank[q.t].name)+'</p>'+extra+(options?'<div class="gameAnswers">'+shuffleGame(q.opts.map((_,i)=>i)).map((i,k)=>'<button class="answer" data-do="gameAnswer:'+i+'"><span class="letter">'+String.fromCharCode(65+k)+'</span>'+esc(q.opts[i])+'</button>').join('')+'</div>':'')+'<details class="gameHint"><summary>'+ic('lightbulb',16)+' İpucu</summary><p>'+esc(bank[q.t].hints[(q.focusMap[1]||1)-1]?.s||bank[q.t].rule)+'</p></details>';
 showPanel(s,options)
}
function showGameAnswer(s,q,n){
 s.waiting=true;recordGame(s,q,n);updateGame(s);
 el('gameSide').innerHTML='<div class="answerVerdict '+(n?'wrong':'right')+'">'+ic(n?'circle-x':'circle-check',29)+'<div><strong>'+(n?'Yanıtı birlikte inceleyelim':'Doğru cevap!')+'</strong><small>'+(n?'Tekrar önerisi eklendi':'+10 puan · '+s.streak+' '+tr8('Seri'))+'</small></div></div><h2>'+esc(q.q)+'</h2><div class="gameFeedback '+(n?'wrong':'right')+'"><small>Yanıtın</small><b>'+esc(q.opts[n])+'</b>'+(n?'<small>Doğru yanıt</small><b>'+esc(q.opts[0])+'</b>':'')+'</div><p>'+esc(q.steps[1]?.s||q.steps[2]?.s||'')+'</p>'+(n?'<div class="gameHint"><b>'+esc(displayFocus(s.last))+'</b><p>'+esc(hintFor(s.last)?.s||bank[q.t].rule)+'</p></div>':'')+ '<div class="autoNext13"><span>'+ic('clock-3',16)+' Otomatik devam</span><div class="nextTrack13"><i id="gameAuto13" style="--auto-time:'+(n?2600:1050)+'ms"></i></div></div>';
 showPanel(s,true);scheduleGame(s,()=>gameNext(s),n?2600:1050)
}
function gameRoundFinish(s){
 if(!s.live||s.complete)return;
 clearRound(s);s.waiting=true;s.knowledge=false;s.completedRounds++;
 const c=gameLedger().totals[s.kind]||(gameLedger().totals[s.kind]={answers:0,correct:0,points:0,rounds:0});
 c.rounds++;c.bestScore=Math.max(c.bestScore||0,s.roundScore);c.bestStreak=Math.max(c.bestStreak||0,s.roundBestStreak);save();
 el('gameStage').innerHTML='<div class="roundSplash13"><div class="finishEmblem">'+ic('award',48)+'</div><h2>'+s.round+'. tur tamamlandı!</h2><p>+'+s.roundScore+' puan · Yeni tur hazırlanıyor</p><div class="nextTrack13"><i id="gameAuto13" style="--auto-time:1700ms"></i></div></div>';
 el('gameSide').innerHTML='<h2>Bir sonraki tur</h2><p>Yeni sorular ve yeni düzen otomatik geliyor. Bitirmek için üstteki Oyunu bitir düğmesini kullan.</p>';
 scheduleGame(s,()=>{s.round++;launchRound(s,roundQuestions(s.kind,s.deck,s.level))},1700)
}
function gameFinish(s){
 if(!s.live||s.complete)return;
 updateClock(s);s.complete=true;clearRound(s);clearInterval(s.clock);
 const percent=s.answers?Math.round(100*s.correct/s.answers):0;
 el('gameActions13')?.remove();el('gameLayout13').classList.remove('isPaused13');el('gamePaused13').hidden=true;
 el('gameStage').innerHTML='<div class="gameDone"><div class="finishEmblem">'+ic('award',54)+'</div><h1>Oyun bitti!</h1><p>'+esc(GAME_META[s.kind].name)+' · '+esc(s.cfg.label)+'</p><div class="scoreRing" style="--progress:'+percent+'%"><div><b>'+percent+'%</b><small>Doğruluk</small></div></div><div class="gameDoneStats"><div><b>'+s.score+'</b><small>Toplam puan</small></div><div><b>'+s.correct+' / '+s.answers+'</b><small>Doğru</small></div><div><b>'+s.bestStreak+'</b><small>En iyi seri</small></div><div><b>'+s.completedRounds+'</b><small>Tur</small></div></div><div class="wrap finishActions">'+btn('gameReplay','Tekrar oyna','refresh-cw','btn primary')+' '+btn('nav:6','Diğer oyunlar','arrow-right')+'</div></div>';
 el('gameSide').innerHTML='<h2>Çalışma önerin</h2><p>'+ (s.answers===s.correct?'Bu oturumda cevapladığın bilgi sorularını doğru yanıtladın.':'Yanlış cevapladığın bilgi soruları kişisel tekrar planına eklendi.')+'</p>'+btn('nav:8','Sana özel öğrenme','target','btn primary')+btn('nav:3','Hata defterini aç','notebook-pen')
}
const dirKeys={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0],w:[0,-1],s:[0,1],a:[-1,0],d:[1,0]};
function directionButtons(){return '<div class="gamePad" aria-label="Yön kontrolleri"><button data-do="move:up" aria-label="Yukarı">↑</button><button data-do="move:left" aria-label="Sol">←</button><button data-do="move:down" aria-label="Aşağı">↓</button><button data-do="move:right" aria-label="Sağ">→</button></div>'}
function bindMovement(s,move){
 s.move=move;
 s.keyHandler=e=>{
  if(!s.live||s.complete||e.altKey||e.ctrlKey||e.metaKey||['INPUT','SELECT','TEXTAREA'].includes(document.activeElement?.tagName))return;
  if(s.userPaused&&e.code!=='Space')return;const d=dirKeys[e.key]||dirKeys[e.key.toLowerCase()];if(d){e.preventDefault();move(...d)}
  else if(e.code==='Space'&&s.kind==='snake'&&!['BUTTON','INPUT','SELECT'].includes(document.activeElement?.tagName)){e.preventDefault();gamePause(s)}
 };
 window.addEventListener('keydown',s.keyHandler)
}
const eq=(a,b)=>a.x===b.x&&a.y===b.y;
function roundBox(ctx,x,y,w,h,color,r=9){ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()}
function canvasText(ctx,t,x,y,size=24,color='#e1f6ec'){ctx.fillStyle=color;ctx.font='800 '+size+'px Manrope, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(t,x,y)}
function gameBackdrop(g,w,h,a,b){const bg=g.createLinearGradient(0,0,w,h);bg.addColorStop(0,a);bg.addColorStop(1,b);g.fillStyle=bg;g.fillRect(0,0,w,h)}
/* Snake movement adapted from the included MIT-licensed Snake-Game-JS logic.
   A fixed-time simulation, smooth interpolation, hazards, and new targets form an original local game. */
function snakeStart(s){
 s.cols=12;s.rows=8;s.cell=56;s.dir=[1,0];s.nextDir=[1,0];s.paused=true;s.tick=s.cfg.tick;
 s.obstacles=[];const candidates=[];
 for(let y=1;y<s.rows-1;y++)for(let x=1;x<s.cols-1;x++)if((x+y)%2===0&&(y<3||y>5)&&x>1)candidates.push({x,y});
 s.obstacles=shuffleGame(candidates).slice(0,s.cfg.obstacles);snakeReset(s);
 el('gameStage').innerHTML='<div class="apart gameStageHead"><div><div class="label">Matematik Yılanı</div><h3 id="snakeQuestion">'+esc(s.questions[0].q)+'</h3><p class="minor" id="snakeStatus">Doğru sonucun bulunduğu sayıya ilerle.</p></div><span class="pill">Otomatik oyun</span></div><div class="canvasShell"><canvas class="gameCanvas" id="gameCanvas" width="672" height="448" role="img" aria-label="Yılan, engeller ve dört sayı seçeneği"></canvas><div class="canvasOverlay" id="snakeOverlay" hidden><span>'+ic('play',22)+'</span><strong>Hazır mısın?</strong><small>Doğru sayıya ulaş.</small></div></div><div class="gameMiniHud"><span><i class="hudDot jade"></i> Yılan <b id="snakeLength">3</b></span><span><i class="hudDot amber"></i> Hedefler <b>4</b></span><span><i class="hudDot violet"></i> Hareket <b id="snakeMoves">0</b></span></div><div class="apart gameControlRow"><small>Ok tuşları / WASD · Boşluk: duraklat</small>'+directionButtons()+'</div>';
 s.ctx=el('gameCanvas').getContext('2d');snakeFoods(s);
 bindMovement(s,(x,y)=>{if(s.waiting||s.complete||s.userPaused)return;if(x===-s.dir[0]&&y===-s.dir[1])return;s.nextDir=[x,y]});
 s.blurHandler=()=>{if(s.live&&!s.complete&&!s.userPaused)gamePause(s)};window.addEventListener('blur',s.blurHandler);
 s.lastStep=performance.now();s.previous=s.body.map(b=>({...b}));
 function animate(now){
  if(!s.live||s.complete)return;
  if(!s.userPaused&&!s.paused&&!s.waiting&&now-s.lastStep>=s.tick){s.lastStep=now;snakeStep(s)}
  snakeRender(s,now);s.frame=requestAnimationFrame(animate)
 }
 s.frame=requestAnimationFrame(animate);snakeLabels(s,'Oyun başlıyor…');scheduleGame(s,()=>{s.paused=false;s.lastStep=performance.now();snakeLabels(s,'Doğru sayıya ilerle.')},850);questionPanel(s,'Hedef 1','<p>Doğru sonucun bulunduğu hedefe yönel. Engeller bilgi puanını değiştirmez.</p>')
}
function snakeReset(s){s.body=[{x:3,y:4},{x:2,y:4},{x:1,y:4}];s.previous=s.body.map(b=>({...b}));s.dir=[1,0];s.nextDir=[1,0]}
function snakeStep(s){
 if(!s.live||s.userPaused||s.paused||s.waiting||s.complete)return;
 s.dir=s.nextDir.slice();const h=s.body[0],head={x:(h.x+s.dir[0]+s.cols)%s.cols,y:(h.y+s.dir[1]+s.rows)%s.rows};
 const hit=s.foods.find(f=>eq(f,head)),growing=hit?.n===0;
 if(s.obstacles.some(b=>eq(b,head))||s.body.slice(0,growing?s.body.length:-1).some(b=>eq(b,head))){
  s.crashes++;snakeReset(s);s.paused=true;snakeFoods(s);snakeLabels(s,'Çarpışma! Yeniden başlıyor. Puanın korunuyor.');scheduleGame(s,()=>{s.paused=false;s.lastStep=performance.now();snakeLabels(s,'Doğru sayıya ilerle.')},1100);return
 }
 s.previous=s.body.map(b=>({...b}));s.body.unshift(head);
 if(!growing)s.body.pop();s.moves++;
 el('snakeLength').textContent=s.body.length;el('snakeMoves').textContent=s.moves;
 if(hit){s.paused=true;s.previous=s.body.map(b=>({...b}));showGameAnswer(s,s.questions[s.index],hit.n);snakeLabels(s,'Yanıt değerlendiriliyor…')}
}
function snakeLabels(s,msg){
 if(el('snakeStatus'))el('snakeStatus').textContent=msg;
 if(el('snakeToggle')){el('snakeToggle').disabled=s.waiting;el('snakeToggle').innerHTML=ic(s.paused?'play':'pause')+(s.paused?' Başlat':' Duraklat')}
 if(el('snakeOverlay')){el('snakeOverlay').hidden=!s.paused||s.waiting;el('snakeOverlay').innerHTML='<span>'+ic('play',22)+'</span><strong>'+esc(tr8('Yeniden başlıyor'))+'</strong><small>'+esc(msg)+'</small>'}
 if(el('snakeLength'))el('snakeLength').textContent=s.body.length
}
function snakeFoods(s){
 const cells=[];for(let y=0;y<s.rows;y++)for(let x=0;x<s.cols;x++)if(!s.body.some(b=>b.x===x&&b.y===y)&&!s.obstacles.some(b=>b.x===x&&b.y===y))cells.push({x,y});
 const orders=shuffleGame([0,1,2,3]);s.foods=shuffleGame(cells).slice(0,4).map((p,i)=>({...p,n:orders[i]}))
}
function lerpCell(a,b,t,span){let d=b-a;if(Math.abs(d)>span/2)d-=Math.sign(d)*span;return a+d*t}
function snakeRender(s,now=performance.now()){
 const g=s.ctx,z=s.cell,w=s.cols*z,h=s.rows*z;if(!g)return;
 gameBackdrop(g,w,h,'#142d40','#101b2e');
 for(let y=0;y<s.rows;y++)for(let x=0;x<s.cols;x++){roundBox(g,x*z+2,y*z+2,z-4,z-4,(x+y)%2?'#183349':'#1a374a',6)}
 for(const b of s.obstacles){const x=b.x*z,y=b.y*z;roundBox(g,x+5,y+5,z-10,z-10,'#43506a',8);g.strokeStyle='#7f90a8';g.lineWidth=2;g.beginPath();g.moveTo(x+16,y+z-16);g.lineTo(x+z-16,y+16);g.stroke()}
 const pulse=.5+.5*Math.sin(now/280);
 for(const f of s.foods){
  const x=f.x*z,y=f.y*z;g.shadowColor='#f8c467';g.shadowBlur=10+pulse*8;roundBox(g,x+6,y+6,z-12,z-12,'#f7cd82',12);g.shadowBlur=0;
  canvasText(g,s.questions[s.index].opts[f.n],x+z/2,y+z/2,19,'#59350d');
 }
 const t=s.paused||s.waiting||s.userPaused?1:Math.max(0,Math.min(1,(now-s.lastStep)/s.tick));
 for(let i=s.body.length-1;i>=0;i--){
  const a=s.previous[i]||s.previous.at(-1)||s.body[i],b=s.body[i],x=lerpCell(a.x,b.x,t,s.cols)*z,y=lerpCell(a.y,b.y,t,s.rows)*z;
  const head=i===0,col=head?'#b7f7dc':i%2?'#28bb96':'#45d5ad';
  for(const xx of [x,x-w,x+w])for(const yy of [y,y-h,y+h])if(xx>-z&&xx<w&&yy>-z&&yy<h){
   g.shadowColor='#1dd8a4';g.shadowBlur=head?18:4;roundBox(g,xx+5,yy+5,z-10,z-10,col,head?15:13);g.shadowBlur=0;
   if(head)for(const k of [-1,1]){g.fillStyle='#114c48';g.beginPath();g.arc(xx+z/2+s.dir[0]*10+(s.dir[1]||0)*k*9,yy+z/2+s.dir[1]*10+(s.dir[0]||0)*k*9,4,0,Math.PI*2);g.fill()}
  }
 }
}
function snakeToggle(s){gamePause(s)}
function matchStart(s){
 s.selected=-1;s.done=new Set();s.links=new Map();s.rightOrder=shuffleGame(s.questions.map((_,i)=>i));s.attempt=null;matchRender(s);
 s.resizeHandler=()=>drawMatchLinks(s);window.addEventListener('resize',s.resizeHandler);
 el('gameSide').innerHTML='<div class="questionEyebrow">'+ic('layers',17)+' Nasıl oynanır?</div><h2>Doğru çifti bul</h2><p>Bir kavram seç, ardından karşılığını seçerek bağlantıyı kur. Her eşleşme için geri bildirim alırsın.</p><div class="gameHint"><b>Hedef: '+s.questions.length+' eşleştirme</b><p>Yeşil çizgi doğru, altın çizgi açıklama sonrası tamamlanan çifti gösterir.</p></div>'
}
function matchRender(s){
 const left=s.questions.map((q,i)=>'<button class="matchCard matchLeft '+(s.selected===i?'chosen ':'')+(s.done.has(i)?'matched ':'')+'" data-do="matchLeft:'+i+'" '+(s.waiting||s.done.has(i)?'disabled':'')+'><span class="matchText">'+esc(q.left)+'</span><span class="matchPort"></span>'+(s.done.has(i)?'<span class="matchCheck">'+ic('check',15)+'</span>':'')+'</button>').join('');
 const right=s.rightOrder.map(i=>'<button class="matchCard matchRight '+(s.done.has(i)?'matched ':'')+(s.attempt?.right===i&&s.attempt.wrong?'incorrectPick ':'')+'" data-do="matchRight:'+i+'" '+(s.waiting||s.selected<0||s.done.has(i)?'disabled':'')+'><span class="matchPort"></span><span class="matchText">'+esc(s.questions[i].right)+'</span>'+(s.done.has(i)?'<span class="matchCheck">'+ic('check',15)+'</span>':'')+'</button>').join('');
 el('gameStage').innerHTML='<div class="apart gameStageHead"><div><h3>Kavram bağlantıları</h3><p class="minor">Eşleşen kartlar arasında bağlantı oluşur.</p></div><span class="pill soft">'+s.done.size+' / '+s.questions.length+'</span></div><div class="matchBoard"><canvas id="matchLinks" aria-hidden="true"></canvas><div class="matchCols"><div class="matchCol"><div class="label">Kavram</div>'+left+'</div><div class="matchCol"><div class="label">Açıklama</div>'+right+'</div></div></div>';
 cancelAnimationFrame(s.linkFrame||0);s.linkFrame=requestAnimationFrame(()=>drawMatchLinks(s))
}
function drawMatchLinks(s){
 if(!s.live||s.complete||!el('matchLinks'))return;
 const c=el('matchLinks'),r=c.parentElement.getBoundingClientRect(),dpr=Math.min(2,devicePixelRatio||1);
 c.width=Math.ceil(r.width*dpr);c.height=Math.ceil(r.height*dpr);
 const g=c.getContext('2d');g.scale(dpr,dpr);g.lineCap='round';g.lineWidth=3;
 for(const [i,correct] of s.links){
  const a=c.parentElement.querySelector('[data-do="matchLeft:'+i+'"] .matchPort'),b=c.parentElement.querySelector('[data-do="matchRight:'+i+'"] .matchPort');if(!a||!b)continue;
  const aa=a.getBoundingClientRect(),bb=b.getBoundingClientRect(),x1=aa.x+aa.width/2-r.x,y1=aa.y+aa.height/2-r.y,x2=bb.x+bb.width/2-r.x,y2=bb.y+bb.height/2-r.y;
  g.strokeStyle=correct?'#2cb695':'#d99b38';g.beginPath();g.moveTo(x1,y1);g.bezierCurveTo(x1+(x2-x1)*.62,y1,x2-(x2-x1)*.62,y2,x2,y2);g.stroke();
 }
}
function matchLeft(s,i){if(s.userPaused||s.complete||s.waiting||s.done.has(i)||!s.questions[i])return;s.selected=i;s.attempt=null;matchRender(s);el('gameSide').innerHTML='<div class="questionEyebrow">'+ic('focus',17)+' Seçili kavram</div><h2>'+esc(s.questions[i].left)+'</h2><p>Sağdaki açıklamalardan doğru olanı seç.</p>'}
function matchRight(s,i){
 if(s.userPaused||s.complete||s.waiting||s.selected<0||s.done.has(i)||!s.questions[i])return;
 const q=s.questions[s.selected],n=q.opts.indexOf(s.questions[i].right);if(n<0)return;
 s.done.add(s.selected);s.links.set(s.selected,n===0);s.attempt={right:i,wrong:n!==0};showGameAnswer(s,q,n);matchRender(s)
}
function memoryStart(s){
 s.cards=shuffleGame(s.questions.flatMap((q,i)=>[{i,text:q.left,lang:'EN'},{i,text:q.right,lang:'TR'}]));
 s.open=[];s.matched=new Set();s.flipLock=false;s.mismatch=false;
 el('gameStage').innerHTML='<div class="apart gameStageHead"><div><h3>Kelime hafızası</h3><p id="memoryStatus" class="minor">İngilizce ifade ve Türkçe anlamını bul.</p></div><span class="pill soft" id="memoryMoves">0 hamle</span></div><div class="memoryGrid '+(s.questions.length>4?'memoryLarge':'')+'" id="memoryGrid">'+s.cards.map((c,k)=>'<button class="memoryCard" aria-label="Kapalı kart '+(k+1)+'" data-do="memoryFlip:'+k+'"><div class="memoryFlip"><div class="memoryFace memoryBack"><span>'+ic('brain-circuit',29)+'</span><small>ADIM</small></div><div class="memoryFace memoryFront"><small>'+c.lang+'</small><strong>'+esc(c.text)+'</strong></div></div></button>').join('')+'</div><div class="memoryFooter"><span>'+ic('layers',18)+' <b id="memoryPairs">0 / '+s.questions.length+'</b> eş</span><span>'+ic('clock-3',18)+' Süre sınırı yok</span></div>';
 memoryRender(s);
 el('gameSide').innerHTML='<div class="questionEyebrow">'+ic('brain-circuit',17)+' Nasıl oynanır?</div><h2>İki kartı çevir</h2><p>İngilizce ifade ve Türkçe anlamını eşleştir. Eşi bulunca kısa bilgi sorusunu çöz.</p><div class="gameHint"><b>Hafızanı kullan</b><p>Yanlış kart çevirmek öğrenme hatası değildir. Yalnızca bilgi sorularındaki cevaplar kaydedilir.</p></div>'
}
function memoryRender(s){
 const grid=el('memoryGrid');if(!grid)return;
 grid.querySelectorAll('.memoryCard').forEach((b,k)=>{const c=s.cards[k],solved=s.matched.has(c.i),open=s.open.includes(k)||solved;b.classList.toggle('revealed',open);b.classList.toggle('solved',solved);b.classList.toggle('mismatch',s.mismatch&&s.open.includes(k));b.disabled=s.waiting||s.flipLock||open;b.setAttribute('aria-label',open?c.text:'Kapalı kart '+(k+1))});
 el('memoryMoves').textContent=s.moves+' '+tr8('hamle');el('memoryPairs').textContent=s.matched.size+' / '+s.questions.length
}
function memoryFlip(s,k){
 if(s.userPaused||s.complete||s.waiting||s.flipLock||!s.cards[k]||s.open.includes(k)||s.matched.has(s.cards[k].i))return;
 s.open.push(k);
 if(s.open.length===2){
  s.moves++;s.flipLock=true;const [a,b]=s.open.map(k=>s.cards[k]);
  if(a.i===b.i){s.index=a.i;s.waiting=true;s.knowledge=true;el('memoryStatus').textContent='Eş bulundu! Bilgi sorusunu çöz.';questionPanel(s,'Eş bulundu!','<p>Şimdi anlamını hatırla ve doğru cevabı seç.</p>',true)}
  else{s.mismatch=true;el('memoryStatus').textContent='Bu iki kart eş değil. Konumlarını hatırla.';scheduleGame(s,()=>{s.open=[];s.flipLock=false;s.mismatch=false;memoryRender(s);el('memoryStatus').textContent='Yeni iki kart seç.'},950)}
 }
 memoryRender(s)
}
const MAZE_DIRS=[[0,-1,1],[0,1,2],[1,0,4],[-1,0,8]];
function mazePath(grid,start={x:0,y:0},end={x:grid[0].length-1,y:grid.length-1}){
 const W=grid[0].length,H=grid.length,queue=[{...start,path:[start]}],seen=new Set([start.x+','+start.y]);
 while(queue.length){const a=queue.shift();if(a.x===end.x&&a.y===end.y)return a.path;for(const [dx,dy,bit] of MAZE_DIRS){const x=a.x+dx,y=a.y+dy,k=x+','+y;if(grid[a.y][a.x]&bit&&x>=0&&x<W&&y>=0&&y<H&&!seen.has(k)){seen.add(k);queue.push({x,y,path:[...a.path,{x,y}]})}}}
 return []
}
function mazeStart(s){
 const dimensions=[[8,6],[10,7],[12,8]][s.level];s.cols=dimensions[0];s.rows=dimensions[1];s.cell=60;
 for(let i=0;i<20;i++){s.grid=mazeGenerator([s.cols,s.rows]);s.path=mazePath(s.grid);if(s.path.length>=s.questions.length+3)break}
 if(s.path.length<s.questions.length+3){el('gameStage').innerHTML='Labirent hazırlanamadı. '+btn('gameReplay','Yeniden oluştur');return}
 s.pos={x:0,y:0};s.from={...s.pos};s.moveAt=performance.now();s.gates=s.questions.map((_,i)=>({...s.path[Math.floor((s.path.length-1)*(i+1)/(s.questions.length+1))],index:i,open:false}));s.visited=new Set(['0,0']);s.trail=[{...s.pos}];s.hintPath=[];
 el('gameStage').innerHTML='<div class="apart gameStageHead"><div><h3>Çıkış yolunu bul</h3><p id="mazeStatus" class="minor">Işıklı bilgi kapılarına ulaş.</p></div><button class="btn compact" data-do="mazeHint11">'+ic('lightbulb',17)+' Yol ipucu</button></div><div class="canvasShell"><canvas id="gameCanvas" class="gameCanvas" width="'+(s.cols*s.cell)+'" height="'+(s.rows*s.cell)+'" role="img" aria-label="Labirent, öğrenci, bilgi kapıları ve çıkış"></canvas></div><div class="gameMiniHud"><span><i class="hudDot jade"></i> Kapılar <b id="mazeGates">0 / '+s.gates.length+'</b></span><span><i class="hudDot violet"></i> Adım <b id="mazeMoves">0</b></span></div><div class="apart gameControlRow"><small>Ok tuşları / WASD · Duvarlardan geçilemez.</small>'+directionButtons()+'</div>';
 s.ctx=el('gameCanvas').getContext('2d');bindMovement(s,(dx,dy)=>mazeMove(s,dx,dy));mazeHint(s);
 function animate(now){if(!s.live||s.complete)return;mazeRender(s,now);s.frame=requestAnimationFrame(animate)}s.frame=requestAnimationFrame(animate)
}
function mazeHint(s){
 el('gameSide').innerHTML='<div class="questionEyebrow">'+ic('route',17)+' Keşfet</div><h2>Bilgi kapısına ulaş</h2><p>Numaralı kapılara ulaştığında bir ders sorusu açılır. Yanıtın ve açıklaması kapıyı açar.</p><div class="gameHint"><b>'+s.gates.filter(g=>g.open).length+' / '+s.gates.length+' kapı açıldı</b><p>Her kapının ardından yıldız işaretli çıkışa yaklaş.</p></div>';
 if(el('mazeGates'))el('mazeGates').textContent=s.gates.filter(g=>g.open).length+' / '+s.gates.length
}
function mazeHintRoute(s){
 if(s.waiting||s.complete||s.userPaused)return;
 const goal=s.gates.find(g=>!g.open)||{x:s.cols-1,y:s.rows-1};s.hintPath=mazePath(s.grid,s.pos,goal).slice(0,6);s.hintSteps=5;
 el('mazeStatus').textContent='Aydınlatılmış yolu takip et.'
}
function mazeMove(s,dx,dy){
 if(!s.live||s.complete||s.waiting||s.userPaused)return;
 const dir=MAZE_DIRS.find(d=>d[0]===dx&&d[1]===dy);if(!dir)return;
 const now=performance.now();if(now-s.moveAt<80)return;
 const next={x:s.pos.x+dx,y:s.pos.y+dy};
 if(next.x<0||next.y<0||next.x>=s.cols||next.y>=s.rows||!(s.grid[s.pos.y][s.pos.x]&dir[2])){el('mazeStatus').textContent='Bu yönde duvar var. Başka bir yol dene.';return}
 s.from={...s.pos};s.pos=next;s.moveAt=now;s.moves++;s.visited.add(s.pos.x+','+s.pos.y);s.trail.push({...s.pos});if(s.trail.length>22)s.trail.shift();
 if(s.hintSteps&&!--s.hintSteps)s.hintPath=[];
 el('mazeMoves').textContent=s.moves;el('mazeStatus').textContent='Kapılara ve çıkışa ilerle.';
 const gate=s.gates.find(g=>eq(g,s.pos)&&!g.open);
 if(gate){s.index=gate.index;s.waiting=true;s.knowledge=true;s.hintPath=[];questionPanel(s,'Bilgi kapısı '+(s.index+1),'',true)}
 if(s.pos.x===s.cols-1&&s.pos.y===s.rows-1&&s.gates.every(g=>g.open)){gameRoundFinish(s);return}
}
function mazeRender(s,now=performance.now()){
 if(s.complete)return;const g=s.ctx,z=s.cell,w=z*s.cols,h=z*s.rows;
 gameBackdrop(g,w,h,'#162d43','#0d2032');
 for(let y=0;y<s.rows;y++)for(let x=0;x<s.cols;x++){
  const a=s.grid[y][x],X=x*z,Y=y*z,key=x+','+y,near=Math.abs(s.pos.x-x)+Math.abs(s.pos.y-y)<=2;
  g.fillStyle=s.visited.has(key)?'#214c55':near||s.level<2?'#1b374b':'#142b3d';g.fillRect(X+2,Y+2,z-4,z-4);
  if(s.hintPath.some(p=>p.x===x&&p.y===y)){roundBox(g,X+12,Y+12,z-24,z-24,'#29697a',9);g.fillStyle='#8df0d2';g.beginPath();g.arc(X+z/2,Y+z/2,4,0,Math.PI*2);g.fill()}
  g.strokeStyle=near||s.level<2?'#7098ad':'#36546a';g.lineWidth=3;g.lineCap='round';g.beginPath();
  if(!(a&1)){g.moveTo(X,Y);g.lineTo(X+z,Y)}if(!(a&2)){g.moveTo(X,Y+z);g.lineTo(X+z,Y+z)}if(!(a&4)){g.moveTo(X+z,Y);g.lineTo(X+z,Y+z)}if(!(a&8)){g.moveTo(X,Y);g.lineTo(X,Y+z)}g.stroke()
 }
 for(const gate of s.gates){const x=gate.x*z,y=gate.y*z;g.shadowBlur=gate.open?3:14;g.shadowColor=gate.open?'#55dfb4':'#ffcb6b';roundBox(g,x+10,y+10,z-20,z-20,gate.open?'#3a806e':'#e7ad54',11);g.shadowBlur=0;canvasText(g,gate.open?'✓':String(gate.index+1),x+z/2,y+z/2,22,gate.open?'#d8fff0':'#533513')}
 const endOpen=s.gates.every(g=>g.open);roundBox(g,(s.cols-1)*z+9,(s.rows-1)*z+9,z-18,z-18,endOpen?'#a0e9cd':'#506778',12);canvasText(g,'★',(s.cols-.5)*z,(s.rows-.5)*z,25,endOpen?'#125b49':'#b7c8d4');
 let t=Math.min(1,Math.max(0,(now-s.moveAt)/115)),x=(s.from.x+(s.pos.x-s.from.x)*t+.5)*z,y=(s.from.y+(s.pos.y-s.from.y)*t+.5)*z;
 g.shadowColor='#5ff3cf';g.shadowBlur=18;g.fillStyle='#78e7c6';g.beginPath();g.arc(x,y,15,0,Math.PI*2);g.fill();g.shadowBlur=0;g.strokeStyle='#d8fff4';g.lineWidth=3;g.stroke();g.fillStyle='#1a7d73';g.beginPath();g.arc(x,y,5,0,Math.PI*2);g.fill()
}
function gameAnswer(s,n){if(s.userPaused||!s.knowledge||s.complete||!s.questions[s.index]?.opts[n])return;s.knowledge=false;showGameAnswer(s,s.questions[s.index],n)}
function gameNext(s){
 if(!s.waiting||s.knowledge||s.complete||s.userPaused)return;s.waiting=false;
 if(s.kind==='snake'){
  s.index++;if(s.index>=s.questions.length)return gameRoundFinish(s);
  s.paused=false;s.lastStep=performance.now();s.previous=s.body.map(b=>({...b}));snakeFoods(s);el('snakeQuestion').textContent=s.questions[s.index].q;snakeLabels(s,'Doğru sayıya ilerle.');questionPanel(s,'Hedef '+(s.index+1),'<p>Doğru cevabın bulunduğu kareye ilerle.</p>');return
 }
 if(s.kind==='match'){
  if(s.done.size===s.questions.length)return gameRoundFinish(s);
  s.selected=-1;s.attempt=null;matchRender(s);el('gameSide').innerHTML='<h2>Sonraki kavramı seç</h2><p>Soldaki eşleşmemiş kavramlardan birini seç.</p>';return
 }
 if(s.kind==='memory'){
  s.matched.add(s.index);s.open=[];s.flipLock=false;if(s.matched.size===s.questions.length)return gameRoundFinish(s);
  memoryRender(s);el('memoryStatus').textContent='Başka bir eş bul.';el('gameSide').innerHTML='<h2>Başka bir eş bul</h2><p>İki kapalı kart seçerek devam et.</p>';return
 }
 s.gates[s.index].open=true;mazeHint(s);if(s.gates.every(g=>g.open))el('mazeStatus').textContent='Tüm kapılar açık. Yıldızlı çıkışa ilerle.'
}
function gameRetry(id){const r=gameFind(id);if(!r)return gameLobby();gameStart(r.game,r.deck,r,r.level||0)}
function gameEvidenceHTML(){
 const rows=openGameEvidence();
 return '<div class="section apart"><h2>Oyunlardan tekrar önerileri</h2>'+btn('nav:6','Oyunlara git','arrow-right','plain')+'</div><div class="card">'+(rows.length?rows.map(r=>'<div class="rec"><div class="apart"><div class="line">'+badge(r.t,'gamepad-2',true)+'<div><b>'+esc(bank[r.t].name)+'</b><small> · '+esc(GAME_META[r.game].name)+'</small></div></div><span class="pill off">Tekrar gerekli</span></div><p>'+esc(r.gq.q)+'</p><p class="minor">Yanıtın: '+esc(r.gq.opts[r.choice])+' · Doğru: '+esc(r.gq.opts[0])+' · '+esc(displayFocus(r))+'</p><div class="wrap top">'+btn('personal:'+r.t,'Sana özel anlatım','book-open')+btn('gameRetry:'+r.id,'Oyunda tekrar dene','refresh-cw','btn primary')+'</div></div>').join(''):'<p class="minor">Oyunlardaki açık bilgi hataların burada görünür.</p>')+'</div>'
}
function gameProgressHTML(){const gs=gameStats();return '<div class="card gap"><div class="apart"><h2>Oyun ilerlemem</h2>'+btn('nav:6','Oyunlara git','arrow-right','plain')+'</div><div class="gameDoneStats"><div><b>'+gs.answers+'</b><small>Oyun yanıtı</small></div><div><b>'+gs.correct+'</b><small>Doğru</small></div><div><b>'+gs.points+'</b><small>Puan</small></div><div><b>'+gs.rounds+'</b><small>Tur</small></div></div><p class="minor">Test sonuçlarına dahil edilmez.</p></div>'}
