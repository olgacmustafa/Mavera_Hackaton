// MAVERA ODYSSEY • original real-time procedural floating worlds.
// All geometry, textures, lights and navigation run locally. Three.js MIT license.
import * as THREE from 'three';
import './rooms20.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
let active=null;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const colors=['#68ad62','#4d9f83','#8baa77','#91ab62','#5b9e78','#a7b676'];
function makeRng(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
const ease=t=>t*t*(3-2*t);
function start(map,nodes,route,buttons,callbacks){
 let renderer,controls,observer,raf=0,scene,camera,dead=false,world,glowTexture,resizeFn,fullscreenFn,onLost;
 const disposables=new Set(),materials=new Map(),geos=new Map(),picks=[],islands=[],animated=[],clouds=[],listeners=[];
 let tween=null,tour=false,dirty=true,last=performance.now(),nextNav=false,show=true,visibleObserver,initialPose,initialZoom=1;
 const cvs=map.querySelector('canvas');
 const on=(el,event,fn,opt)=>{el.addEventListener(event,fn,opt);listeners.push(()=>el.removeEventListener(event,fn,opt))};
 const solid=(col,metal=0,rough=.76,emissive=0)=>{const key=[col,metal,rough,emissive].join('|');if(!materials.has(key)){let m=new THREE.MeshStandardMaterial({color:col,metalness:metal,roughness:rough,flatShading:true,emissive:col,emissiveIntensity:emissive});materials.set(key,m);disposables.add(m)}return materials.get(key)};
 const geo=(type,args)=>{const key=type+args.join(',');if(!geos.has(key)){let g=new THREE[type](...args);geos.set(key,g);disposables.add(g)}return geos.get(key)};
 const mesh=(parent,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{
  const a=new THREE.Mesh(g,m);a.position.set(x,y,z);a.rotation.set(rx,ry,rz);a.castShadow=true;a.receiveShadow=true;parent.add(a);return a
 };
 const box=(p,x,y,z,w,h,d,c,rot=0)=>mesh(p,geo('BoxGeometry',[w,h,d]),typeof c==='string'?solid(c):c,x,y,z,0,rot);
 const cyl=(p,x,y,z,r1,r2,h,c,seg=16,rot=0)=>mesh(p,geo('CylinderGeometry',[r1,r2,h,seg]),typeof c==='string'?solid(c):c,x,y,z,0,rot);
 const sphere=(p,x,y,z,r,c,seg=12,rows=7)=>mesh(p,geo('SphereGeometry',[r,seg,rows]),typeof c==='string'?solid(c):c,x,y,z);
 const torus=(p,x,y,z,r,t,col,rx=0,ry=0)=>mesh(p,geo('TorusGeometry',[r,t,6,36]),typeof col==='string'?solid(col):col,x,y,z,rx,ry);
 function glow(p,x,y,z,color,size=2,alpha=.7){
  const m=new THREE.SpriteMaterial({map:glowTexture,color,transparent:true,opacity:alpha,depthWrite:false,blending:THREE.AdditiveBlending});
  disposables.add(m);const s=new THREE.Sprite(m);s.position.set(x,y,z);s.scale.set(size,size,1);p.add(s);return s
 }
 function makeGlow(){
  const cv=document.createElement('canvas');cv.width=cv.height=64;
  let c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.18,'rgba(255,255,255,.55)');g.addColorStop(.48,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);
  let t=new THREE.CanvasTexture(cv);disposables.add(t);return t
 }
 // Layered nonuniform cliff meshes with per-face vertex color. A real 3D rock underside.
 function terrain(p,r,seed,theme,flat=false){
  const rnd=makeRng(seed),N=16,angles=Array.from({length:N},(_,i)=>i*Math.PI*2/N),rad=angles.map(()=>.91+rnd()*.15);
  const rings=[{r:.88,y:.02},{r:1.0,y:-.13},{r:.97,y:-.39},{r:.89,y:-1.13},{r:.70,y:-2.13},{r:.37,y:-3.19},{r:.055,y:-4.0}];
  const verts=rings.map((l,j)=>angles.map((a,k)=>[Math.cos(a)*r*l.r*rad[k]+(j>2?.16*Math.sin(j):0),l.y*(flat?.63:1)*(r/3.4)+(j?((rnd()-.5)*.19):0),Math.sin(a)*r*l.r*rad[k]]));
  const pos=[],cols=[],color=new THREE.Color(),grass=new THREE.Color(colors[theme.kind%6]||'#88ba95');
  const tri=(a,b,c,base,variation=.15)=>{pos.push(...a,...b,...c);color.set(base);color.multiplyScalar(1+(rnd()-.5)*variation);for(let i=0;i<3;i++)cols.push(color.r,color.g,color.b)};
  for(let k=0;k<N;k++){let n=(k+1)%N;tri([0,.045,0],verts[0][n],verts[0][k],grass,.19)}
  const layers=['#b9a36a','#678456','#6d6573','#53465a','#3c3b56','#29354d'];
  for(let j=0;j<verts.length-1;j++)for(let k=0;k<N;k++){let n=(k+1)%N;tri(verts[j][k],verts[j][n],verts[j+1][n],layers[j],.33);tri(verts[j][k],verts[j+1][n],verts[j+1][k],layers[j],.33)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));g.computeVertexNormals();disposables.add(g);
  let mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94,flatShading:true,side:THREE.DoubleSide});disposables.add(mat);
  const rock=mesh(p,g,mat);return rock
 }
 function pine(p,x,z,s=1,col='#326e68'){
  cyl(p,x,.19*s,z,.055*s,.08*s,.4*s,'#897354',6);
  cyl(p,x,.45*s,z,0,.28*s,.63*s,col,7);
  cyl(p,x,.77*s,z,0,.23*s,.60*s,'#5eae91',7);
  cyl(p,x,1.01*s,z,0,.16*s,.43*s,'#8bc6a6',7);
 }
 function rock(p,x,z,s=1,col='#8c9ca0'){const m=mesh(p,geo('DodecahedronGeometry',[.37*s,0]),solid(col),x,.20*s,z,0,x);m.scale.y=.7}
 function flower(p,x,z,c){cyl(p,x,.09,z,.025,.035,.17,'#4e986a',5);sphere(p,x,.19,z,.07,c,7,5)}
 function pathDisk(p,x,z,r,col='#d7c49d'){cyl(p,x,.042,z,r,r,.07,col,18)}
 function stairs(p,x,z,width,col){
  for(let i=0;i<3;i++)box(p,x,.06+i*.055,z-i*.20,width,.12+i*.11,.28,col)
 }
 function roof(p,x,y,z,w,h,d,c){
  // triangular gable prism, not a sprite/banner
  const sh=new THREE.Shape();sh.moveTo(-w/2,0);sh.lineTo(0,h);sh.lineTo(w/2,0);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:false});disposables.add(g);
  return mesh(p,g,solid(c),x,y,z-d/2)
 }
 function pillars(p,positions,base,top,col,r=.13){
  for(const [x,z] of positions){cyl(p,x,base+.045,z,r*1.28,r*1.35,.09,'#dfd3b9',8);cyl(p,x,(base+top)/2,z,r*.84,r,top-base,col,10);cyl(p,x,top,z,r*1.27,r*1.12,.12,'#e9ddc4',8)}
 }
 function decor(p,r,seed,theme,routeNode){
  let rnd=makeRng(seed+900);
  for(let i=0;i<(routeNode?5:17);i++){
   const a=rnd()*Math.PI*2,rr=r*(.73+rnd()*.15),x=Math.cos(a)*rr,z=Math.sin(a)*rr;
   if(z>r*.42&&Math.abs(x)<r*.65)continue;
   if(i%4===0)rock(p,x,z,.7+rnd()*.5,theme.light);else pine(p,x,z,.66+rnd()*.55,i%2?'#326e68':'#4e8272');
  }
  for(let i=0;i<(routeNode?5:14);i++){let a=rnd()*Math.PI*2,rr=r*(.55+rnd()*.3);flower(p,Math.cos(a)*rr,Math.sin(a)*rr,i%2?theme.light:'#f3dc94')}
  // edge crystals on cliff and a little set of lights
  for(let i=0;i<4;i++){let a=(i+.1)*Math.PI/2,xx=Math.cos(a)*r*.83,zz=Math.sin(a)*r*.83;
   let m=mesh(p,geo('OctahedronGeometry',[.16,0]),solid(theme.c,.15,.34,.22),xx,-.33,zz,0,a);m.scale.y=1.8;
  }
 }
 function platform(p,r,col='#d8cfb3'){
  cyl(p,0,.10,0,r*.67,r*.72,.20,'#718b89',12);cyl(p,0,.24,0,r*.63,r*.66,.10,col,12);
 }
 function portal(p,n,routeNode){
  let col=n.status==='mastered'?'#86e7a0':n.status==='review'?'#ffd173':n.theme.c;
  const m=solid(col,.15,.37,.48);
  let pos=routeNode?0:1.78,sz=routeNode?.73:.44;
  pathDisk(p,0,pos,sz*1.25,'#e3cda3');
  cyl(p,0,.16,pos,sz*.93,sz*1.05,.21,'#516878',12);
  torus(p,0,.27,pos,sz*.90,.045,m,Math.PI/2);
  const gem=mesh(p,geo('OctahedronGeometry',[sz*.45,0]),m,0,.8,pos);gem.scale.y=1.4;
  animated.push({mesh:gem,y:.8,speed:.75,spin:true});
  glow(p,0,.6,pos,col,sz*2.7,.25);
  if(routeNode){
   for(let d of [-1,1]){cyl(p,d*sz*.86,.56,pos,.11,.14,.6,'#e1d2ac',8);sphere(p,d*sz*.86,.93,pos,.135,m,8,5)}
   let ring=torus(p,0,1.07,pos,sz*.85,.043,m,0,0);
   ring.material=m;animated.push({mesh:ring,y:1.07,speed:.25,spin:false});
  }
 }
 function landmark(p,n){
  const theme=n.theme,col=theme.c,light=theme.light,accent=solid(col,.05,.60,.08);
  const root=new THREE.Group();root.position.set(0,0,-.38);p.add(root);
  platform(root,2.35);
  if(/Din Kültürü|Felsefe/.test(n.name)){
   // A neutral philosophy/ethics garden: circular colonnade and lantern of learning.
   cyl(root,0,.39,0,1.27,1.35,.20,'#d4c6a5',16);
   const ps=Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4)*1.0,Math.sin(i*Math.PI/4)*1.0]);
   pillars(root,ps,.46,1.68,'#e8dac4',.12);
   cyl(root,0,1.74,0,1.28,1.34,.14,'#c9ad79',16);
   cyl(root,0,1.95,0,.31,1.31,.33,'#b7a36e',16);
   const gem=mesh(root,geo('OctahedronGeometry',[.34,0]),solid('#f2d190',.17,.36,.25),0,2.42,0);animated.push({mesh:gem,y:2.42,speed:.35,spin:true});
   sphere(root,0,.70,0,.28,solid('#f6dd9e',0,.4,.24));glow(root,0,1.0,0,'#ffe2a7',1.8,.22);
  }else if(/Biyoloji|Hayat Bilgisi/.test(n.name)){
   // Living greenhouse: transparent-tinted ribbed canopy over a miniature tree.
   box(root,0,.42,0,2.38,.18,1.95,'#c4d2bd');box(root,0,.66,0,2.16,.37,1.75,'#7ba999');
   for(let i of [-.91,-.45,0,.45,.91]){
    let r=torus(root,i,1.12,0,.88,.045,solid('#b5dcc7',.15,.35),0,Math.PI/2);
   }
   box(root,0,.98,.84,2.15,.57,.055,solid('#87bfc2',.24,.26,.06));
   box(root,0,.98,-.84,2.15,.57,.055,solid('#87bfc2',.24,.26,.06));
   pine(root,0,0,1.15,'#427d64');for(let x of [-.72,.72]){pine(root,x,0,.71,'#6ba475');flower(root,x,.68,'#f3d186')}
   const bud=mesh(root,geo('IcosahedronGeometry',[.30,0]),solid('#a8dc82',.05,.55,.16),0,2.32,0);animated.push({mesh:bud,y:2.32,speed:.5,spin:true})
  }else if(/Kimya/.test(n.name)){
   // Chemistry works: faceted flasks and coloured, luminous liquid crystals.
   box(root,0,.44,0,2.12,.22,1.56,'#d9e3d4');
   for(let i=0;i<3;i++){let x=(i-1)*.68,c=['#83cbdb','#e5a4d5','#e5c97b'][i];
    cyl(root,x,.63,0,.31,.38,.28,'#82a8ab',12);mesh(root,geo('SphereGeometry',[.35,12,8]),solid(c,.12,.34,.13),x,.9,0).scale.y=.94;
    cyl(root,x,1.24,0,.12,.12,.48,'#dfe8d8',12);torus(root,x,1.48,0,.14,.035,solid(c,.1,.4,.2),Math.PI/2);
    const molecule=mesh(root,geo('OctahedronGeometry',[.15,0]),solid(c,.2,.35,.35),x,1.85+i*.15,0);animated.push({mesh:molecule,y:1.85+i*.15,speed:.5,spin:true});
   }glow(root,0,1.36,0,'#a4e5e7',1.5,.15)
  }else if(/Coğrafya/.test(n.name)){
   // Topographic miniature: multi-faceted mountain range above a map tablet.
   box(root,0,.39,0,2.5,.19,2.07,'#cbb791');
   for(let i=0;i<4;i++){let x=(i-1.5)*.55,h=.9+(i%3)*.4;mesh(root,geo('ConeGeometry',[.64,h,5]),solid(i%2?'#87918b':'#697f85'),x,.5+h/2,-.15-i*.08,0,i*.9);mesh(root,geo('ConeGeometry',[.26,h*.32,5]),solid('#ebede0'),x,.48+h-h*.13,-.15-i*.08,0,i*.9)}
   const globe=new THREE.Group();globe.position.y=2.55;root.add(globe);sphere(globe,0,0,0,.38,solid('#64acc5',.15,.5,.08),16,10);torus(globe,0,0,0,.39,.018,solid('#d9e6bc',.1,.4,.28),Math.PI/2);torus(globe,0,0,0,.39,.018,solid('#d9e6bc',.1,.4,.28));
   animated.push({mesh:globe,y:2.55,speed:.42,spin:true})
  }else if(theme.kind===0){
   // Academy of geometry. Gold crown, marble portico and suspended theorem crystal.
   for(let i=0;i<3;i++)box(root,0,.30+i*.09,.18-i*.08,3-i*.20,.10,2.3-i*.18,'#e1c99e');
   box(root,0,1.01,-.40,1.85,1.10,1.16,'#9e937d');
   let ps=[];for(let x of [-1.15,-.4,.4,1.15])ps.push([x,.85]);for(let z of [-.55,.12]){ps.push([-1.15,z],[1.15,z])}
   pillars(root,ps,.52,1.63,'#f2e5be',.14);
   box(root,0,1.68,.08,2.8,.18,2.25,'#e6d0a1');
   roof(root,0,1.77,.08,2.9,.53,2.35,'#c2974e');
   stairs(root,0,1.52,1.68,'#e6d1aa');
   const crown=mesh(root,geo('IcosahedronGeometry',[.56,0]),solid('#ffcc79',.25,.27,.28),0,2.73,0);
   const wire=new THREE.LineSegments(new THREE.WireframeGeometry(crown.geometry),new THREE.LineBasicMaterial({color:'#fff4d0',transparent:true,opacity:.72}));disposables.add(wire.geometry);disposables.add(wire.material);crown.add(wire);
   animated.push({mesh:crown,y:2.73,speed:.55,spin:true});glow(root,0,2.73,0,'#ffc56e',2.0,.20);
  }else if(theme.kind===1){
   // Scientific observatory with an actual domed building and three orbiting rings.
   cyl(root,0,.66,0,1.14,1.2,.82,'#cddfd8',16);
   cyl(root,0,1.12,0,1.25,1.25,.16,'#73a8a6',16);
   const dome=mesh(root,geo('SphereGeometry',[1.13,20,10,0,Math.PI*2,0,Math.PI/2]),solid('#74c8c3',.14,.3),0,1.18,0);
   box(root,0,.66,1.03,.48,.65,.17,'#3e6272');
   for(let a of [0,Math.PI/2,Math.PI,Math.PI*1.5]){
    const win=box(root,Math.sin(a)*1.12,.79,Math.cos(a)*1.12,.38,.27,.06,'#55bdc9',a);
   }
   box(root,-1.55,.55,.06,.69,.58,.86,'#d4e0ce');box(root,1.55,.55,.06,.69,.58,.86,'#d4e0ce');
   const atom=new THREE.Group();atom.position.y=2.76;root.add(atom);
   sphere(atom,0,0,0,.19,solid('#fcdf9b',.2,.3,.5),10,7);
   for(let i=0;i<3;i++){let g=new THREE.Group();g.rotation.set(.85,i*Math.PI/3,i*.7);atom.add(g);
    torus(g,0,0,0,.60,.026,solid('#a6e8e8',.18,.31,.45));sphere(g,.6,0,0,.075,solid('#fbd998',.1,.3,.55),8,5);
   }animated.push({mesh:atom,y:2.76,speed:.44,spin:true});glow(root,0,2.6,0,'#6adada',1.7,.16);
  }else if(theme.kind===2){
   // Bibliotheca. The giant open book is three dimensional, complete with pages.
   box(root,0,.94,-.14,2.36,1.28,1.86,'#cbb7dd');roof(root,0,1.57,-.14,2.65,.62,2.10,'#8679aa');
   for(let x of [-.82,0,.82]){box(root,x,.91,.82,.40,.65,.045,'#f2dbaf');for(let j=0;j<4;j++)box(root,x-.12+j*.08,.87,.858,.05,.45,.04,['#719eae','#ba7e94','#d0a66d','#90b49c'][j])}
   let book=new THREE.Group();book.position.set(0,2.37,0);root.add(book);
   for(let dir of [-1,1]){let pages=new THREE.Group();pages.rotation.z=dir*.23;book.add(pages);
     box(pages,dir*.59,.03,0,1.20,.16,.91,'#775d9b');box(pages,dir*.59,.15,0,1.13,.15,.83,'#fff0d5');
     for(let i=0;i<4;i++)box(pages,dir*.59,.24,-.29+i*.17,.80-((i%2)*.19),.015,.025,'#b2a3a7');
   }
   animated.push({mesh:book,y:2.37,speed:.35,spin:false});glow(root,0,2.5,0,'#c2a5f0',1.8,.16)
  }else if(theme.kind===3){
   // An archive citadel (four watchtowers plus a chronological banner).
   box(root,0,.97,0,1.65,1.30,1.53,'#c9b29a');
   box(root,0,.66,.78,.49,.77,.08,'#675c55');
   for(let x of [-1.03,1.03])for(let z of [-.81,.78]){
    cyl(root,x,1.02,z,.38,.43,1.62,'#dbc3a2',10);
    cyl(root,x,1.87,z,.46,.41,.21,'#d5af82',10);
    for(let j=0;j<6;j++){let a=j*Math.PI/3;box(root,x+.34*Math.cos(a),2.00,z+.34*Math.sin(a),.18,.24,.18,'#ead7b5',-a)}
    box(root,x,1.19,z+.37,.12,.37,.055,'#876f61');
   }
   box(root,0,1.68,-.05,1.86,.18,1.66,'#dfc5a0');
   cyl(root,0,2.14,-.12,.035,.035,.84,'#e7d5ae',7);box(root,.30,2.40,-.11,.58,.33,.035,col);
   glow(root,0,1.12,.93,'#f8bb8f',1.1,.12);
  }else if(theme.kind===4){
   // A language beacon with a rotating wireframe globe.
   cyl(root,0,.33,0,1.0,1.12,.33,'#d8d2b7',12);
   for(let k=0;k<4;k++)cyl(root,0,.63+k*.32,0,.57-k*.07,.64-k*.07,.32,k%2?'#86baca':'#dbe4d1',14);
   cyl(root,0,1.91,0,.35,.44,.31,'#e4d3b0',12);
   cyl(root,0,2.08,0,.48,.48,.13,'#799baa',14);
   box(root,0,.65,.60,.26,.49,.04,'#54778b');
   const globe=new THREE.Group();globe.position.y=2.55;root.add(globe);
   sphere(globe,0,0,0,.43,solid('#6ab5d9',.24,.38,.08),16,10);
   for(let i=0;i<3;i++)torus(globe,0,0,0,.448,.017,solid('#d5f6ed',.08,.45,.20),i*Math.PI/3,Math.PI/2);
   torus(globe,0,0,0,.45,.019,solid('#f1d1a1',.08,.4,.16),Math.PI/2);
   animated.push({mesh:globe,y:2.55,speed:.56,spin:true});
   for(let dir of [-1,1]){box(root,dir*1.15,.54,0,.55,.48,.74,'#d0decf');roof(root,dir*1.15,.78,0,.67,.33,.85,col)}
   glow(root,0,2.5,0,'#8ddbf8',1.8,.18)
  }else{
   // Creative studio: colourful amphitheatre podium and abstract sculpture.
   for(let i=0;i<3;i++)cyl(root,0,.32+i*.15,0,1.34-i*.25,1.44-i*.25,.17,['#d3c5db','#c5b4d4','#e5c6d9'][i],12);
   for(let i=0;i<6;i++){let a=i*Math.PI/3;let x=Math.sin(a)*1.12,z=Math.cos(a)*1.12;cyl(root,x,.79,z,.09,.14,.67,'#f0dbca',8);sphere(root,x,1.15,z,.125,solid(col,0,.5,.18),8,6)}
   const art=new THREE.Group();art.position.y=1.72;root.add(art);
   for(let i=0;i<3;i++)mesh(art,geo('TorusKnotGeometry',[.27,.08,40,6,2,3]),solid([col,'#f4d59e','#9bcfc9'][i],.14,.39,.12),0,(i-1)*.36,0,i*.7,i*.5);
   animated.push({mesh:art,y:1.72,speed:.42,spin:true});
  }
 }
 // Combine static meshes by material per island to keep draw-call cost reasonable.
 function batch(group,staticRoot){
  staticRoot.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(group.matrixWorld).invert(),batches=new Map();
  staticRoot.traverse(o=>{if(!o.isMesh||o.children.length||animated.some(a=>a.mesh===o||a.mesh.children.includes(o)))return;
   // Dynamic groups' descendants are not flattened.
   for(let p=o.parent;p&&p!==staticRoot;p=p.parent)if(animated.some(a=>a.mesh===p))return;
   if(o.geometry.attributes.color)return; let k=o.material.uuid,arr=batches.get(k)||[];arr.push(o);batches.set(k,arr)
  });
  for(const arr of batches.values()){if(arr.length<2)continue;
   const gs=arr.map(o=>{const a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();a.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld));return a});
   const combined=mergeGeometries(gs,false);gs.forEach(g=>g.dispose());if(!combined)continue;
   disposables.add(combined);const m=mesh(group,combined,arr[0].material);arr.forEach(o=>o.removeFromParent())
  }
 }
 function routeLink(a,b,index,routeNode){
  const col=routeNode?'#b9decf':'#9dcbdf',m=solid(col,.10,.60,.32);
  const d=b.clone().sub(a);const horizontal=V(d.x,0,d.z);const len=horizontal.length();if(len<3)return;horizontal.normalize();
  const edge=routeNode?1.72:2.8;
  const p=a.clone().addScaledVector(horizontal,edge);p.y=-.04;
  const q=b.clone().addScaledVector(horizontal,-edge);q.y=-.04;
  let mid=p.clone().lerp(q,.5);mid.y=routeNode?-.18:.40;mid.x+=horizontal.z*.24;mid.z-=horizontal.x*.24;
  const curve=new THREE.QuadraticBezierCurve3(p,mid,q);
  if(routeNode){
   let g=new THREE.TubeGeometry(curve,16,.095,6,false);disposables.add(g);mesh(world,g,m);
   // Parallel beams and planks make a physical footbridge.
   for(let j=0;j<7;j++){const v=curve.getPoint(j/6),yaw=Math.atan2(horizontal.x,horizontal.z);box(world,v.x,v.y-.07,v.z,.58,.085,.18,'#b6a48c',yaw)}
  }else{
   let g=new THREE.TubeGeometry(curve,20,.022,5,false);disposables.add(g);mesh(world,g,solid('#5b9baa',.1,.5,.4));
   for(let j=1;j<=4;j++){let v=curve.getPoint(j/5);sphere(world,v.x,v.y,v.z,.075,m,8,5)}
  }
 }
 function starField(){
  const rnd=makeRng(9584),p=[],c=[];
  for(let i=0;i<680;i++){const x=(rnd()-.5)*100,y=(rnd()-.5)*33-3,z=(rnd()-.5)*100;p.push(x,y,z);const tint=.40+rnd()*.6;c.push(tint*.75,tint*.92,tint)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const m=new THREE.PointsMaterial({size:.075,vertexColors:true,transparent:true,opacity:.7,depthWrite:false,sizeAttenuation:true});disposables.add(g);disposables.add(m);scene.add(new THREE.Points(g,m));
 }
 function mistField(cx,cz){
  const r=makeRng(1634);
  for(let i=0;i<21;i++){let o=new THREE.SpriteMaterial({map:glowTexture,color:i%2?'#6cabc7':'#688cb5',transparent:true,opacity:.095,depthWrite:false,blending:THREE.AdditiveBlending});disposables.add(o);
   let s=new THREE.Sprite(o);s.position.set(cx+(r()-.5)*48,-3.1-r()*2.8,cz+(r()-.5)*38);const k=4+r()*9;s.scale.set(k,k*.38,1);scene.add(s);clouds.push({s,x:s.position.x,z:s.position.z,phase:r()*6.28});
  }
 }
 function clear(){
  if(dead)return;dead=true;cancelAnimationFrame(raf);observer?.disconnect();visibleObserver?.disconnect();listeners.splice(0).forEach(fn=>fn());try{controls?.dispose()}catch{}
  if(document.fullscreenElement===map)document.exitFullscreen?.().catch(()=>{});
  for(const d of disposables){try{d.dispose()}catch{}}disposables.clear();
  try{renderer?.dispose();renderer?.forceContextLoss()}catch{}
  if(active?.map===map)active=null
 }
 function fit(animate=false){
  const w=map.clientWidth,h=map.clientHeight;if(!w||!h)return;
  const aspect=w/h,center=V();const bounds=new THREE.Box3();
  islands.forEach(i=>{bounds.expandByPoint(i.base.clone().add(V(-i.radius,route?-1.65:-3.72, -i.radius)));bounds.expandByPoint(i.base.clone().add(V(i.radius,route?1.4:3.3,i.radius)))});
  bounds.getCenter(center);center.y=route?-.30:-.30;
  let offset=V(3.1,26,29).normalize().multiplyScalar(46);
  camera.position.copy(center).add(offset);camera.up.set(0,1,0);camera.lookAt(center);camera.updateMatrixWorld();
  let extX=0,extY=0;
  for(const it of islands){
   for(const q of [V(0,route?-1.65:-3.75,0),V(0,route?1.4:3.2,0),...Array.from({length:12},(_,k)=>V(Math.cos(k*Math.PI/6)*it.radius,0,Math.sin(k*Math.PI/6)*it.radius))]){
    const v=q.add(it.base).applyMatrix4(camera.matrixWorldInverse);extX=Math.max(extX,Math.abs(v.x));extY=Math.max(extY,Math.abs(v.y))
   }
  }
  const pad=route?1.09:1.08,half=Math.max(extY*pad,(extX*pad)/aspect,4.7);
  camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;
  camera.zoom=1;camera.updateProjectionMatrix();controls.target.copy(center);controls.update();
  initialPose={position:camera.position.clone(),target:controls.target.clone(),zoom:1};initialZoom=1;
  dirty=true
 }
 function poseTo(position,target,zoom,duration=650,done){
  dirty=true;if(reduce()){camera.position.copy(position);controls.target.copy(target);camera.zoom=zoom;camera.updateProjectionMatrix();controls.update();done?.();return}
  tween={at:performance.now(),duration,from:camera.position.clone(),to:position.clone(),fromTarget:controls.target.clone(),target:target.clone(),z:camera.zoom,zoom,done};dirty=true
 }
 function focus(index,go){
  const node=islands[index];if(!node||nextNav)return false;
  if(route){callbacks.select(index);dirty=true;return}
  if(!go)return;
  tour=false;controls.autoRotate=false;nextNav=true;
  const target=node.base.clone().add(V(0,.5,0)),delta=camera.position.clone().sub(controls.target);
  poseTo(target.clone().add(delta),target,clamp(camera.zoom*1.7,1.5,2.4),580,()=>{if(!dead)callbacks.open(index)});
  return true
 }
 function projectLabels(){
  const w=map.clientWidth,h=map.clientHeight;
  for(let i=0;i<islands.length;i++){
   const it=islands[i],b=buttons[i],a=it.anchor.clone().applyMatrix4(it.group.matrixWorld).project(camera);
   const x=(a.x*.5+.5)*w,y=(-a.y*.5+.5)*h,vis=a.z>-1&&a.z<1&&x>=-30&&x<=w+30&&y>=-20&&y<=h+10;
   b.style.left=x+'px';b.style.top=y+'px';b.style.visibility=vis?'visible':'hidden';b.style.zIndex=String(Math.round(300-(a.z+1)*100));
  }
 }
 function render(t){
  if(dead)return;raf=requestAnimationFrame(render);if(!map.isConnected){clear();return}
  if(!show||document.hidden)return;
  if(t-last<22&&!dirty&&!tween&&!tour)return;const dt=Math.min(.06,(t-last)/1000);last=t;
  if(tween){let u=clamp((t-tween.at)/tween.duration,0,1),k=ease(u);camera.position.lerpVectors(tween.from,tween.to,k);controls.target.lerpVectors(tween.fromTarget,tween.target,k);camera.zoom=THREE.MathUtils.lerp(tween.z,tween.zoom,k);camera.updateProjectionMatrix();if(u===1){const f=tween.done;tween=null;f?.();if(dead)return}}
  if(!reduce()){
   for(const a of animated){if(a.flight){let k=(Math.sin(t*.00019)+1)*.5;a.mesh.position.lerpVectors(a.a,a.b,k);a.mesh.rotation.y=Math.cos(t*.00019)>0?0:Math.PI;}else{if(a.spin)a.mesh.rotation.y+=dt*a.speed;a.mesh.position.y=a.y+Math.sin(t*.0014+a.y)*.075}}
   for(const c of clouds){c.s.position.x=c.x+Math.sin(t*.00012+c.phase)*1.1;c.s.position.z=c.z+Math.cos(t*.00015+c.phase)*.7}
  }
  const moved=controls.update(dt);if(reduce()&&!dirty&&!moved&&!tween&&!tour)return;scene.updateMatrixWorld();camera.updateMatrixWorld();projectLabels();
  renderer.render(scene,camera);dirty=false;
 }
 function toolbar(){
  const bar=document.createElement('div');bar.className='odysseyControls19';
  const controlsHTML='<button type="button" data-3d="reset" title="Kamerayı sıfırla" aria-label="Kamerayı sıfırla">⌂</button><button type="button" data-3d="in" title="Yakınlaştır" aria-label="Yakınlaştır">+</button><button type="button" data-3d="out" title="Uzaklaştır" aria-label="Uzaklaştır">−</button><button type="button" data-3d="tour" aria-pressed="false" title="Sinematik tur" aria-label="Sinematik tur">⟲ <span>Sinematik tur</span></button><button type="button" data-3d="full" title="Tam ekran" aria-label="Tam ekran">⛶</button><button type="button" data-3d="flat" title="Düz harita" aria-label="Düz harita">2D</button>';
  bar.innerHTML=controlsHTML;map.appendChild(bar);
  const hint=document.createElement('div');hint.className='odysseyHint19';hint.textContent='Sürükle: çevir  ·  Tekerlek: yakınlaş  ·  Bir durağı seç';map.appendChild(hint);
  const select=document.createElement('select');select.className='odysseySelect19';select.setAttribute('aria-label',route?'Konu seç':'Ders seç');
  const blank=new Option(route?'Bir durak seç…':'Bir ada seç…','');blank.disabled=true;blank.selected=true;select.add(blank);
  nodes.forEach((n,i)=>select.add(new Option(n.name,String(i))));map.appendChild(select);
  on(select,'change',()=>{if(select.value!=='')focus(Number(select.value),true)});
  on(bar,'click',e=>{const a=e.target.closest('[data-3d]')?.dataset['3d'];if(!a)return;
   if(a==='reset'){nextNav=false;tour=false;controls.autoRotate=false;bar.querySelector('[data-3d="tour"]').setAttribute('aria-pressed','false');poseTo(initialPose.position,initialPose.target,initialZoom)}
   else if(a==='in'||a==='out'){tween=null;nextNav=false;camera.zoom=clamp(camera.zoom*(a==='in'?1.18:1/1.18),.72,2.6);camera.updateProjectionMatrix();dirty=true}
   else if(a==='tour'){if(nextNav){tween=null;nextNav=false;}tour=!tour;controls.autoRotate=tour;controls.autoRotateSpeed=.65;bar.querySelector('[data-3d="tour"]').setAttribute('aria-pressed',String(tour))}
   else if(a==='full'){if(document.fullscreenElement===map){document.exitFullscreen?.().catch(()=>{});}else if(map.requestFullscreen){map.requestFullscreen().catch(()=>{map.classList.toggle('odysseyMax19');resizeFn()})}else{map.classList.toggle('odysseyMax19');resizeFn()}}
   else if(a==='flat'){clear();callbacks.flat()}
  });
  on(document,'keydown',e=>{if(e.key==='Escape'&&map.classList.contains('odysseyMax19')){map.classList.remove('odysseyMax19');resizeFn()}});
 }
 try{
  renderer=new THREE.WebGLRenderer({canvas:cvs,alpha:true,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.4));renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.setClearColor(0x000000,0);
  // Contact shadows are baked into terrain/landmark shading. PC GPU shadow map is bounded.
  const low=navigator.hardwareConcurrency&&navigator.hardwareConcurrency<5;
  renderer.shadowMap.enabled=!low;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  scene=new THREE.Scene();scene.fog=new THREE.FogExp2('#243d5a',.006);
  world=new THREE.Group();scene.add(world);
  scene.add(new THREE.HemisphereLight('#d5edff','#37446b',1.40));
  const sun=new THREE.DirectionalLight('#ffe4b3',2.2);sun.position.set(-18,32,16);scene.add(sun);sun.castShadow=!low;
  sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-26;sun.shadow.camera.right=26;sun.shadow.camera.top=29;sun.shadow.camera.bottom=-29;sun.shadow.camera.near=1;sun.shadow.camera.far=90;sun.shadow.bias=-.0009;sun.shadow.normalBias=.04;
  const rim=new THREE.DirectionalLight('#85b5ff',1.05);rim.position.set(17,10,-20);scene.add(rim);
  glowTexture=makeGlow();
  const n=nodes.length,cols=n<=3?n:n<=6?3:n<=8?4:4,rows=Math.ceil(n/cols),gap=route?6.35:8.65,spacingZ=route?8.0:11.0;
  for(let i=0;i<n;i++){
   const node=nodes[i],row=Math.floor(i/cols),col=row%2?cols-1-i%cols:i%cols;
   const count=Math.min(cols,n-row*cols),cx=(col-(cols-1)/2)*gap,cz=(row-(rows-1)/2)*spacingZ;
   const base=V(cx,(row%2)*.10,cz),r=route?2.04:3.24;
   const g=new THREE.Group();g.position.copy(base);g.userData.index=i;world.add(g);
   const stat=new THREE.Group();g.add(stat);terrain(stat,r,902+i*119,node.theme,route);decor(stat,r,902+i*119,node.theme,route);
   if(route){platform(stat,1.84,node.theme.light);portal(stat,node,true)}else{landmark(stat,node);portal(stat,node,false)}
   batch(g,stat);
   picks.push(g);
   const halo=torus(g,0,-.22,0,r*1.06,.022,solid(node.status==='review'?'#ffc879':node.status==='mastered'?'#9eedae':node.theme.c,.2,.45,.25),Math.PI/2);
   halo.castShadow=false;halo.visible=node.status==='mastered'||node.status==='review';
   islands.push({group:g,base,radius:r,anchor:V(0,route?.20:.28,r*.88),halo});
  }
  world.updateMatrixWorld(true);
  for(let i=1;i<islands.length;i++)routeLink(islands[i-1].base,islands[i].base,i,route);
  starField();mistField(0,0);
  if(!route&&islands.length>1){
   const ship=new THREE.Group();scene.add(ship);
   const balloon=sphere(ship,0,.38,0,.42,solid('#e5bd79',.05,.48,.05),14,8);balloon.scale.set(1.6,1,1);
   cyl(ship,0,.02,0,.15,.12,.12,'#efd6a5',8);
   box(ship,0,-.18,0,.45,.23,.28,'#789ea4');box(ship,.10,-.23,.0,.08,.10,.38,'#e9cfa4');
   for(let d of [-1,1])box(ship,d*.21,.02,0,.022,.39,.02,'#c6b99d');
   ship.userData.flyer=true;
   ship.position.copy(islands[0].base).lerp(islands[1].base,.5).add(V(0,1.8,-1));
   animated.push({mesh:ship,y:ship.position.y,speed:.16,spin:false,flight:true,a:islands[0].base.clone().add(V(0,1.9,-1)),b:islands[1].base.clone().add(V(0,1.9,-1))});
  }
  camera=new THREE.OrthographicCamera(-10,10,10,-10,.2,160);
  controls=new OrbitControls(camera,cvs);controls.enableDamping=true;controls.dampingFactor=.12;controls.minPolarAngle=.25;controls.maxPolarAngle=1.19;controls.minZoom=.72;controls.maxZoom=2.6;controls.enablePan=true;controls.autoRotateSpeed=.65;controls.enableZoom=true;
  on(controls,'start',()=>{tween=null;nextNav=false;tour=false;controls.autoRotate=false;map.querySelector('[data-3d="tour"]')?.setAttribute('aria-pressed','false')});
  map.classList.add('odyssey3D19');map.dataset.engine='webgl';map.style.height='';
  buttons.forEach((b,i)=>{b.style.width='';b.addEventListener('click',e=>{if(dead)return;e.stopPropagation();e.preventDefault();focus(i,true)},{capture:true});});
  toolbar();
  resizeFn=()=>{if(dead)return;const w=map.clientWidth,h=map.clientHeight;if(w<10||h<10)return;renderer.setSize(w,h,false);fit();};
  resizeFn();observer=new ResizeObserver(resizeFn);observer.observe(map);
  fullscreenFn=()=>{if(!dead)resizeFn()};on(document,'fullscreenchange',fullscreenFn);
  if('IntersectionObserver' in window){visibleObserver=new IntersectionObserver(entries=>{show=entries[0].isIntersecting;if(show)last=performance.now()},{threshold:.02});visibleObserver.observe(map)}
  const pointer=new THREE.Vector2(),ray=new THREE.Raycaster();let down=null;
  on(cvs,'pointerdown',e=>{down={x:e.clientX,y:e.clientY}});
  on(cvs,'pointermove',e=>{if(down)return;let r=cvs.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(picks,true)[0];cvs.style.cursor=hit?'pointer':'grab'});
  on(cvs,'pointerup',e=>{if(!down||Math.hypot(down.x-e.clientX,down.y-e.clientY)>6){down=null;return}down=null;let r=cvs.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);const hits=ray.intersectObjects(picks,true);if(hits.length){let o=hits[0].object;while(o&&!Number.isInteger(o.userData.index))o=o.parent;if(o)focus(o.userData.index,true)}});
  onLost=e=>{e.preventDefault();if(!dead){clear();callbacks.fallback()}};on(cvs,'webglcontextlost',onLost);
  // First-frame presentation camera eases into the composed world, without blocking controls.
  if(!reduce()){
   const ep=initialPose.position.clone(),et=initialPose.target.clone();camera.position.copy(et).add(V(-9,16,31).normalize().multiplyScalar(46));camera.zoom=1.16;camera.updateProjectionMatrix();controls.update();poseTo(ep,et,1,1200);
  }
  active={map,dispose:clear,renderer,camera,controls,scene,islands,focus};
  projectLabels();raf=requestAnimationFrame(render);return true;
 }catch(e){
  console.warn('MAVERA 3D scene unavailable:',e);clear();map.classList.remove('odyssey3D19');map.dataset.engine='flat';return false
 }
}
window.MaveraOdyssey={mount:start,dispose(){active?.dispose()},inspect(){if(!active)return null;return {objects:active.islands.length,renderer:active.renderer.info.render,zoom:active.camera.zoom,position:active.camera.position.toArray(),target:active.controls.target.toArray(),webgl:true}},highlight(index){if(!active)return;active.islands.forEach((o,i)=>{o.halo.visible=i===index||o.group.userData.earned===true;})}};
