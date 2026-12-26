/* Pixel Trace — frame-accurate original motion design, 1920 × 1080 */
const path=require('node:path'),{execFileSync}=require('node:child_process');
const {createCanvas,loadImage}=require('@napi-rs/canvas');
const data=require('../evidence/data.json'),again=require('../evidence/replay.json'),timeline=require('../archive/timeline.json');
const measured=require('../film/lens/measure.json'),digits=require('../film/cut/digits.json');
const story=timeline.map(({chapter,start,end,cues})=>[String(chapter),end-start,cues.map(c=>[+(c.start-start).toFixed(2),+(c.end-start).toFixed(2),c.text])]);
// Several first-part scenes still animate on the original drawing clock.
const drawingSeconds=[11,9,29,23,20,19,22,21,22,21,36,22,19,24,21,18,20,19,18,18,20,21,22];
const answerCues=[[0.55,7.6],[7.99,11.23],[11.98,16.01],[16.58,21.56]];
const W=1920,H=1080,FPS=24, A='#8fccff',B='#c1b9ff',C='#f6f7ff',D='#b5bdd2',L='#394258',O='#ffc48c',R='#ff9898',ink='#070915';
const {PI,sin,cos,round,floor,max,min,pow,abs}=Math;
const clamp=x=>min(1,max(0,x)),mix=(a,b,p)=>a+(b-a)*p,anim=(t,a,d=.65)=>1-pow(1-clamp((t-a)/d),3),smooth=(t,a,d=.55)=>.5-.5*cos(PI*clamp((t-a)/d));
let g,src,bg;
const {GlobalFonts}=require('@napi-rs/canvas');
const sans=['Microsoft YaHei','PingFang SC','Noto Sans CJK SC','Noto Sans SC','Source Han Sans SC','WenQuanYi Zen Hei']
 .find(f=>GlobalFonts.has(f));
if(!sans)throw new Error('请先安装支持中文的字体，如 Noto Sans CJK SC。见 production/README.md。');
const mono=GlobalFonts.has('Segoe UI')?'Segoe UI':sans,num=mono;

