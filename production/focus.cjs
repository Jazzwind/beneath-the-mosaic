// All selections use original 1420×112 coordinates. Whole-image context remains in view.
module.exports=({draw,source,anim,clamp,mix,smooth,txt,box,dot,line,arrow,fade,cut,pastel,grad,halo,on,crop,mark,tag,C,A,B,O,L,D,ink,mono,num,sans,measured:m,data})=>{
 const {round,abs,min,max,PI,sin,cos}=Math;
 const X=118,Y=279,W=1684,U=W/1420,ux=x=>X+U*x,uy=y=>Y+U*y;
 const ranges=[[18,438],[438,886],[886,1390]];
 const words=['第一组','第二组','第三组'];
 const color=(x,y,w)=>pastel(x,y,w,24,['#fff','#e2ecff','#a5d3ff']);
 function title(text,aside='原图   ·   第二行'){
  txt(text,109,187,73,color(109,180,1070),700,'left',sans,1350);
  txt(aside,1800,203,33,D,400,'right',sans,410)
 }
 function poly(points,fill){
  let g=draw();g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill()
 }
 function rail(x0,x1,y,lc=A,eta=1){
  let u=ux(x0),v=ux(x1),j=mix(u,v,eta);
  line(u,y,j,y,lc,2.6);line(u,y-8,u,y+7,lc,2.6);line(j,y-8,j,y+7,lc,2.6)
 }
 function outline(x0,x1,y0=54,y1=90,lc=A,p=1){
  let g=draw(),a=ux(x0),v=uy(y0),w=U*(x1-x0),h=(y1-y0)*U;
  g.save();g.shadowColor=lc;g.shadowBlur=14;
  box(a-3,v-3,w+6,h+6,null,6,'#030912',6);g.restore();
  box(a-3,v-3,w+6,h+6,null,6,lc,3.6);
  if(p>0&&p<1)dot(a+p*w,v+h+3,5,'#fff')
 }
 function context(a,b,y0=54,y1=90,col=A,p=1,dim=.70){
  const g=draw();g.save();
  g.beginPath();g.roundRect(X,Y,W,U*112,13);g.clip();
  crop(X,Y,W,0,0,1420,112,false);box(X,Y,W,112*U,'rgba(3,7,19,'+dim+')');
  if(b>a){g.save();g.beginPath();g.rect(ux(a),uy(y0),(b-a)*U,(y1-y0)*U);g.clip();
    crop(X,Y,W,0,0,1420,112,false);g.restore()}
  g.restore();box(X,Y,W,112*U,null,13,'#99c9ff47',1.8);
  if(b>a)outline(a,b,y0,y1,col,p)
 }
 function groupRail(cur,known=3,yl=454){
  ranges.forEach(([a,b],i)=>{
   const c=i===cur?A:'#58647d';
   rail(a+6,b-6,yl-23,c);
   txt(i>=known?['第一句','第二句','第三句'][i]:words[i],ux((a+b)/2),yl+9,34,i===cur?A:D,i===cur?700:400)
  })
 }
 function bridge(a,b,left,right,y,st=uy(90)+7){
  poly([[ux(a),st],[ux(b),st],[right,y],[left,y]],grad(0,st,0,y,'#8abfff30','#789ffa06'));
  for(let [x,v] of [[ux(a),left],[ux(b),right]])line(x,st,v,y,'#a8cfff72',1.9)
 }
 function focus8(t){
  const q=smooth(t,5.43,.95),r=smooth(t,9.7,.77);
  let left=mix(18,438,q),right=mix(438,886,q);
  left=mix(left,522,r);right=mix(right,662,r);
  const d=smooth(t,9.96,.55);
  fade(1-d,()=>title('沿着第二行，一句一句读'));
  fade(d,()=>title('“第二组”后面，填哪五个字？','局部复查   ·   16 个点'));
  context(left,right,54,90,r>.5?O:A,clamp(t/5));
  if(d<1)fade(1-d,()=>groupRail(q>.43?1:0,t<6.3?1:2));
  cut(t,-.3,5.84,()=>{
   let s='第一组有点吃力，不过总体还好。';
   let u=smooth(t,.43,1.05);
   fade(u,()=>{let x=960-(s.length-1)*53;
    for(let i=0;i<s.length;i++){
     const p=anim(t,.81+.218*i,.43);
     txt(s[i],x+106*i,657+(1-p)*8,100,p>.85?(i<3?A:C):'#526079',600)
    }
    txt('从开头读到第一个句号',960,817,39,D,400)
   },0,18*(1-u))
  });
  cut(t,5.55,10.35,()=>{
    txt('第二组',216,666,124,C,700,'left');
    const a=anim(t,7.31,1.03);
    if(a>0){outline(466,494,54,90,O);line(ux(480),uy(90)+9,ux(480),433,O,2)}
    box(342,596,122,140,null,18,O+'cc',3);
    arrow(662,821,668,1,A);
    txt('二',1064,656,213,C,500);
    for(let i=0;i<2;i++){
     let y=601+i*137;
     box(944,y-15,230,30,'#8fccff22',6);
     line(1186,y,1334,y,A,2,[7,7]);
     box(1345+(i?0:28),y-11,(i?296:240)*a,22,pastel(1350,y,308,0,[A,B]),5)
    }
    on(t,7.55,()=>txt('“二”的两横，恰好落在上下两排',960,834,39,D,400))
  });
  if(d>0)fade(d,()=>{
    const mid=ux(592);
    rail(24,432,430,'#637089');rail(444,880,430,A);rail(892,1384,430,'#637089');
    txt('第一组',ux(228),466,33,D,400);
    txt('第三组',ux(1138),466,33,D,400);
    box(ux(438),uy(54)-4,(886-438)*U,36*U+8,null,5,'#94cfff97',2.4);
    outline(522,662,54,90,O);
    line(mid,uy(90)+5,mid,435,O,2.4);dot(mid,436,5,O);
    txt('第二组',ux(505),465,38,A,600,'right');
    txt(t<17.05?'？ ？ ？ ？ ？':'比较吃力了',mid,465,34,t<17.05?O:A,600,'center',sans,174);
    txt('，其实……',ux(669),465,36,D,400,'left');
    line(120,519,1800,519,L,1.4);
    txt('三种填法',130,564,33,D,400,'left');
    txt('每格的绿值差  ·  8 列 × 2 排',928,564,32,D,400);
    txt('绿值差的总和，越小越像',1783,564,32,D,400,'right');
    m.variants.forEach((v,i)=>{
      let y=641+i*104;
      const appear=anim(t,[10.58,12.11,13.28][i],.46),win=smooth(t,16.19,.68);
      let col=i===2?A:D;
      fade(appear,()=>{
       if(i===2)box(112,y-43,1696,90,'#82bfff1b',18,'#8bc5ff55',1.5);
       txt(v.phrase,132,y,54,i===2&&win>.1?A:C,600,'left');
       for(let j=0;j<16;j++){
        const k=j%8,r=j>>3,e=abs(v.actual[r][k]-v.predicted[r][k]);
        const x=682+k*63,cy=y-18+36*r;
        box(x,cy-15,56,30,'#1d273b',5);
        const pp=anim(t,10.7+i*1.32+k*.087,.31);
        const c=e===0?'#75b4fa':O;fade(pp,()=>{box(x,cy-15,56,30,e>0?'#402f29':'#19385b',5);
         txt(String(e),x+28,cy-1,25,e===0?'#acceff':c,600,'center',num)})
       }
       txt(v.error.toString(),1774,y-3,68,col,600,'right',num);
       if(i===2)fade(win,()=>txt('最接近',1594,y,38,A,600,'right'));
      },0,18*(1-appear))
    });
  })
 }
 function focus9(t){
  const d=smooth(t,4.27,.63),a=smooth(t,8.93,.9);
  const k=smooth(t,.32,1.32);
  fade(1-d,()=>title('找到第三组的“吃力”'));
  fade(d*(1-a),()=>title('分界线，向右偏了 2 像素','原图   ·   局部放大'));
  fade(a,()=>title('同样的 58 格，哪种方法更准？','第二行右侧   ·   补做对照'));
  let l=mix(522,886,k),r=mix(662,1390,k);
  l=mix(mix(l,862,d),884,a);r=mix(mix(r,906,d),1406,a);
  context(l,r,54,90,A);
  if(t<4.9)fade(1-d,()=>{
   groupRail(2);
   let u=anim(t,1.63,.65);
   if(u>.01)fade(u,()=>outline(1026,1082,54,90,O));
   const s='第三组非常吃力，';
   on(t,.73,()=>{
    for(let i=0;i<s.length;i++)txt(s[i],503+i*129,652,123,i===5||i===6?O:C,700)
    txt('橙框标出了“吃力”所在的位置',960,819,38,D,400)
   })
  });
  if(d>0&&a<1)fade(d*(1-a),()=>{
    let w=1056,left=134,top=497;
    bridge(862,906,left,left+w,top);
    const g=draw();g.save();g.beginPath();g.roundRect(left,top,w,242,18);g.clip();
    crop(left,top,w,862,56,44,10,false);
    box(left,top,w,242,'#050f2666');
    for(let i=0;i<44;i++){let x=left+i*24;line(x,top,x,top+242,'#050e1d49',1.1)}
    g.restore();
    const x0=left+20*24,x1=x0+48,v=smooth(t,6.05,1.04);
    line(x0,top-22,x0,top+265,C,4,[10,8]);
    line(x0,top+260,x0-47,top+302,C,2);
    txt('预计 882',x0-63,top+306,41,C,600,'right');
    line(x0+48*v,top-22,x0+48*v,top+265,O,5);
    if(v>.01)fade(v,()=>{
      line(x1,top+260,x1+45,top+302,O,2.5);
      txt('实测 884',x1+59,top+306,41,O,600,'left');
      box(x0,top,48,239,'#ffbd7d4a')
    });
    txt('两条线的距离',1504,533,38,D,400);
    txt('2',1499,639,154,O,600,'center',num);
    txt('像素',1506,761,44,O);
    txt('每条细格宽 1 像素，数字表示从原图左边数起的位置。',960,875,32,D,400)
  });
  if(a>0)fade(a,()=>{
    const z=smooth(t,16.55,.82);
    bridge(884,1406,149,1772,495);
    box(599,422,721,60,'#090d19ec',25);
    txt('右侧 29 列 × 上下 2 排，每格读一个绿值',960,452,34,C,500);
    const idx=z<.5?0:1;let lit=0;
    for(let j=0;j<58;j++){
     const x=177+(j%29)*56;
     const i=Math.floor(j/29),c=j%29,cy=518+56*i;
     const v=m.original[i][c],was=m.shifted[i][c]===v,now=m.weighted[i][c]===v;
     const u=anim(t,10.62+c*.058,.43);
     const h=anim(t,16.79+c*.052,.53);
     const q=mix(Number(was),Number(now),h)*u;if(q>.5)lit++;
     box(x-24,cy-24,48,48,'#141c2b',10,'#465369',1.3);
     dot(x,cy,5,'#667089');
     if(q>0)fade(q,()=>{box(x-23,cy-23,46,46,A,10);line(x-11,cy,x-3,cy+8,ink,3.7);line(x-3,cy+8,x+12,cy-8,ink,3.7)})
    }
    let q=anim(t,16.49,.5);
    const block=(x,name,count,hilite)=>{
     txt(name,x,684,39,hilite?C:D,600);
     if(count===0){txt('逐格核对中',x,792,51,A,500);return}
     txt(String(count),x-11,783,123,hilite?A:'#a9b5cc',600,'right',num);
     txt('/ 58 格',x+11,803,43,hilite?C:D,400,'left',sans)
    };
    block(558,'取样框统一右移 2 像素',t>16.53?15:lit,idx===0);
    if(q>0)fade(q,()=>{arrow(857,1044,763,1,B);block(1408,'原位和右移，按位置加权',lit,true)},0,10*(1-q));
    if(q<1)fade(1-q,()=>{
     txt('原图固定，移动试排文字上的取样框',1362,689,38,C,500);
     for(let j=0;j<8;j++)box(1162+53*j,753,47,69,'#252e44',6);
     box(1210,743,144,89,null,11,D,2);
     box(1210+48*smooth(t,10.46,.96),743,144,89,null,11,A,4);
     arrow(1404,1474,787,1,A)
    });
    txt('每个蓝色对勾，代表一格的绿值与原图完全相同',960,879,35,A,500)
  })
 }
 function focus13(t){
  const a=smooth(t,8.37,.8),b=smooth(t,15.27,.55);
  if(b<1)fade(1-b,()=>{
   fade(1-a,()=>title('回到全图，再核对两行字','每格取一个点'));
   fade(a,()=>title('绿值只差一个刻度','绿色通道   ·   0 到 255'));
   context(36,a>.15?54:36,54,72,O,1,mix(.76,.59,a));
   let emphasis=smooth(t,3.2,1.18),over=smooth(t,6.32,1.15);
   if(a<1)fade(1-a,()=>{
    data.rows.forEach(({x,y,observed,predicted},j)=>x.forEach((xx,i)=>{
     let orig=observed[i],pred=predicted[i],ignore=orig===210;
     const visible=anim(t,.14+xx*.00065,.36);
     const cy=uy(y);
     fade(visible,()=>{
      if(ignore){fade(1-smooth(t,1,1.2),()=>dot(ux(xx),cy,4,'#7b879d'));return}
      let c=orig===pred?(emphasis>.2?A:C):(over>.15?O:C);
      if(orig!==pred&&over>.2)box(ux(xx)-5.5,cy-5.5,11,11,c,2);
      else dot(ux(xx),cy,4.9,c)
     })
    }));
    on(t,.4,()=>txt('222 个位置    −    35 个背景点    =    187 个取样点',960,491,41,D,400));
    let show=(x,v,label,c,p,delay)=>{
     on(t,delay,()=>{
      halo(x,654,244,c+'11');
      txt(String(v),x,651,154,c,600,'center',num);
      txt(label,x,808,44,c,500)
     })
    };
    show(375,187,'非背景点',C,1,1.42);
    on(t,3.56,()=>txt('=',683,663,73,D,400,'center',num));show(973,170,'绿值相同',A,1,3.83);
    on(t,6.32,()=>txt('+',1256,665,74,D,400,'center',num));show(1542,17,'绿值相差 1',O,1,6.56);
   });
   if(a>0)fade(a,()=>{
    line(ux(45),uy(72)+7,ux(45),451,O,2.5);line(ux(45),451,416,451,O,2.5);
    dot(416,451,5,O);txt('放大这一格',445,453,34,O,600,'left');
    const ex=m.example;const vals=[ex.original,ex.calculated];let q=smooth(t,12.15,.75);
    for(let i=0;i<2;i++){
     let x=495+i*651,v=vals[i];let c=i===0?C:A;
     txt(i?'试排绿值':'原图绿值',x,541,39,D,500);
     box(x-202,616,95,95,'rgb('+round(v*53/210)+','+v+','+round(v*141/210)+')',24);
     txt(String(v),x+52,649,157,c,600,'center',num);
    }
    arrow(786,879,655,1,D);
    line(1424,534,1424,749,L,2);
    txt('差值',1624,545,38,O,500);
    txt('1',1624,646,170,O,600,'center',num);
    const qx=i=>960+(i-162.5)*139;
    for(let j=157;j<=168;j++){
     let x=qx(j),c=j===162?C:j===163?A:'#778298';
     line(x,794,x,794+(j===162||j===163?27:15),c,3);
     if(j<168)line(x,794,qx(j+1),794,'#47536a',2);
     txt(''+j,x,858,j===162||j===163?40:31,c,600,'center',num)
    }
    line(qx(162),794,qx(163),794,O,6);dot(qx(162),793,9,C);dot(qx(163),793,9,A);
    dot(mix(qx(162),qx(163),q),793,10,O)
   })
  });
  if(b>0)fade(b,()=>{
   halo(960,494,650,'#404f9821');
   txt('数值很接近。',960,379,123,C);
   txt('字，猜对了吗？',960,581,145,pastel(437,515,996,55,[A,B]));
   txt('原文还要请作者核对',960,784,40,D,400)
  },0,28*(1-b))
 }
 function focus14(t,S){
  title('交给作者的两行字','第二行分三句展示');
  const l=[data.lines[0],...data.lines[1].split('。').filter(Boolean).map(s=>s+'。')];
  let active=0;
  for(let j=1;j<4;j++)if(t>S[j][0]-.37)active=j;
  const parts=[[18,378,9,53],...ranges.map(([x,b])=>[x,b,54,90])];
  let prev=parts[max(0,active-1)],now=parts[active],a=smooth(t,S[active][0]-.37,.55);
  context(...now.map((v,i)=>mix(prev[i],v,a)),A);
  l.forEach((s,i)=>{
   let y=512+i*108,r=clamp((t-S[i][0]+.12)/max(1,S[i][1]-S[i][0]-.61)),k=i===0?(t<.45?0:t<1.64?4:t<2.8?7:t<3.58?8:t<4.8?10:t<5.3?13:t<5.78?16:19):min(s.length,round(r*s.length));
   if(!k&&i!==active)return;
   const c=i===active?A:'#bfc9da';
   if(i===active)box(116,y-47,1686,97,grad(116,y,1802,y,'#859eff1f','#7eaaff01'),18);
   txt(i===0?'第一行':i===1?'第二行':'',153,y,33,i===active?C:D,500,'left');
   if(i>1)dot(273,y,5.5,i===active?A:L);
   txt(s.slice(0,k),343,y-1,i===0?74:65,c,600,'left',sans,1430)
  })
 }
 return {focus8,focus9,focus13,focus14}
}
