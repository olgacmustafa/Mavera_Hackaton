'use strict';
// Local scientific teaching illustrations. Each is a schematic, not a measurement.
function scienceIllustration(g,topic,q,phase,step){
 if(topic<6||topic>8)return false;
 const key=q.steps[0].f.toLocaleLowerCase('tr'),p=smooth(phase*2),cx=500;
 const txt=(s,x,y,sz=23,fill=pale,w=300)=>{g.fillStyle=fill;g.textBaseline='middle';g.textAlign='center';g.font='700 '+sz+'px Manrope,sans-serif';g.fillText(s,x,y,w)};
 const box=(x,y,w,h,fill,r=8)=>{g.fillStyle=fill;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 const line=(x,y,x2,y2,color=dim,w=4)=>{g.beginPath();g.strokeStyle=color;g.lineWidth=w;g.lineCap='round';g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()};
 const dot=(x,y,r,fill)=>{g.fillStyle=fill;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()};
 if(topic===6){
  if(/eşleş|karşı|baz|dizi/.test(key)){
   box(338,205,324,142,'#23485a',18);
   [['A','T',sea,sun],['G','C',sky,lilac]].forEach(([a,b,col,col2],i)=>{
    const y=245+i*60;line(400,y,400+200*p,y,'#b7d8df',3);dot(400,y,23,col);dot(600,y,23,col2);txt(a,400,y,23,dark);txt(b,600,y,23,dark)
   });txt('Eşleşme kuralı',500,369,18,dim)
  }else if(/çevre|koşul|ışık|büyüme/.test(key)){
   for(let i=0;i<2;i++){const x=380+i*240;box(x-44,302,88,34,'#ac875e');let hh=(i?78:43)*p;line(x,302,x,302-hh,sea,7);for(let j=0;j<3;j++){let yy=290-j*hh/3;line(x,yy,x+(j%2?25:-25)*p,yy-12,sea,8)}dot(x,218,15,i?sun:'#84949c')}
   txt('Farklı çevre koşulları',500,369,18,dim)
  }else{
   box(258,216,484,125,'#2c4f61',20);box(300,238,400*p,82,'#386f72',14);box(368,256,264*p,45,sea,9);
   txt('Kromozom',500,231,17,pale);txt('DNA',335,280,19,pale);if(p>.2)txt('GEN',500,279,22,dark);txt('Yapıların ilişkisi',500,369,18,dim)
  }
 }else if(topic===7){
  if(/derin|yoğun|sıvı/.test(key)){
   for(let i=0;i<2;i++){let x=290+i*250;box(x,220,170,120,'#33566a');box(x+5,242,160,93,'#477fa0');line(x+85,244,x+85,330,sky,2);
     let y=/yoğun/.test(key)?302:270+i*41;dot(x+85,y,9,i?sun:sea);line(x+85,y,x+85+(i?65:37)*p,y,i?sun:sea,5)}
   txt(/yoğun/.test(key)?'Yoğunluk değişebilir':'Yüzeyden derinlik',500,369,18,dim)
  }else{
   [0,1].forEach(i=>{let x=380+240*i,w=i?130:56,h=i?46:103;line(x-90,337,x+90,337,dim,3);box(x-w/2,337-h,w,h,i?sea:sun);line(x,202,x,202+(337-h-203)*p,pale,5);box(x-w/2,336,w,6,i?sea:sun,3)})
   txt('Dar ve geniş temas alanı (eşit kuvvet)',500,369,18,dim,550)
  }
 }else{
  if(/açı|ışın|enerji|aydın|ışık/.test(key)){
   const y=327;for(let i=0;i<2;i++){let x=375+i*250;line(x-95,y,x+95,y,dim,7);for(let j=0;j<3;j++){let dx=(j-1)*22,offset=i?45:0;line(x+dx-offset,219,x+dx+offset*p,y,sun,4)}box(x-(i?70:26),y-3,i?140:52,7,sea,3)}
   txt('Dik ışınlar ve eğik ışınlar',500,369,18,dim)
  }else{
   dot(500,271,35,sun);for(let i=0;i<2;i++){let x=365+i*270;dot(x,271,45,'#4b8fa6');line(x+24,204,x-24,337,pale,4);line(x-44,255,x+44,287,sea,3);dot(x+15,247,5,sun)}txt('Dünya’nın eksen yönü korunur',500,369,18,dim)
  }
 }
 return true
}