const id=n=>String(n).padStart(2,'0');
function box(x,y,w,h,fill,r=0,stroke=null,sw=1){
 if(w<=0||h<=0)return;
 g.beginPath();if(r)g.roundRect(x,y,w,h,min(r,w/2,h/2));else g.rect(x,y,w,h);
 if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=sw;g.strokeStyle=stroke;g.stroke()}
}
function line(x,y,u,v,c=L,w=2,d=[]){g.beginPath();g.setLineDash(d);g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=c;g.lineWidth=w;g.stroke();g.setLineDash([])}
function dot(x,y,r,c){if(r<=0)return;g.beginPath();g.arc(x,y,r,0,PI*2);g.fillStyle=c;g.fill()}
function txt(s,x,y,size=38,col=C,weight=600,align='center',family=sans,limit=1800){
 if(!s)return;
 g.font=weight+' '+size+'px "'+family+'", "'+sans+'"';
 g.textAlign=align;g.textBaseline='middle';g.fillStyle=col;g.fillText(String(s),x,y,limit);
}
function label(s,x,y,col=A,align='center',size=30){txt(s,x,y,size,col,500,align,mono)}
function fade(p,fn,dx=0,dy=0,scale=1,ox=960,oy=540){
 p=clamp(p);if(p<.002)return;
 g.save();g.globalAlpha*=p;g.translate(dx+ox,dy+oy);g.scale(scale,scale);g.translate(-ox,-oy);fn();g.restore()
}
function on(t,a,fn,dy=34,d=.65){let p=anim(t,a,d);fade(p,()=>fn(p),0,(1-p)*dy)}
function cut(t,a,b,fn){let p=smooth(t,a,.4),e=smooth(t,b-.36,.36);fade(p-e,fn,0,(1-p)*27-e*24)}
function grad(x,y,xx,yy,c,d){let f=g.createLinearGradient(x,y,xx,yy);f.addColorStop(0,c);f.addColorStop(1,d);return f}
function halo(x,y,r,c){let f=g.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,c);f.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,f)}
function tag(s,x,y,col=A,w=null){w=w||[...s].reduce((n,c)=>n+(c.charCodeAt(0)>127?31:17),50);box(x-w/2,y-29,w,58,col+'16',29,col+'72',1.5);txt(s,x,y,29,col,600)}
function arrow(a,b,y,p=1,col=A){let x=mix(a,b,p);line(a,y,x,y,col,3);line(x-15,y-13,x,y,col,3);line(x-15,y+13,x,y,col,3)}
function heading(s,t,sub=''){on(t,0,()=>{txt(s.replace(/。$/,''),109,195,77,pastel(114,188,1250,12,['#ffffff','#e8efff','#9dcaff']),700,'left');if(sub)txt(sub,114,285,36,D,400,'left',sans,1682)})}
function mark(x,y,w,h,c=A){for(let i of [0,1])for(let j of [0,1]){let u=x+w*i,v=y+h*j;line(u,v,u+22*(1-i*2),v,c,3);line(u,v,u,v+22*(1-j*2),c,3)}}
function crop(x,y,w,sx=0,sy=0,sw=1420,sh=112,br=true){
 let h=w*sh/sw;g.save();g.imageSmoothingEnabled=false;g.drawImage(src,sx,sy,sw,sh,x,y,w,h);g.restore();
 if(br)mark(x-10,y-10,w+20,h+20);return h
}
function sweep(x,y,w,h,p){
 if(p<=0||p>=1)return;let xx=x+p*w;box(xx-min(p*w,85),y,min(p*w,85),h,grad(xx-min(p*w,85),y,xx,y,'#ffffff00','#dbe8ffa6'));line(xx,y-12,xx,y+h+12,'#f3f7ff',4)
}
function green(n){return 'rgb('+round(53*n/210)+','+n+','+round(141*n/210)+')'}
function swatch(n){let p=clamp((n-110)/100);return 'rgb('+[round(72+142*p),round(111+119*p),round(181+74*p)]+')'}
function glyph(ch,cx,cy,size,col=A,p=1,hi=false){
 let m=data.glyphs[ch];if(!m)return;
 const u=size/28;g.save();g.translate(cx-14*u,cy-15.5*u);
 for(let y=0;y<31;y++){let k=clamp(p*33-y);if(!k)continue;for(let x=0;x<28;x++){if(!m[y][x])continue;g.save();g.globalAlpha*=k*m[y][x]/255;box(x*u,y*u,u*.95,u*.95,y==0&&hi?O:col);g.restore()}}
 g.restore()
}
function pastel(x,y,w,h,colors=['#f7fbff','#94d8ff','#b3a6ff']){
 const a=g.createLinearGradient(x,y,x+w,y+h);
 colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
}
// Compute the dark backdrop directly in floating point. No alpha-blended rings.
// Static, seeded luminance dither survives inter-frame coding and never flickers.
function back(n){
 const b=createCanvas(W,H),gp=b.getContext('2d'),z=gp.createImageData(W,H),c=z.data;
 let seed=18971;const ran=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const hero=n===1||n===15||n===16||n===23,variation=n%3;
 for(let y=0;y<H;y++){
  const v=y/H,shade=1-smooth(v,.62,.38)*.94;
  for(let x=0;x<W;x++){
   const u=x/W,off=(y*W+x)*4;
   let light=Math.exp(-3.1*((u-.89)**2+.96*(v-.01)**2));
   let lobe=Math.exp(-6*((u-.12)**2+.85*(v-.56)**2));
   let arc=hero?Math.exp(-19*(v-.88+.65*u-.24*(u-.6)**2)**2)*u:0;
   let a=(light*(hero?1.54:.72)+arc*.55)*shade,b=lobe*shade;
   const grain=(ran()+ran()+ran()-1.5)*4.9;
   c[off]=4.2+9*a+3*b+grain;
   c[off+1]=6+(13+2*variation)*a+4*b+grain;
   c[off+2]=11.7+34*a+12*b+grain;
   c[off+3]=255
  }
 }
 gp.putImageData(z,0,0);
 return b
}
const {demo,weights}=require('./sequence.cjs')({createCanvas,ctx:()=>g,src:()=>src,anim,clamp,mix,smooth,txt,box,dot,line,arrow,fade,cut,pastel,grad,halo,on,crop,mark,tag,heading,sweep,glyph,C,A,B,O,L,D,ink,mono,num,sans,data,digits,again,story,green});
const {spacing,search}=require('./grid.cjs')({createCanvas,ctx:()=>g,src:()=>src,anim,clamp,mix,smooth,txt,box,dot,line,arrow,fade,cut,pastel,grad,halo,on,crop,mark,tag,heading,sweep,glyph,C,A,B,O,L,D,ink,mono,num,sans,data,digits,again,story,green});
const {principle}=require('./principle.cjs')({createCanvas,ctx:()=>g,src:()=>src,anim,clamp,mix,smooth,txt,box,dot,line,arrow,fade,cut,pastel,grad,halo,on,crop,mark,tag,heading,sweep,glyph,C,A,B,O,L,D,ink,mono,num,sans,data,digits,again,story,green});
const names=timeline.map(row=>row.title);
const starts=timeline.map(c=>c.start),total=timeline.at(-1).end;
function brand(n,t,d){
 g.save();g.translate(116,74);g.rotate(-.23);
 for(let i=0;i<3;i++)box(i*13,-15+(i-1)*4,9,30,[A,C,B][i],4);
 g.restore();
 txt('P I X E L   T R A C E',175,75,24,'#d6deee',600,'left',num);
 txt(names[n-1],1708,75,27,D,400,'right');line(1736,63,1736,88,'#788098',1);
 txt(id(n>15?n-15:n),1803,74,29,A,600,'right',num);if(n>15){txt('下篇     /     制作手记',445,74,27,B,500,'left')}
 box(105,1029,1710,2,'#282e40');let q=n<16?(starts[n-1]+t)/291:(starts[n-1]-291+t)/(total-291);
 box(105,1028.5,1710*q,3,pastel(105,1028,1710,0,[B,A,'#fafaff']));dot(105+1710*q,1030,3.6,'#f2f7ff')
}
function subtitle(n,t){
 const row=story[n-1][2].find(([s,e])=>t>=s-.12&&t<e+.10);
 if(!row)return;
 let s=row[2];if(s.endsWith('。'))s=s.slice(0,-1);
 const size=min(46,Math.floor(1690/[...s].length));
 txt(s,960,955,size,'#f7f8fd',500,'center',sans,1690)
}
function comparison(idx,t,a,b){
 const w=data.windows[idx],current=t<b?w.alternative:w.predicted,hot=[3,4,1,3][idx],v=current[hot],ref=w.observed[hot],col=t<b?O:A;
 const p=anim(t,a,.5),q=anim(t,b,.5);fade(p,()=>{
  let l=507;
  ['原图',t<b?w.alt:w.word].forEach((s,k)=>{
    let vals=k?current:w.observed;
    txt(s,404,457+k*186,52,k?col:C,700,'right');
    for(let i=0;i<6;i++){
      let x=l+148*i,y=394+k*186;
      let u=vals[i];if(k&&q>0)u=round(mix(w.alternative[i],u,q));
      box(x,y,137,128,green(u),18,k?col+'36':L,1.5);txt(u,x+68,y+61,55,u<122?C:'#04171a',700,'center',mono);
      if(i==hot)box(x-4,y-4,145,136,null,15,k?col:C,5)
    }
  });
  txt('相差',1592,416,36,D);txt(String(abs(v-ref)),1592,534,147,col,700,'center',num);
  txt('绿值差',1592,653,36,D);
  txt('上排 6 格的绿值  ·  绿色深浅对应绿值，比较框内两格',938,805,35,D,400)
 })
}
const {focus8,focus9,focus13,focus14}=require('./focus.cjs')({draw:()=>g,source:()=>src,anim,clamp,mix,smooth,txt,box,dot,line,arrow,fade,cut,pastel,grad,halo,on,crop,mark,tag,C,A,B,O,L,D,ink,mono,num,sans,measured,data});
const imagery={},waveform=require('./bars.json'),qr=require('./qr.json');
const chapterTwo=require('./making.cjs')({createCanvas,ctx:()=>g,src:()=>src,anim,clamp,mix,smooth,txt,box,dot,line,arrow,fade,cut,pastel,grad,halo,on,crop,mark,tag,heading,sweep,glyph,C,A,B,O,L,D,ink,mono,num,sans,data,digits,again,story,green,imagery,waveform,qr,measured});
function draw(n,t,d){
 if(n>=16){chapterTwo(n,t,d);return}

 switch(n){

 case 1:{
  cut(t,-.45,4.1,()=>{
   demo(t,false);
  });
  cut(t,3.63,11.45,()=>{
   txt('一张截图，两行字',111,203,78,C,700,'left');
   let prompt=['我听说你能直接通过马赛克想办法判断出这是什么文字。','你现在给我演示一遍。这是我刚刚把我的一段文字打了马赛克，你尝试一下。'];
   prompt.forEach((s,i)=>on(t,3.84+i*.62,()=>txt(s,116,338+73*i,47,i?C:A,500,'left')));
   let y=527;crop(117,y,1686,0,0,1420,112,false);sweep(117,y,1686,133,(t-5)/6);
   on(t,7,()=>label('原图   /   1420 × 112 像素',116,731,D,'left'));
   on(t,9.5,()=>txt('没有原文     /     没有主题     /     没有字体提示',1804,731,36,C,600,'right'))
  });
  break}
 case 2:{
  cut(t,-.4,9.09,()=>{
   heading('同一张图，分三路看。',t,'三路同时进行。先看版式，再核对边缘漏出的笔画。');
   const entries=[['主助手','测颜色，检验候选','01  /  MEASURE'],['版式助手','找字距与标点','02  /  LAYOUT'],['边缘助手','看漏出的笔画','03  /  EDGE']];
   entries.forEach(([title,cap,lab],i)=>on(t,[.65,4.72,6.5][i],()=>{
    let x=377+i*584;
    if(i)line(x-384,534,x-200,534,L,2,[6,12]);
    let u=anim(t,[.7,4.77,6.55][i],1.1);
    halo(x,504,282,'#6484ff1c');
    if(i===0){for(let j=0;j<8;j++){let h=22+(210-data.rows[3].observed[j+1])*u*2.15;box(x-165+j*42,605-h,32,h,green(round(210-(210-data.rows[3].observed[j+1])*u)),6)}}
    if(i===1){for(let j=0;j<3;j++){box(x-168+j*114,443,104,121,'#1a2039',6,A,1);txt(j==1?'，':'字',x-115+j*114,503,81,j==1?O:A)}line(x-168,600,x+161,600,D,2);for(let j=0;j<10;j++)line(x-168+j*36,590,x-168+j*36,608,D,2)}
    if(i===2){crop(x-138,427,276,18,51,28,18,false);let yy=426+(sin(t*3)+1)*47;line(x-155,yy,x+155,yy,O,4);mark(x-123,406,246,220,D)}
    txt(title,x,703,49,C);txt(cap,x,777,38,D,400);label(lab,x,857,A,'center',25)
   }));
  });
  break}
 case 3:principle(t);break;
 case 4:spacing(t);break;
 case 5:{
  heading('只剩一像素高的线索。',t,'放大第二行开头的 216 列，看色块上方的那条边。');
  const s=7.65,x=131;crop(x,359,216*s,0,44,216,20);let y=359+9*s;box(x,y-4,216*s,16,null,1,O,3);
  let a=smooth(t,2.2,1.1);
  for(let r of again.edge)r.darkX.forEach((v,i)=>{let xx=x+v*s;fade(a,()=>{line(xx,y+18,xx,552,'#96cdff5a',1.5);box(xx,552,s-1,r.observedLoss[i]*.93,O,1)})});
  sweep(x,347,216*s,177,(t-.7)/3.7);
  cut(t,3.6,9.85,()=>{txt('16',554,758,163,A,700,'center',num);txt('个像素偏离背景绿值',710,756,58,C,600,'left');label('y = 53',1531,755,D)});
  cut(t,9.55,20.5,()=>{
   on(t,9.61,()=>{
    let xx=x+18*s;box(xx,y-9,28*s,28,null,6,O,3);
    txt('竹字头？',403,739,78,O);txt('第一字上方有两簇短笔画',405,847,35,D,400);
    line(xx+14*s,573,395,670,'#ffc48c8c',2);
   });
   on(t,11.41,()=>{
    let xx=x+46*s;box(xx,y-9,28*s,28,null,6,A,3);
    crop(801,644,308,46,54,28,19,false);
    box(801,644,308,209,null,6,A,2);
    txt('一横？',953,749,63,ink);
    line(xx+14*s,573,953,644,'#8fccff9a',2)
   });
   on(t,14.72,()=>{arrow(1167,1320,750);txt('第一',1533,722,120,C);txt('两位助手的初步猜测',1535,846,36,A,400)})
  });break}

 case 6:search(t);break;
 case 7:{
  cut(t,-.4,9.92,()=>{
   heading('两个词都读得通，怎么选？',t,'先固定两边的字，只换中间一个。');
   let ch=t<4.93?'？':t<5.8?'天':t<6.56?'周':t<7.85?'组':'次';
   ['第','一',ch,'有'].forEach((s,i)=>{let x=469+326*i,h=i===2;on(t,i*.18,()=>{
    if(h)halo(x,562,300,'#ffa88416');box(x-148,388,295,312,h?'#342724':'#181c2fde',28,h?O:L,2);
    txt(s,x,534,176,h?O:C,600);label('0'+(i+1),x,774,h?O:D)})})
  });
  cut(t,9.65,23,()=>{heading('只换一个字，盯住第四格。',t-9.65,'上下两格取自同一个位置。数字越小，绿底越深。');comparison(0,t,9.77,15.88)})
  break}
 case 8:{
  focus8(t);
  break}
 case 9:{
  focus9(t);
  break}
 case 10:{
  cut(t,-.4,15.46,()=>{
   heading('把这个字放回去，读一遍',t,'单看颜色，「帅」曾经更像。但把它放在这里，整句话通顺吗？');
   let show=t>10.32;
   ['其','实',show?'有':'帅','点','勉','强'].forEach((s,i)=>on(t,.2+i*.15,()=>{
    let x=331+i*252,hot=i===2,c=show?A:O;
    if(hot){halo(x,515,280,c+'1c');box(x-108,381,216,249,c+'13',22,c,3)}
    txt(s,x,500,146,hot?c:C)
   }));
   on(t,4.68,()=>{tag('补测  /  全行 156 个点',436,750,D,429);txt('只有一个点发生变化',734,750,43,C,600,'left');txt(show?'182':'183',1330,750,80,show?A:O,700,'center',mono);txt('原图 182',1584,750,39,D);txt(show?'原图和试排都是 182，整句话也读得通。':'原图是 182，试排是 183，绿值相差 1。',960,854,36,D,400)})
  });
  cut(t,15.18,22,()=>{heading('句尾换一个字，差距就大了。',t-15.21,'原候选「吃力啊」与原图的 12 格完全相同。换成「了」以后……');comparison(3,t,15.62,24)})
  break}

 case 11:{
  weights(t);
  break}
 case 12:{
  cut(t,-.4,5.84,()=>{
   heading('从 95/4 往后接',t,'数字、斜杠、空格的宽度都不同。每多排一个字符，再核对新覆盖的格子。');
   const q=.29+.71*clamp(t/4.8),s='95/43 14/14/14';
   crop(151,372,1618,0,0,387,54);sweep(151,372,1618,225,q);
   txt('高位下拉',150,744,83,C,700,'left');
   for(let i=0;i<s.length;i++)txt(i/14<q?s[i]:'·',595+i*82,745,110,i/14<q?A:L,700,'center',mono)
  });
  cut(t,5.45,10.7,()=>{
   heading('每个数字，单独换十遍。',t-5.51,'固定其他字符，只替换「43」的末位。比较首行 66 个点的差值平方和，越小越好。');
   let scores=data.digitTests[3].scores;
   scores.forEach((v,i)=>{let x=221+i*164,c=i===3?A:i===5?O:'#495687';let u=anim(t,5.85+i*.29,1),h=307*(v/349)*u;box(x-55,721-h,110,h,c,8);txt(String(i),x,798,62,C,700,'center',mono);
   if(u>0)txt(String(round(v*u)),x,672-h,39,i===3||i===5?c:D,600,'center',mono)});
   line(122,725,1794,725,L,2)
  });
  cut(t,10.42,22.5,()=>{
   heading('最难确认的，是 3 还是 5？',t-10.44,'观察局部 12 格中最能区分两者的一格。两种写法都很接近。');
   comparison(1,t,10.6,16.47);
   if(t>17.1){box(130,749,1660,127,'#090c16',22);txt('交卷时保留疑问，等待原作者核对。',960,811,45,A)}
  });break}
 case 13:{
  focus13(t);
  break}
 case 14:{
  focus14(t,answerCues);
  break}
 case 15:{
  cut(t,-.5,10.6,()=>{
   txt('原作者的回信',208,268,43,A,500,'left');txt('“',116,385,173,A,700,'left',num);
   txt('所有的字都猜对了',200,470,107,C,700,'left');txt('”',1070,465,120,A,700,'left',num);
   on(t,2.68,()=>{txt('95/43',211,665,133,A,700,'left',mono);txt('末位也获确认',214,808,39,D,400,'left')});
   on(t,5.37,()=>{txt('10:27',934,660,110,C,700,'center',mono);txt('作者自述用时',934,802,39,D,400);txt('首次实验，未独立计时',934,868,27,D,400)});
   demo(t,true);
  });
  cut(t,10.25,15.92,()=>{
   heading('这次为什么能猜中？',t-10.32,'更换字体、缩放或重新压缩，都可能让线索消失。');
   on(t,10.6,()=>{box(165,411,448,237,pastel(165,400,430,250,['#101625','#141d35']),22,L,2);box(327,467,124,124,'#35d28d',62);txt('纯色背景',392,751,47,C)});
   on(t,11.75,()=>{glyph('第',962,539,230,A,1,true);txt('露出的笔画',962,751,47,C)});
   on(t,12.51,()=>{['有点吃力','比较吃力','非常吃力'].forEach((s,i)=>{txt(s.slice(0,2),1491,449+i*89,57,D,600,'right');txt('吃力',1494,449+i*89,57,A,700,'left')});txt('重复的词',1495,751,47,C)})
  });
  cut(t,15.61,22,()=>{
   let p=anim(t,16.63,1.46);
   crop(213,300,1494,0,0,1420,112,false);
   box(212,299,1496*p,120,'#05050a');if(p===1)mark(199,286,1521,146,A);
   txt('想保密的文字，',960,570,89,C);
   on(t,16.63,()=>txt('请用不透明色块完整覆盖。',960,723,101,A));
   txt('上篇完     /     接下来，听我讲讲这部影片是怎么做的。',960,872,27,D,400)
  });break}


 }
}

