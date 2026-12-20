// MAVERA OMNI — independent, original procedural 3D learning rooms; no external assets.
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
let current=null;
const rooms={
 lessons:['Bilgi kütüphanesi','#f5c780','Kitapları keşfet'],lesson:['Çalışma odası','#60d7bf','Konuyu keşfet'],
 tests:['Sınav istasyonu','#8ecbff','Test rotasını seç'],quiz:['Soru laboratuvarı','#8ecbff','3D cevap kapsüllerini seç'],
 summary:['Başarı arenası','#ffc875','Test sonuçlarına bak'],review:['Çözüm tiyatrosu','#c9a8ff','Animasyonlu çözümü incele'],
 notebook:['Onarım atölyesi','#ffac85','Tekrar görevlerini keşfet'],progress:['Gelişim gözlemevi','#80e3b7','İlerleme verilerini keşfet'],
 personal:['Kişisel rota merkezi','#ad9dff','Öğrenme rotanı planla'],teacher:['Yapay öğretmen laboratuvarı','#8be8ed','Öğretmeninle konuş'],
 games:['Arcade evreni','#f3a971','Dört oyun kabinini seç'],game:['Canlı oyun istasyonu','#75f2d0','Oyun durumunu üç boyutlu izle'],
 curriculum:['Müfredat arşivi','#e5bc83','Sınıf ve ders arşivini keşfet'],currUnit:['Kazanım çalışma odası','#e5bc83','Kazanımları incele'],
 settings:['Kontrol merkezi','#99d8f0','Cihaz tercihlerini yönet'],sms:['İletişim üssü','#adacff','SMS bağlantısını yönet']
};
const labels={lessons:[['Testler','nav:2'],['Müfredat','nav:11']],lesson:[['Yapay öğretmen','nav:7'],['Konu kütüphanesi','nav:1']],tests:[['Hata defteri','nav:3']],summary:[['Kişisel rota','nav:8'],['İlerlemem','nav:4']],review:[['Hata defteri','nav:3'],['Yapay öğretmen','nav:7']],notebook:[['Kişisel rota','nav:8']],progress:[['Hata defteri','nav:3']],personal:[['Hata defteri','nav:3'],['Öğretmen','nav:7']],teacher:[['Kişisel rota','nav:8']],curriculum:[['Konu anlatımları','nav:1']],currUnit:[['Müfredat','nav:11']],settings:[['Öğretmen','nav:7']],sms:[['Ayarlar','nav:5']]};
const $=s=>document.querySelector(s);
function start(host,key,data){
 const theme=rooms[key],accent=theme[1],scene=new T.Scene(),world=new T.Group(),geo=new Map(),mats=new Map(),textures=new Set(),animated=[],picks=[],interactive=[],dynamic=new T.Group();
 scene.add(world);world.add(dynamic);scene.fog=new T.FogExp2('#152941',.019);
 let renderer,controls,observer,frame=0,dead=false,last=0,lastData='',lastState='',full=false,drag=null,visible=true,filmScreen,filmSource,filmTex,lastMovieUpdate=0;
 const camera=new T.PerspectiveCamera(39,1,.1,120);
 const initial=key==='game'?new T.Vector3(1,10.8,8.5):key==='teacher'?new T.Vector3(4.3,3.5,7.2):new T.Vector3(7.2,5.5,10.6),target=new T.Vector3(0,key==='game'?.65:1.3,0);
 camera.position.copy(initial);camera.lookAt(target);
 const V=(x,y,z)=>new T.Vector3(x,y,z);
 const material=(color,em=0,metal=.15)=>{const k=color+em+metal;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:em,roughness:.55,metalness:metal,flatShading:false}));return mats.get(k)};
 const G=(type,...args)=>{const k=type+args.join(',');if(!geo.has(k))geo.set(k,new T[type](...args));return geo.get(k)};
 const shape=(parent,g,c,x,y,z,em=0)=>{const o=new T.Mesh(g,typeof c==='string'?material(c,em):c);o.position.set(x,y,z);parent.add(o);return o};
 const box=(p,x,y,z,w,h,d,c,e=0)=>shape(p,G('BoxGeometry',w,h,d),c,x,y,z,e);
 const cyl=(p,x,y,z,r,h,c,e=0,r2=r)=>shape(p,G('CylinderGeometry',r,r2,h,28),c,x,y,z,e);
 const orb=(p,x,y,z,r,c,e=0)=>shape(p,G('SphereGeometry',r,24,14),c,x,y,z,e);
 const ring=(p,x,y,z,r,th,c,rx=Math.PI/2,e=.2)=>{const a=shape(p,G('TorusGeometry',r,th,8,48),c,x,y,z,e);a.rotation.x=rx;return a};
 const group=(p,x=0,y=0,z=0)=>{let o=new T.Group();o.position.set(x,y,z);p.add(o);return o};
 const dark='#19354c',stone='#36546b',light='#bfe6e6',gold='#e5b779',floor='#20394f';
 function textPlane(p,txt,x,y,z,w=1.8,h=.65,background='#162b40',color='#e5fff8'){
  const cv=document.createElement('canvas');cv.width=512;cv.height=160;let ctx=cv.getContext('2d');ctx.fillStyle=background;ctx.fillRect(0,0,512,160);ctx.strokeStyle=color;ctx.lineWidth=5;ctx.strokeRect(7,7,498,146);ctx.fillStyle=color;ctx.font='bold 58px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(txt).slice(0,26),256,80,474);
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;textures.add(tex);let mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide});const m=new T.Mesh(G('PlaneGeometry',w,h),mat);m.position.set(x,y,z);p.add(m);return m
 }
 function clickable(obj,action,caption){obj.userData.action=action;obj.userData.caption=caption;picks.push(obj);return obj}
 function screen(p,x,y,z,w=2.6,h=1.5,col=accent){box(p,x,y,z,w+.2,h+.2,.2,dark);box(p,x,y,z+.12,w,h,.075,'#153247');for(let i=0;i<5;i++)box(p,x-w/2+.3+i*(w-.6)/4,y-h*.21+(i%3)*h*.15,z+.18,.13,.24+(i%3)*.13,.045,col,.4);box(p,x,y-h*.37,z+.19,w*.78,.04,.03,col,.25)}
 function platform(p,x,z,r=1.3,c=accent){cyl(p,x,.05,z,r,.28,stone);cyl(p,x,.23,z,r*.91,.08,dark);ring(p,x,.29,z,r*.83,.045,c,Math.PI/2,.5)}
 function tower(p,x,z,h,c=accent){cyl(p,x,h/2,z,.16,h,stone,0,.27);orb(p,x,h,z,.18,c,.8);ring(p,x,h*.69,z,.34,.04,c,Math.PI/2,.5)}
 function book(p,x,y,z,c,angle=0){let a=group(p,x,y,z);a.rotation.y=angle;box(a,0,0,0,.65,.92,.24,c);box(a,0,0,.01,.53,.8,.25,'#f1dcad');box(a,-.30,0,.015,.10,.93,.28,c);box(a,0,.19,.152,.37,.06,.018,'#e5e5cd');return a}
 function shelf(p,x,z,n=4){let a=group(p,x,0,z);box(a,0,1.35,0,3.1,2.5,.25,dark);for(let j=0;j<3;j++){box(a,0,.28+j*.85,.25,3.2,.12,.75,stone);for(let i=0;i<n;i++){const b=book(a,-1.13+i*.72,.74+j*.85,.37,[accent,'#907cae','#c4a475','#6a9c96'][i%4]);b.scale.set(.8,.82,.9)}}box(a,-1.56,1.27,.25,.15,2.6,.8,stone);box(a,1.56,1.27,.25,.15,2.6,.8,stone);return a}
 function crystal(p,x,y,z,c=accent,r=.62){let a=shape(p,G('OctahedronGeometry',r,0),c,x,y,z,.28);animated.push((t)=>{a.rotation.y=t*.5;a.position.y=y+Math.sin(t*1.7+x)*.12});return a}
 function robot(p,x=0,z=0){let r=group(p,x,.25,z);const body=group(r,0,.83,0);cyl(body,0,0,0,.61,1.05,'#b2c8d3',.03,.49);ring(body,0,-.2,0,.56,.05,accent,Math.PI/2,.75);let head=group(r,0,1.83,0);orb(head,0,0,0,.72,'#d9e3e2');const face=box(head,0,0,.61,.95,.48,.25,'#102e45');face.rotation.x=-.04;for(let a of [-.24,.24])orb(head,a,.025,.76,.105,accent,.9);const mouth=box(head,0,-.15,.76,.26,.04,.025,accent,.6);cyl(head,0,.79,0,.04,.29,stone);orb(head,0,.97,0,.085,accent,.8);for(let a of [-1,1]){orb(body,a*.68,.22,0,.23,stone);const arm=group(body,a*.75,.06,0);arm.rotation.z=a*.37;box(arm,0,-.25,0,.24,.53,.27,'#b2c8d3');orb(arm,0,-.57,0,.16,accent,.17)}ring(r,0,.05,0,.72,.07,accent,Math.PI/2,.5);animated.push((t,d)=>{r.position.y=.25+Math.sin(t*(d.thinking?3:1.5))*.13;head.rotation.y=Math.sin(t*.7)*.22;face.material.emissiveIntensity=d.thinking?.32:0;mouth.scale.y=d.speaking?1.5+Math.abs(Math.sin(t*13))*3:1});return r}
 function arcade(p,x,z,name,c){let a=group(p,x,.28,z);box(a,0,1.1,0,1.5,2.2,.8,dark);box(a,0,2.1,.05,1.55,.42,.88,c,.2);textPlane(a,name,0,2.1,.51,1.42,.34,'#21364a');box(a,0,1.45,.46,1.19,.82,.10,'#102b40');for(let k=0;k<6;k++)box(a,-.42+k*.165,1.35+(k%3)*.12,.53,.10,.10,.04,c,.4);box(a,0,.89,.43,1.53,.22,1.1,stone);orb(a,.39,1.05,.7,.11,c,.5);cyl(a,-.34,1.09,.73,.04,.29,light);orb(a,-.34,1.26,.73,.1,gold);box(a,0,.12,0,1.6,.22,.89,c);return a}
 function stageBase(){
  cyl(world,0,-.46,0,7.4,.8,'#24384f',0,6.5);cyl(world,0,-.047,0,7.28,.13,floor);ring(world,0,.035,0,7.03,.045,accent,Math.PI/2,.42);
  for(let i=0;i<20;i++){const t=i*Math.PI*2/20;const x=Math.cos(t)*6.7,z=Math.sin(t)*6.7;box(world,x,.055,z,.16,.055,.16,accent,.6)}
  for(let i=0;i<5;i++){ring(world,0,.025,0,1.8+i*1.06,.015,'#557388',Math.PI/2,.05)}
  for(let i=0;i<9;i++){const a=(i/9)*Math.PI*2;const x=Math.cos(a)*6.45,z=Math.sin(a)*6.45;if(z<1.5)tower(world,x,z,1.2+i%3*.38)}
  // A surrounding orbital set: segmented metal arch and emissive perimeter modules.
  const halo=group(world,0,.5,-3.6);let ar=ring(halo,0,1.6,0,6.15,.07,accent,0,.37);ar.scale.y=.68;
  for(let i=0;i<11;i++){const a=Math.PI*(i/10),x=Math.cos(a)*6.1,y=1.6+Math.sin(a)*4.15;const b=box(halo,x,y,0,.35,.19,.28,accent,.32);b.rotation.z=a+Math.PI/2}
  for(let i=0;i<5;i++){const a=i*.77-1.6;let x=Math.sin(a)*8.7,z=-5.9-Math.cos(a)*2.9;const rock=shape(scene,G('DodecahedronGeometry',.5+i*.125,0),'#536984',x,.45+i*.43,z);rock.rotation.set(i*.4,i*.3,i*.8)}
  // Starfield consists of actual world-space geometry.
  let ps=[];for(let i=0;i<170;i++){const a=i*2.399963;ps.push(Math.cos(a)*(14+i%13),((i*17)%41-12)*.55,Math.sin(a)*(14+i%13))}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(ps,3));const stars=new T.Points(sg,new T.PointsMaterial({size:.045,color:'#bceaf4',transparent:true,opacity:.8}));scene.add(stars)
 }
 function roomGeometry(){
  stageBase();
  if(key==='lessons'||key==='curriculum'){
   shelf(world,-3.7,-1.2);shelf(world,3.7,-1.2);shelf(world,0,-3.4,4);platform(world,0,1.7,1.65);let b=book(world,-.4,.78,1.7,accent,-.5);b.rotation.x=-1.05;b.scale.setScalar(1.6);let b2=book(world,.55,.78,1.65,'#e7a990',.45);b2.rotation.x=-1.05;b2.scale.setScalar(1.5);crystal(world,0,2.35,1.5);if(key==='curriculum'){for(let i=0;i<12;i++){let x=(i-5.5)*.58;let h=.5+(i%4)*.23;box(world,x,h/2,3.25,.48,h,.6,accent,.13);textPlane(world,String(i+1),x,.24,3.57,.39,.27)}}
  }else if(key==='lesson'||key==='currUnit'){
   box(world,0,1.0,0,5.1,.22,2.6,'#93775e');for(let x of [-2.25,2.25])for(let z of [-1,1])box(world,x,.5,z,.21,.94,.21,stone);
   for(let x of [-.7,.7]){let b=book(world,x,1.23,.35,accent,x*.2);b.rotation.x=-Math.PI/2;b.scale.setScalar(1.65)}
   screen(world,0,2.9,-2.6,4.7,2,accent);shelf(world,-4.3,-.3,3);robot(world,3.8,.6);crystal(world,0,1.6,-.5,accent,.3);
  }else if(key==='teacher'){
   platform(world,0,.5,2);let tutor=robot(world,0,.8);tutor.scale.setScalar(1.26);screen(world,-3.3,1.9,-.9,2.65,1.6,accent);screen(world,3.3,1.9,-.9,2.65,1.6,'#bba7ff');for(let a of [-1,1]){ring(world,a*3.3,.35,1.2,.85,.08,accent,Math.PI/2,.45);crystal(world,a*3.3,1.15,1.2,accent,.45)}let r=ring(world,0,2.1,-1.5,2.4,.07,accent,0,.45);animated.push(t=>r.rotation.z=t*.18)
  }else if(key==='quiz'||key==='tests'){
   screen(world,0,2.5,-2.7,5.4,1.55,accent);for(let i=0;i<4;i++){platform(world,(i-1.5)*2.5,1,1.05);let a=group(world,(i-1.5)*2.5,.3,1);cyl(a,0,.39,0,.59,.76,'#466b86',.04,.73);let core=crystal(a,0,1.41,0,accent,.46);textPlane(a,'ABCD'[i],0,.42,.72,.9,.44);interactive.push({o:a,core,i});if(key==='quiz')clickable(a,()=>{const b=document.querySelectorAll('.quiz [data-val]')[i];b?.click()},'Seçenek '+'ABCD'[i])}robot(world,4.65,-1.7)
  }else if(key==='summary'||key==='progress'){
   platform(world,0,0,1.6);let cup=group(world,0,.35,0);cyl(cup,0,.19,0,.52,.37,gold);cyl(cup,0,.70,0,.18,.67,gold);cyl(cup,0,1.34,0,.70,.86,gold,.31);for(let a of [-1,1])ring(cup,a*.69,1.37,0,.43,.095,gold,0,.1);orb(cup,0,1.92,0,.32,accent,.4);
   for(let i=0;i<7;i++){let h=.65;let b=box(world,-4.2+i*.67,h/2,2.4,.52,h,.63,i%2?accent:'#4f94bb',.12);interactive.push({o:b,i,bar:true})}screen(world,3.65,1.85,-.5,2.6,1.7,accent);crystal(world,-3,2,-1.8,accent,.55)
  }else if(key==='review'){
   let a=group(world,0,0,-1.8);box(a,0,2.2,0,6.6,3.8,.3,stone);box(a,0,2.25,.19,6.15,3.28,.09,'#101d3c');
   filmScreen=box(a,0,2.25,.27,5.95,3.16,.01,'#183b56');const btn=textPlane(a,'CANLI ÇÖZÜM',0,2.25,.30,3.4,.7,'#142a47');clickable(a,()=>{const v=document.querySelector('#made');v?(v.paused?v.play().catch(()=>{}):v.pause()):document.querySelector('#makeVideo')?.click()},'Çözümü oynat / oluştur');
   filmScreen.userData.poster=btn;
   for(let x of [-2.4,-.8,.8,2.4])for(let z of [1.1,2.4]){box(world,x,.38,z,1.1,.55,.75,'#624e85');box(world,x,.74,z+.27,1.1,.8,.2,'#9e7ebb')}platform(world,4.7,-.3,.95);let lens=cyl(world,4.7,1.05,-.3,.44,.67,stone);lens.rotation.x=Math.PI/2;orb(world,4.7,1.05,-.01,.33,accent,.65)
  }else if(key==='games'){
   const names=[['YILAN','snake','#78e7ad'],['EŞLEŞTİR','match','#91b8ff'],['HAFIZA','memory','#d8a5ff'],['LABİRENT','maze','#ffc47f']];
   names.forEach(([name,id,col],i)=>{const x=(i-1.5)*3.2;platform(world,x,.75,1.4,col);const a=arcade(world,x,.75,name,col);a.rotation.y=(i-1.5)*-.12;clickable(a,()=>document.querySelector('[data-do="game:'+id+'"]')?.click(),name)});
  }else if(key==='game'){
   platform(world,0,0,4.5);screen(world,0,2,-3.3,5.6,1.5,accent);
  }else if(key==='sms'){
   platform(world,-2,0,1.8);let phone=group(world,-2,.3,0);box(phone,0,1.5,0,1.7,2.8,.25,stone);box(phone,0,1.5,.15,1.48,2.48,.06,'#132844');for(let i=0;i<4;i++)box(phone,i%2?.29:-.27,2.35-i*.46,.19,.78,.22,.03,i%2?accent:'#49879c',.3);orb(phone,0,.24,.17,.08,accent,.5);platform(world,2.7,0,1.7);tower(world,2.7,0,3.8,accent);for(let i=0;i<4;i++){let q=ring(world,2.7,3.75,0,.55+i*.45,.045,accent,Math.PI/2,.6);animated.push(t=>{let s=1+Math.sin(t*1.8-i*.6)*.14;q.scale.setScalar(s)})}
  }else if(key==='notebook'||key==='personal'){
   const cols=['#ffaf88','#fbd49b','#ace0d9','#acb6fd'];for(let i=0;i<4;i++){const x=(i-1.5)*2.7;platform(world,x,.75,1.05,cols[i]);let k=crystal(world,x,1.33,.75,cols[i],.62);interactive.push({o:k,i});if(i<3){for(let t=1;t<5;t++)box(world,x+t*.53,.11,.75,.26,.09,.16,cols[i],.45)}}robot(world,0,-2.8);screen(world,-3.7,2,-2.3,2.5,1.6,accent);screen(world,3.7,2,-2.3,2.5,1.6,accent);if(key==='notebook'){for(let x of [-3.2,3.2]){box(world,x,.75,2.8,2,.18,1.2,stone);for(let i=0;i<3;i++){let b=book(world,x-.55+i*.55,1.2,2.8,cols[i],.1*i);b.scale.setScalar(.8)}}}
  }else{
   // Settings: mechanical control room, with switches, operator screens and a luminous core.
   for(let i=0;i<3;i++){const x=(i-1)*3.6;platform(world,x,.35,1.45);screen(world,x,1.9,-.7,2.6,1.7,accent);box(world,x,.8,.7,2.65,.34,.9,stone);for(let j=0;j<4;j++){orb(world,x-.8+j*.52,1.02,.8,.13,j%2?gold:accent,.4)}}crystal(world,0,3.05,-.6,accent,.62)
  }
 }
 function gameObjects(d){
  const s=d.game;if(!s)return;
  const mark=s.kind+'|'+s.round+'|'+(s.cols||0)+'|'+(s.rows||0);
  if(s.kind==='snake'||s.kind==='maze'){
   if(!s.cols||!s.rows)return;
   const pos=(x,y)=>[(x-(s.cols-1)/2)*.65,(y-(s.rows-1)/2)*.65];
   const signature=mark+'|'+(s.kind==='snake'?JSON.stringify([s.body,s.foods,s.obstacles]):JSON.stringify([s.pos,s.gates,s.hintPath,s.grid]));
   if(signature===lastData)return;lastData=signature;clearDynamic();
   for(let y=0;y<s.rows;y++)for(let x=0;x<s.cols;x++){const [px,pz]=pos(x,y);box(dynamic,px,.32,pz,.62,.13,.62,(x+y)%2?'#29485c':'#1e3b51');
    if(s.kind==='maze'){const a=s.grid[y][x];if(!(a&1))box(dynamic,px,.54,pz-.325,.65,.47,.065,stone);if(!(a&2))box(dynamic,px,.54,pz+.325,.65,.47,.065,stone);if(!(a&4))box(dynamic,px+.325,.54,pz,.065,.47,.65,stone);if(!(a&8))box(dynamic,px-.325,.54,pz,.065,.47,.65,stone)}
   }
   if(s.kind==='snake'){(s.obstacles||[]).forEach(o=>{let [x,z]=pos(o.x,o.y);box(dynamic,x,.62,z,.53,.54,.53,'#b97581')});(s.body||[]).forEach((o,i)=>{let [x,z]=pos(o.x,o.y);box(dynamic,x,.57,z,.59,.40,.59,i?'#5eae83':'#a5f5c6',i?.05:.25)});(s.foods||[]).forEach(o=>{let [x,z]=pos(o.x,o.y);orb(dynamic,x,.65,z,.25,gold,.32);const q=s.questions[s.index];let p=textPlane(dynamic,q?.opts[o.n]||'?',x,.99,z,.6,.29);p.quaternion.copy(camera.quaternion)})}
   else{(s.gates||[]).forEach(o=>{let [x,z]=pos(o.x,o.y);orb(dynamic,x,.65,z,.22,o.open?'#7be2bf':gold,.4)});(s.hintPath||[]).forEach(o=>{let[x,z]=pos(o.x,o.y);box(dynamic,x,.42,z,.2,.05,.2,accent,.5)});let [x,z]=pos(s.pos.x,s.pos.y);orb(dynamic,x,.67,z,.28,accent,.55);let [a,b]=pos(s.cols-1,s.rows-1);orb(dynamic,a,.64,b,.24,'#e9c77c',.65)}
  }else{
   // Preserve the exact game card state and clickable HTML controls. Cards become real 3D props.
   const btns=[...document.querySelectorAll(s.kind==='memory'?'.memoryCard':'.matchCard')];const sig=mark+'|'+btns.map(b=>b.className+'|'+b.textContent).join('|');if(sig===lastData)return;lastData=sig;clearDynamic();
   btns.slice(0,30).forEach((b,i)=>{const cols=s.kind==='memory'?Math.min(6,Math.max(3,Math.ceil(Math.sqrt(btns.length)))):Math.ceil(btns.length/2);const x=(i%cols-(cols-1)/2)*1.25,z=(Math.floor(i/cols)-.5)*1.35;let a=group(dynamic,x,.42,z);let selected=b.classList.contains('matched')||b.classList.contains('chosen')||b.classList.contains('revealed')||b.classList.contains('solved');box(a,0,.15,0,1.1,.22,1.15,selected?'#78c5ab':'#567895');let text=s.kind==='memory'?(selected?b.getAttribute('aria-label'):'?'):b.textContent.trim();textPlane(a,text,0,.29,0,1.05,.85,'#203b54').rotation.x=-Math.PI/2;clickable(a,()=>b.click(),text)})
  }
 }
 function clearDynamic(){for(const a of [...dynamic.children]){a.traverse(o=>{if(o.material?.map){textures.delete(o.material.map);o.material.map.dispose();o.material.dispose()}});dynamic.remove(a)}for(let i=picks.length-1;i>=0;i--)if(!picks[i].parent||picks[i].parent===dynamic||picks[i].parent?.parent===dynamic)picks.splice(i,1)}
 function update(d){
  if(key==='quiz'){const buttons=[...document.querySelectorAll('.quiz [data-val]')];interactive.forEach(({o,core,i})=>{const b=buttons[i];let color=b?.classList.contains('sel')?gold:b?.classList.contains('good')||b?.classList.contains('right')?'#6cf1a9':b?.classList.contains('bad')?'#ff7e87':accent;core.material=material(color,.32);o.position.y=b?.getAttribute('aria-pressed')==='true'?.53:.3})}
  if(key==='summary'||key==='progress'){const h=d.history||[];let a=h.slice(-35);interactive.forEach(({o,i,bar})=>{if(!bar)return;let batch=a.slice(i*5,i*5+5),correct=batch.filter(r=>!r.choice).length;let height=.12+correct*.49;o.scale.y=height/.65;o.position.y=height/2+.05})}
  if(key==='game'){gameObjects(d);const controls=host.querySelector('.roomGame20');if(controls)controls.hidden=!d.game||!['snake','maze'].includes(d.game.kind)||d.game.complete}
  if(key==='review'&&filmScreen){
   const video=document.querySelector('#made'),cv=document.querySelector('#videoArea:not([hidden]) #canvas'),source=video||cv;
   if(source&&source!==filmSource){filmTex?.dispose();if(filmScreen.material.map)filmScreen.material.dispose();filmTex=video?new T.VideoTexture(video):new T.CanvasTexture(cv);filmTex.colorSpace=T.SRGBColorSpace;filmScreen.material=new T.MeshBasicMaterial({map:filmTex});filmScreen.userData.poster.visible=false;filmSource=source}
   if(source&&cv&&!video&&filmTex)filmTex.needsUpdate=true;
   if(!source&&filmSource){filmTex?.dispose();filmScreen.material.dispose();filmScreen.material=material('#183b56');filmScreen.userData.poster.visible=true;filmSource=null}
  }
  if(key==='personal'||key==='notebook')interactive.forEach(({o,i})=>o.visible=i<Math.min(4,Math.max(1,d.mistakes||0)));
  const parts={quiz:d.quiz||'Cevap seç',progress:d.answers+' yanıt',summary:d.answers+' yanıt',teacher:d.speaking?'Öğretmen sesli anlatıyor':d.thinking?'Öğretmen yanıt hazırlıyor':'Sohbete hazır',game:d.game?(d.game.complete?'Oyun tamamlandı':'Tur '+d.game.round+' · '+d.game.score+' puan · '+(d.game.kind==='snake'?(document.querySelector('#snakeQuestion')?.textContent||''):d.game.kind==='maze'?(document.querySelector('#mazeStatus')?.textContent||''):'')):'Oyun hazırlanıyor',games:d.gamePoints+' puan',notebook:d.mistakes+' tekrar görevi',personal:d.mistakes+' tekrar görevi',sms:'Gateway ayarları',curriculum:d.grade+'. sınıf',currUnit:d.grade+'. sınıf',lessons:d.grade+'. sınıf',lesson:d.grade+'. sınıf',settings:d.grade+'. sınıf',review:'Cihazda oluşturulan çözüm'};
  const status=String(parts[key]||'');if(status!==lastState){lastState=status;host.querySelector('.roomStatus20').textContent=status}
 }
 try{
  renderer=new T.WebGLRenderer({canvas:host.querySelector('canvas'),antialias:true,alpha:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
  const h=new T.HemisphereLight('#dcf8ff','#4b597c',2.3);scene.add(h);const sun=new T.DirectionalLight('#ffe5c5',3.1);sun.position.set(5,12,8);scene.add(sun);const fill=new T.DirectionalLight(accent,1.7);fill.position.set(-6,5,-7);scene.add(fill);
  roomGeometry();controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(target);controls.enableDamping=true;controls.dampingFactor=.12;controls.minDistance=7;controls.maxDistance=25;controls.maxPolarAngle=Math.PI*.48;controls.minPolarAngle=.18;controls.enablePan=false;controls.update();
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.clearViewOffset();if(w/h>2.25&&!host.classList.contains('roomDock20'))camera.setViewOffset(w,h,-w*.09,0,w,h);camera.zoom=key==='game'?1.17:w/h>2.25?1.12:.94;camera.updateProjectionMatrix();renderer.setSize(w,h,false);};observer=new ResizeObserver(resize);observer.observe(host);resize();
  const c=renderer.domElement,ray=new T.Raycaster();c.addEventListener('pointerdown',e=>drag=[e.clientX,e.clientY]);c.addEventListener('pointerup',e=>{if(!drag||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])>7)return;let r=c.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),camera);const hit=ray.intersectObjects(picks,true).find(x=>{let o=x.object;while(o&&!o.userData.action)o=o.parent;return !!o});if(hit){let o=hit.object;while(o&&!o.userData.action)o=o.parent;o?.userData.action()}});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;let orbit=!reduced;host.querySelector('[data-room-cmd="spin"]').setAttribute('aria-pressed',String(orbit));
  host.querySelector('[data-room-cmd="reset"]').onclick=()=>{camera.position.copy(initial);controls.target.copy(target);controls.update()};
  host.querySelector('[data-room-cmd="spin"]').onclick=e=>{orbit=!orbit;e.currentTarget.setAttribute('aria-pressed',String(orbit))};
  host.querySelector('[data-room-cmd="full"]').onclick=()=>{full=!full;host.classList.toggle('roomFull20',full);document.body.classList.toggle('roomModal20',full);host.querySelector('[data-room-cmd="full"]').textContent=full?'Kapat':'Tam ekran';resize()};
  const onEscape=e=>{if(e.key==='Escape'&&full)host.querySelector('[data-room-cmd="full"]').click()};window.addEventListener('keydown',onEscape);
  const io=new IntersectionObserver(es=>visible=es[0]?.isIntersecting??true);io.observe(host);
  host.dataset.engine='webgl';host.querySelector('.room2D20').hidden=true;
  c.addEventListener('webglcontextlost',e=>{if(dead)return;e.preventDefault();dead=true;cancelAnimationFrame(frame);host.dataset.engine='flat';host.querySelector('.room2D20').hidden=false;host.querySelector('.roomControls20').hidden=true});
  function loop(ms){if(dead)return;frame=requestAnimationFrame(loop);if(!visible&&!full)return;if(ms-last<1000/30)return;last=ms;const d=data(),t=ms/1000;update(d);if(!reduced)animated.forEach(fn=>fn(t,d));controls.autoRotate=orbit;controls.autoRotateSpeed=.21;controls.update();renderer.render(scene,camera)}
  frame=requestAnimationFrame(loop);
  return {inspect:()=>({key,renderer:{calls:renderer.info.render.calls,triangles:renderer.info.render.triangles},objects:scene.children.length,live:picks.length}),dispose(){dead=true;cancelAnimationFrame(frame);observer.disconnect();io.disconnect();window.removeEventListener('keydown',onEscape);controls.dispose();document.body.classList.remove('roomModal20');scene.traverse(o=>{o.geometry?.dispose();if(o.material?.map)o.material.map.dispose();o.material?.dispose()});geo.forEach(g=>g.dispose());mats.forEach(m=>m.dispose());textures.forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss()}};
 }catch(e){dead=true;cancelAnimationFrame(frame);observer?.disconnect();controls?.dispose();renderer?.dispose();host.dataset.engine='flat';host.querySelector('.room2D20').hidden=false;host.querySelector('.roomControls20').hidden=true;return {inspect:()=>({key,fallback:true}),dispose(){}}}
}
function dispose(){current?.dispose();current=null;const h=$('#roomStage20');if(h){const page=$('#page');if(page&&h.parentElement!==page.parentElement)page.before(h);h.classList.remove('roomDock20');h.hidden=true;h.innerHTML=''}document.body.classList.remove('roomModal20')}
function mount(key,data){
 dispose();const meta=rooms[key],h=$('#roomStage20');if(!meta||!h)return;
 h.hidden=false;h.classList.remove('roomDock20');h.dataset.room=key;h.style.setProperty('--roomAccent',meta[1]);h.dataset.engine='loading';
 h.innerHTML='<canvas aria-label="'+meta[0]+' üç boyutlu sahne"></canvas><div class="roomHud20"><span class="roomSignal20"><i></i> CANLI 3D · YEREL</span><h2>'+meta[0]+'</h2><p class="roomStatus20" aria-live="polite">'+meta[2]+'</p><div class="roomLinks20">'+(labels[key]||[]).map(([name,act])=>'<button data-do="'+act+'">'+name+' ↗</button>').join('')+'</div></div><span class="room2D20" hidden>3D kullanılamıyor · Diğer özellikler çalışmaya devam eder.</span><div class="roomGame20" hidden><button data-do="move:up" aria-label="Yukarı">↑</button><button data-do="move:left" aria-label="Sol">←</button><button data-do="move:down" aria-label="Aşağı">↓</button><button data-do="move:right" aria-label="Sağ">→</button></div><div class="roomControls20"><span>Sürükle · Yakınlaştır</span><button data-room-cmd="reset" aria-label="Kamerayı sıfırla">⌂</button><button data-room-cmd="spin" aria-label="Kamera turu" aria-pressed="false">↻</button><button data-room-cmd="full">Tam ekran</button><button data-room-cmd="flat" aria-label="3D görünümü kapat">2D</button></div>';
 const flat=()=>{current?.dispose();current=null;h.dataset.engine='flat';h.querySelector('canvas').hidden=true;h.querySelector('.roomControls20').hidden=true;const msg=h.querySelector('.room2D20');msg.hidden=false;msg.innerHTML='3D görünüm kapalı · <button class="roomEnable20">3D aç</button>';msg.querySelector('button').onclick=()=>{localStorage.removeItem('mavera-rooms20-flat');mount(key,data)}};
 h.querySelector('[data-room-cmd="flat"]').onclick=()=>{localStorage.setItem('mavera-rooms20-flat','1');flat()};
 if(localStorage.getItem('mavera-rooms20-flat')==='1')flat();else current=start(h,key,data);
}
function dock(key){
 const h=$('#roomStage20');if(!h||h.dataset.room!==key)return;
 if(key==='teacher'){const col=$('.talkGrid>.vcol');if(col){col.prepend(h);h.classList.add('roomDock20')}}
 if(key==='game'){const layout=$('#gameLayout13');if(layout)layout.before(h)}
}
window.MaveraRooms20={mount,dispose,dock,inspect:()=>current?.inspect()};
