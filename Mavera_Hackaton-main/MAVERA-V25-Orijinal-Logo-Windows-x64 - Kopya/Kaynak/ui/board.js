'use strict';
const clamp=x=>Math.max(0,Math.min(1,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x));
const sea='#6ce7b5',sun='#ffc375',sky='#8ed6ff',lilac='#d2b8ff',pale='#eaf5fc',dark='#112a38',dim='#b5cdd5';
function draw(cv,t,q,step,phase,emphasis){
 const g=cv.getContext('2d'),[a,b,c,d]=q.v;
 const p=smooth((phase-.015)/.78),s=step;
 const rect=(x,y,w,h,co,r=10)=>{g.fillStyle=co;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
 const text=(m,x,y,size=26,co=pale,limit=930,weight=700)=>{g.textBaseline='middle';g.textAlign='center';g.font=weight+' '+size+'px Manrope, "Segoe UI",sans-serif';g.fillStyle=co;g.fillText(tr8(String(m)),x,y,limit)};
 const dot=(x,y,r,col)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=col;g.fill()};
 const line=(x,y,X,Y,co=dim,w=3,f=1)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+f*(X-x),y+f*(Y-y));g.strokeStyle=co;g.lineWidth=w;g.lineCap='round';g.stroke()};
 const poly=(pts,co)=>{g.beginPath();for(let [x,y] of pts)g.lineTo(x,y);g.closePath();g.fillStyle=co;g.fill()};
 g.setTransform(cv.width/1000,0,0,cv.height/510,0,0);
 const grad=g.createLinearGradient(0,0,900,510);grad.addColorStop(0,'#16394a');grad.addColorStop(1,dark);rect(0,0,1000,510,grad,0);
 for(let i=18;i<1000;i+=28)for(let j=18;j<510;j+=28)dot(i,j,1.2,'#ffffff14');
 text(emphasis||q.steps[s].title,500,50,34,pale,925);
 if(t===0){
  const size=Math.min(440/(a+2*b),289/(2*a+b)),w=a*size,h=b*size,x=500-w/2,y=235+h/2;
  const vec=[[x,y,w,0,0,w,sea,a],[x,y,0,-h,-h,0,sun,b],[x,y-h,w,h,h,-w,lilac,c]];
  vec.forEach(([x,y,u,v,m,n,col,num],i)=>{
   let field=s===0?0:s===1?smooth(phase*2.1-(i===(d?1:2)?.9:0)):1;
   if(field>0){
    m*=field;n*=field;
    poly([[x,y],[x+u,y+v],[x+u+m,y+v+n],[x+m,y+n]],col+'35');
    line(x,y,x+m,y+n,col,2);line(x+u,y+v,x+u+m,y+v+n,col,2);line(x+m,y+n,x+u+m,y+v+n,col,2);
    if(num<16)for(let j=1;j<num;j++){
      let r=j/num;line(x+r*u,y+r*v,x+r*u+m,y+r*v+n,col+'44',1);
      line(x+r*m,y+r*n,x+r*m+u,y+r*n+v,col+'44',1)
    }
    if(field>.65){let X=x+(u+m)/2,Y=y+(v+n)/2,L=Math.min(72,Math.hypot(u,v)*.92);rect(X-L/2,Y-16,L,32,dark,6);if(L>25)text(Math.round(num*num),X,Y,23,col,L-4)}
   }
   line(x,y,x+u,y+v,col,5,s===0?smooth(phase*4-i):1);
  });
  let r=Math.min(w*.3,17);line(x+r,y,x+r,y-r,pale,2);line(x+r,y-r,x,y-r,pale,2);
  if(!s){text(a,x+w/2,y+31,30,sea);text(d?'x':b,x-34,y-h/2,30,sun);text(d?c:'x',x+w/2+41,y-h/2-12,30,lilac)}
  text('Dik kenarlar',134,168,23,dim);text(a+'   '+(d&&s<2?'x':Number.isInteger(b)?b:'≈'+String(+b.toFixed(2)).replace('.',',')),134,211,31,sea,213);text('Hipotenüs',863,168,23,dim);text(!d&&s<2?'x':Number.isInteger(c)?c:'≈'+String(+c.toFixed(2)).replace('.',','),863,211,34,lilac,205);
 }else if(t===1){
  const f=s===0?0:s===1?p:1,split=s===2?p:0;
  line(500,168,500,349,dim,8);poly([[432,363],[500,312],[568,363]],'#77939a');line(65,281,927,281,dim,7);dot(500,281,13,sun);
  for(let i=0;i<a;i++){let u=80+i*64;rect(u,203,54,70,sea);text(!s||s===1||split<.5?'x':d,u+27,239,27,dark)}
  g.save();g.globalAlpha=1-f;rect(81,134-32*f,64,51,sun);text('+'+b,113,160-32*f,25,dark);g.restore();
  let end=c-Math.round(b*f);text(end,750,167,45,sun);
  for(let i=0;i<a;i++){
   const W=327/a,X=586+W*i;rect(X,207,W-1-7*split,66,sky,6);if(split>.4)text(d,X+(W-7)/2,240,25,dark)
  }
  text('Sol taraf',230,324,22,dim);text('Sağ taraf',750,324,22,dim);
 }else if(t===2){
  let cols=Math.ceil(c/2),w=Math.min(92,790/cols),start=500-(cols-1)*w/2;
  rect(70,118,860,235,'#1e465a',28);
  for(let i=0;i<c;i++){
   let u=i%cols,v=Math.floor(i/cols),X=start+w*u,Y=191+92*v;
   const f=s?1:smooth(phase*1.55-i*.66/c);
   g.save();g.globalAlpha=s&&i>=a?.22+.78*(s===1?1-p:0):1;
   dot(X,Y,33*f,i<a?sky:sun);dot(X-10*f,Y-12*f,7*f,'#ffffff88');if(f>.9)text(i+1,X,Y+3,19,dark);
   g.restore()
  }
  text('Mavi   '+a,338,388,24,sky);text('Turuncu   '+b,647,388,24,sun);
 }else if(t===3){
  let total=b+c,dx=Math.min(102,820/total),left=500-dx*(total-1)/2;
  for(let i=0;i<total;i++){
   let f=s?1:smooth(phase*1.6-i*.74/total),y=249+Math.sin(i*.35)*Math.sin(p*Math.PI)*(-30)*(s===1?1:0),x=left+dx*i;
   let color=i<b?sea:goldColor();
   if(i>0)text('×',x-dx/2,242,23,dim);
   if(f>.01){rect(x-30*f,y-34*f,60*f,68*f,color);text(a,x,y,33*f,dark)}
  }
  function goldColor(){return sun}
  if(s===0){text(b+' çarpan',left+(b-1)*dx/2,156,25,sea);text(c+' çarpan',left+(b+(c-1)/2)*dx,156,25,sun)}
  else{line(left-30,319,left+dx*(total-1)+30,319,sea,4,s===1?p:1);text(total+' çarpan',500,365,27,sea)}
 }else if(t===4){
  let size=Math.min(154,820/b),x0=500-size*b/2;
  for(let i=0;i<b;i++){
    let xx=x0+i*size,uu=(size-10)/a,yy=235-(size-10)/2;
    g.save();if(s===1&&i>0)g.globalAlpha=1-.76*p;
    for(let r=0;r<a;r++)for(let j=0;j<a;j++){
     let frac=s?1:smooth(phase*1.5-(i*a*a+r*a+j)*.65/c);
     rect(xx+j*uu,yy+r*uu,(uu-1.5)*frac,uu-1.5,i===0?sea:sky,2)
    }
    text(a*a,xx+(size-10)/2,yy+size+23,24,i===0?sea:sky);g.restore()
  }
  text(s===1?'Bir kenar = '+a:b+' eş kare',500,119,25,sun);
 }else{
  let X=x=>185+x*615/c,Y=y=>372-y*252/d;
  for(let i=0;i<=c;i++){line(X(i),100,X(i),372,'#ffffff24',1);text(i,X(i),398,21,dim)}
  line(185,100,185,372,dim);line(185,372,854,372,dim);
  text(b,141,Y(b),22,sea);dot(185,Y(b),8,sea);
  if(s>0){let f=s===1?p:1;line(185,Y(b),X(c),Y(d),sea,5,f);for(let i=1;i<=c*f;i++)dot(X(i),Y(a*i+b),7,sea)}
  if(s>1){line(185,Y(d),X(c),Y(d),sun,2,p);text(d,141,Y(d),25,sun);dot(X(c),Y(d),10,sun)}
  text('Adım',903,373,21,dim);text('Başlangıç',308,Y(b)-32,19,dim)
 }
 text(q.steps[s].f,500,459,40,sea,915,800);
}