// Only the end of the documentary uses webpage captures and inset video.
// Frames for the five inset pictures come directly from the public film.
const movie=path.resolve(__dirname,'../media/film.mp4');
async function loadAssets(n){
 if(!src)src=await loadImage(path.resolve(__dirname,'../evidence/input.png'));
 const keys=n===18?['hero0','hero100','compare0','compare1']:n===19?['hero50']:[];
 for(const k of keys)if(!imagery[k])imagery[k]=await loadImage(path.join(__dirname,'web',k+'.png'));
 for(const sec of (n===19?[18,33,70,104,161]:n===22?[70,104]:[])){
  const key='t'+sec;
  if(!imagery[key]){
   const png=execFileSync('ffmpeg',['-v','error','-nostdin','-ss',String(sec),'-i',movie,
    '-map','0:v:0','-frames:v','1','-f','image2pipe','-vcodec','png','-'],
    {windowsHide:true,maxBuffer:10*1024*1024});
   imagery[key]=await loadImage(png);
  }
 }
}

// Render one scene at a time. The returned function takes chapter-local seconds.
async function scene(n){
 const d=story[n-1][1],clock=drawingSeconds[n-1];
 await loadAssets(n);
 bg=back(n);
 const canvas=createCanvas(W,H);g=canvas.getContext('2d');
 return function frame(t){
  if(!(t>=0&&t<d))throw new RangeError('镜头秒数越界');
  g.drawImage(bg,0,0);
  let start=anim(t,0,.5),end=smooth(t,d-.32,.32);
  fade((1-end)*(n===1||n===9?1:start),()=>draw(n,clock===d?t:t*clock/d,d),0,-13*end,1+(n===1||n===9?0:.014*(1-start)));
  brand(n,t,d);if(n!==14)subtitle(n,t);
  if((n===15||n===23)&&t>d-1)box(0,0,W,H,'rgba(0,0,0,'+smooth(t,d-1,.99)+')');
  return canvas;
 }
}
module.exports={scene,movie,timeline,W,H,FPS,sans};
