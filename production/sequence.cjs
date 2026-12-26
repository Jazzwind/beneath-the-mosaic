// The lettering and every tile on the opening frame come from one rasterized word.
module.exports=({createCanvas,ctx,src,anim,clamp,mix,smooth,txt,box,dot,line,arrow,fade,cut,pastel,grad,halo,on,crop,mark,tag,heading,sweep,glyph,C,A,B,O,L,D,ink,mono,num,sans,data,digits,again,story,green})=>{
 const {PI,sin,cos,floor,round,abs,min,max}=Math;
 let matte=null;
 function raster(){
  const w=792,h=432,tile=36,layer=createCanvas(w,h),c=layer.getContext('2d');
  c.font='700 332px "'+sans+'"';c.textAlign='center';c.textBaseline='middle';
  const col=c.createLinearGradient(40,50,730,285);
  ['#ebf5ff','#83caff','#a998ff'].forEach((z,i)=>col.addColorStop(.5*i,z));
  c.fillStyle=col;c.fillText('线索',397,215);
  const buf=c.getImageData(0,0,w,h).data,tiles=[];
  for(let y=0;y<h;y+=tile)for(let x=0;x<w;x+=tile){
    let sum=0,r=0,g=0,b=0;
    for(let i=y;i<y+tile;i++)for(let j=x;j<x+tile;j++){
     const k=4*(w*i+j),q=buf[k+3]/255;
     sum+=q;r+=buf[k]*q;g+=buf[k+1]*q;b+=buf[k+2]*q;
    }
    let n=tile*tile;
    tiles.push({x,y,c:'rgb('+[r,g,b].map((v,i)=>round(v/n+(1-sum/n)*[12,20,40][i])).join(',')+')',q:sum/n})
  }
  return {w,h,tile,layer,tiles}
 }
 function pixelWord(x,y,w,q,t){
  if(!matte)matte=raster();
  const {w:W,h:H,tile,layer,tiles}=matte;
  const g=ctx(),scale=w/W;g.save();g.translate(x,y);g.scale(scale,scale);
  box(-9,-9,W+18,H+18,'#090f21',29,pastel(0,0,W,H,['#9edfff99','#627eed30','#d8c2ffad']),2);
  g.beginPath();g.roundRect(0,0,W,H,23);g.clip();
  box(0,0,W,H,'#0c1428');g.drawImage(layer,0,0);
  const edge=W*q;
  for(let a of tiles){
   const alpha=clamp((edge-a.x)/tile);
   if(alpha===0)continue;
   fade(alpha,()=>{
    box(a.x,a.y,tile,tile,a.c);
    if(a.q>.02)box(a.x+1,a.y+1,tile-2,tile-2,grad(0,a.y,0,a.y+tile,'#ffffff18','#36459414'),2,'#f5faff28',.7);
   })
  }
  if(q>.001&&q<.999){
   box(edge-84,0,84,H,grad(edge-84,0,edge,0,'#6eadff00','#85d8ff59'));
   line(edge,0,edge,H,'#e1f6ff',4);halo(edge,H/2,123,'#7ecaff42')
  }
  g.restore();
  let ex=x+w*q;
  if(q>0&&q<1){dot(ex,y-9,5,C);dot(ex,y+H*scale+9,5,C)}
 }
 function demo(t,end){
  if(end){
   const q=1-smooth(t,.15,2.63);
   pixelWord(1240,319,556,q,t);
   txt('从色块，回到文字',1519,720,37,D,400);
   return
  }
  const q=1-smooth(t,.55,2.33);
  let p=anim(t,0,1.13);
  txt('马赛克下，',105,365+(1-p)*22,152,C,700,'left');
  txt('还有字吗？',105,561+(1-p)*29,157,pastel(110,540,737,36,['#aee4ff','#84beff','#c6adff']),700,'left');
  line(119,726,185,726,A,3);txt('从一张打码截图，找回两行字',216,725,38,'#d2dbee',400,'left');
  const x=994,y=270,w=790;
  halo(1389,489,518,'#586fff2b');
  pixelWord(x,y,w,q,t);
  txt('汉字打码示意',x+1,780,34,D,500,'left');
  txt('色块',x+525,780,34,q>.7?A:D,500);arrow(x+580,x+669,780,1,A);
  txt('原字',x+w,780,34,q<.1?C:D,500,'right')
 }
 function caption(title,side){
  txt(title,108,183,73,pastel(115,155,1200,35,['#fff','#c3dfff']),700,'left',sans,1332);
  txt(side,1807,199,32,D,400,'right',sans,425)
 }
 const X=117,W=1686,U=W/1420;
 function locator(y,a,b,y0,y1,color=A){
  let g=ctx(),px=X+a*U,py=y+y0*U,w=(b-a)*U,h=(y1-y0)*U;
  g.save();g.beginPath();g.roundRect(X,y,W,112*U,13);g.clip();
  crop(X,y,W,0,0,1420,112,false);box(X,y,W,112*U,'#070d1bb2');
  crop(px,py,w,a,y0,b-a,y1-y0,false);g.restore();
  box(px-3,py-3,w+6,h+6,null,6,color,4);
  return [px,px+w,py+h+6]
 }
 function link([a,b,c],l,r,y){
  const g=ctx();g.beginPath();g.moveTo(a,c);g.lineTo(b,c);g.lineTo(r,y);g.lineTo(l,y);g.closePath();g.fillStyle=grad(0,c,0,y,'#8fbcff23','#9cfffa03');g.fill();
  line(a,c,l,y,'#a1cbff83',2);line(b,c,r,y,'#a1cbff83',2)
 }
 const ordered=digits.trials.slice().sort((a,b)=>Number(a.pair)-Number(b.pair));
 function weights(t){
  cut(t,-.45,4.12,()=>{
   caption('三组，越来越吃力。','从第二行，回到第一行');
   const groups=[['第一组','有点吃力'],['第二组','比较吃力了'],['第三组','非常吃力']];
   groups.forEach(([tag,str],i)=>on(t,i*.39,()=>{
    const x=390+i*572;
    txt(tag,x,401,43,D,400);
    txt(str,x,524,80,[C,A,B][i]);
    if(i<2)arrow(x+235,x+321,521,anim(t,.34+i*.36,.56),D)
   }));
   on(t,1.76,()=>{
    line(540,696,1380,696,L,2);
    txt('这会是一份健身记录吗？',960,796,56,A);
   })
  });
  cut(t,3.82,10.15,()=>{
   caption('第一行，先找动作名。','原图   ·   从左到右六格');
   const co=locator(264,18,126,18,36);
   link(co,522,1746,573);
   txt('动作名',118,480,40,D,400,'left');
   on(t,6.94,()=>txt('高位下拉',516,474,73,C,700,'left'));
   if(t<7.44)fade(1-smooth(t,6.93,.43),()=>txt('？ ？ ？ ？',518,476,64,D,500,'left'));
   txt('原图绿值',120,631,44,C,600,'left');
   on(t,7.34,()=>txt('试排绿值',120,772,44,A,600,'left'));
   for(let i=0;i<6;i++){
    const x=522+i*204,a=data.rows[1].observed[i+1],b=data.rows[1].predicted[i+1];
    box(x,573,196,116,green(a),13);
    txt(''+a,x+98,627,58,ink,600,'center',num);
    on(t,7.27+i*.12,()=>{
     box(x,715,196,116,green(b),13,i===5?O:'#4279a1',2);
     txt(''+b,x+98,769,58,ink,600,'center',num);
    },16)
   }
   on(t,8.52,()=>txt('五格相同，一格只差 1',1740,475,41,A,500,'right'))
  });
  cut(t,9.92,17.43,()=>{
   caption(t<14.04?'动作名后面，可能写了什么？':'把数字单独拿出来看。',t<14.04?'当时的做法   ·   组合试排':'补做试排   ·   先试两位数');
   const co=locator(273,126,162,0,54,A);
   if(t<14.04){
    link(co,483,1367,514);
    ['数字','单位','分隔符'].forEach((c,i)=>on(t,10.15+.61*i,()=>{
      let x=452+i*509;
      txt(c,x,546,44,D,500);
      txt(['0 – 9','kg','/'][i],x,685,108,[A,O,B][i],600,'center',num);
      if(i<2)txt('+',x+269,675,64,D,400);
    }));on(t,12.28,()=>txt('组合起来，和第一行的颜色比。',960,840,42,C,500));
    return
   }
   link(co,1082,1412,550);
   txt('高位下拉',869,639,125,C,700,'right');
   on(t,13.57,()=>{
    line(919,711,1024,711,D,3);
    line(919,692,919,711,D,3);line(1024,692,1024,711,D,3);
    txt('空格',972,792,38,D,400)
   });
   for(let i=0;i<2;i++)on(t,11.69+i*.2,()=>{
     const x=1080+i*174;
     box(x,550,155,187,'#15223c',21,'#84caff88',2);
     txt('?',x+78,635,129,A,600,'center',num)
   });
   on(t,11.8,()=>txt('两位数字',1245,791,42,A))
  });
  cut(t,17.13,24.42,()=>{
   const progress=clamp((t-17.52)/3.25),done=t>=20.97;
   const at=done?95:min(99,floor(100*progress)),candidate=ordered[at];
   caption('空一格，试遍 00 到 99。','补做试排   ·   比较框内六格');
   const co=locator(252,126,162,0,54,O);
   link(co,894,1156,508);
   for(let i=0;i<100;i++){
    let x=152+(i%10)*63,y=443+floor(i/10)*45,active=i===at;
    if(active)box(x-29,y-20,58,43,done?O:A,10);
    txt(ordered[i].pair,x,y-2,34,active?ink:(i<at||done)?'#bfcded':'#515f7d',active?700:400,'center',num)
   }
   const x1=1025,x2=1514;
   txt('原图绿值',x1,451,37,C,500);
   txt('试排  '+candidate.pair,x2,451,42,done?O:A,600);
   for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const a=digits.observed[i][j],b=candidate.green[i][j];
    for(let k=0;k<2;k++){
     const n=k===0?a:b,xx=(k===0?x1:x2)-65+130*j,yy=557+i*108;
     box(xx-62,yy-51,124,102,green(n),11,k===0?null:(n===a?'#81c5ff96':O),n!==a?5:2);
     txt(''+n,xx,yy-3,48,ink,600,'center',num)
    }
   }
   arrow(1210,1325,667,1,D);
   if(!done)txt('比较中  ·  '+(at+1)+' / 100',1271,878,35,D,500);
   else on(t,20.97,()=>txt('95 最接近，五格相同，一格只差 1',1270,875,40,O),10)
  });
  cut(t,24.19,36.6,()=>{
   const slash=t>=32.17,kg=t>=26.43&&!slash;
   const val=digits.unit;
   caption('95 后面，写了单位吗？','补做试排   ·   检查下一处色块');
   const co=locator(262,180,198,36,54,O);
   link(co,1040,1286,552);
   txt('候选写法',171,497,37,D,400,'left');
   txt('95',493,628,189,A,600,'right',num);
   const z=slash?'/4':kg?'kg':'?';
   const m=slash?A:kg?O:D;
   line(163,714,854,714,'#98b7e177',2,[6,10]);
   fade(anim(t,slash?32.17:kg?26.43:24,.42),()=>txt(z,505,628,189,m,600,'left',num));
   if(!slash&&!kg)txt('有数字，未必有单位',175,823,42,D,500,'left');
   if(kg){
    on(t,28.55,()=>{
     box(599,715,116,48,'#ffbb742c',8,O,3);
     line(655,764,655,790,O,2);
     txt('g 的尾巴伸到了下方',464,840,46,O,600);
    })
   }else if(slash)on(t,32.28,()=>txt('换成斜杠和数字 4',175,822,45,A,500,'left'));
   for(let i=0;i<2;i++){
    const x=1163+410*i,n=i===0?val.actual:kg?val.kg:slash?val.slash4:null;
    txt(i?'试排绿值':'原图绿值',x,491,40,i?m:C,500);
    box(x-123,552,246,191,n?green(n):'#202941',19,i?m:null,i?4:0);
    txt(n?''+n:'?',x,640,90,n?ink:D,600,'center',num);
   }
   txt(slash?'=':kg?'≠':'',1368,642,65,m,500,'center',num);
   if(kg)on(t,28.46,()=>txt('低了 24，颜色太深',1369,838,46,O));
   if(slash)on(t,33.53,()=>txt('这一格对上了',1369,838,48,A))
  })
 }
 return {demo,weights}
}
