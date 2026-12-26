/* Real pixels of the supplied image. Coordinates use its upper-left corner.
 * Run film/trace/grid.py to recompute the samples for the fourth character.
 * Times are local seconds in chapters four and six, already retimed for the narration. */
const tests=require('../film/trace/grid.json');
module.exports=({createCanvas,ctx,src,anim,clamp,mix,smooth,txt,box,dot,line,arrow,fade,cut,pastel,grad,halo,on,crop,mark,tag,heading,sweep,glyph,C,A,B,O,L,D,ink,mono,num,sans,data,digits,again,story,green})=>{
 const {abs,min,max,round,floor}=Math;
 const slots=[8,15,24,31,39,44,49];
 // Low-only cells: positions measured from the original, not inferred from the answer.
 const hits=data.rows[3].x.filter((x,i)=>data.rows[3].observed[i]===210&&data.rows[4].observed[i]!==210);
 if(hits.join()!=='225,423,675,873,1091,1235,1379')throw Error('Punctuation source changed');
 function title(s,note=''){
  txt(s,108,183,73,pastel(111,156,1180,20,[C,'#b5d4ff']),700,'left',sans,1220);
  txt(note,1807,198,33,D,400,'right',sans,478)
 }
 function zoom(x0,x1,y0,x2,x3,y1){
  const q=ctx();q.beginPath();q.moveTo(x0,y0);q.lineTo(x1,y0);q.lineTo(x3,y1);q.lineTo(x2,y1);q.closePath();
  q.fillStyle=grad(0,y0,0,y1,'#86c4ff38','#accfff09');q.fill();
  line(x0,y0,x2,y1,'#9cc9fb8c',2);line(x1,y0,x3,y1,'#9cc9fb8c',2)
 }
 function rectangle(x,y,w,h,r,col,sw=4){
  box(x,y,w,h,null,r,'#0a1225a0',sw+4);box(x,y,w,h,null,r,col,sw)
 }
 function source(x,y,s,k=.58){
  let g=ctx();g.save();g.beginPath();g.roundRect(x,y,1420*s,112*s,12);g.clip();
  crop(x,y,1420*s,0,0,1420,112,false);
  box(x,y,1420*s,112*s,'rgba(5,11,26,'+k+')');g.restore();
 }
 function reveal(x,y,s,a,w,top=54,h=36,col=O){
  crop(x+s*a,y+s*top,s*w,a,top,w,h,false);
  rectangle(x+s*a-3,y+s*top-3,s*w+6,s*h+6,4,col,3.2)
 }
 function spacing(t){
  const x=116,y=285,s=1688/1420;
  const loc=q=>x+q*s;
  if(t<17.7){
   fade(1-smooth(t,17.28,.42),()=>{
    source(x,y,s,.53);
    crop(loc(0),y+54*s,1688,0,54,1420,36,false);
    const z=smooth(t,1.79,.68);
    fade(z,()=>box(x,y+54*s,1688,36*s,'#0711208f'));
    for(let i=0;i<7;i++){
     let start=i<6?1.9+.33*i:7.05;
     let p=anim(t,start,.32);
     if(t>4.6&&i>0)p*=.62;
     if(t>8.74)p*=1-smooth(t,8.74,.48);
     fade(p,()=>reveal(x,y,s,hits[i]-9,18,54,36,i===6?B:O))
    }
   })
  }
  cut(t,-.5,4.78,()=>{
   title('看第二行，哪里有空隙？','上排与背景同色');
   on(t,.24,()=>{
    line(117,455,1802,455,A,3);
    line(117,433,117,455,A,3);line(1802,433,1802,455,A,3)
   },0);
   on(t,.28,()=>txt('这行更长，能找到更多参照。',960,607,53,D,500),14);
   hits.slice(0,6).forEach((v,i)=>on(t,1.88+.33*i,()=>{
    const px=loc(v);
    line(px,410,px,495,O,4);
    box(px-30,485,60,57,O,15);txt(String(i+1),px,512,40,ink,700,'center',num)
   },0,.32));
   on(t,2.82,()=>{
    txt('6',878,762,141,O,700,'center',num);
    txt('处',939,781,68,C,600,'left')
   })
  });
  cut(t,4.41,9.15,()=>{
   title('上面空着，下面有个小点。','第一处   ·   放大看');
   // The five columns below come directly from the same 90-by-36-pixel crop.
   const xx=164,yy=519,k=9.4;
   zoom(loc(216),loc(234),y+90*s+5,xx+36*k,xx+54*k,yy);
   crop(xx,yy,k*90,180,54,90,36,false);
   rectangle(xx+36*k,yy,18*k,18*k,3,C,5);
   line(xx+54*k,yy+9*k,1097,yy+9*k,'#e1efff',2.5);
   dot(1097,yy+9*k,6,C);
   txt('上格',1134,603,42,C,600,'left');
   txt('210',1278,598,64,C,700,'left',num);
   txt('和背景一样',1472,603,40,D,500,'left');
   on(t,5.35,()=>{
    rectangle(xx+36*k,yy+18*k,18*k,18*k,3,O,5);
    line(xx+54*k,yy+27*k,1097,yy+27*k,O,2.5);dot(1097,yy+27*k,6,O);
    txt('下格',1134,769,42,O,600,'left');
    txt('200',1278,765,64,O,700,'left',num);
    txt('颜色略深',1472,769,40,D,500,'left')
   },0);
   on(t,6.78,()=>txt('可能是逗号，也可能是句号。',1798,474,41,O,500,'right'),12)
  });
  cut(t,8.83,13.93,()=>{
   title('从左数，标点也占一个位置。','试排示意   ·   字宽还未知');
   const left=124,step=205,sz=188,yt=503;
   reveal(x,y,s,216,18,54,36,O);
   zoom(loc(216),loc(234),y+90*s+4,left+step*7+38,left+step*7+150,yt);
   for(let i=0;i<8;i++)on(t,9.32+.215*i,()=>{
    const v=left+i*step,cur=i===7;
    box(v,yt,sz,324,cur?'#332635':'#101c32',16,cur?O:'#31435b',cur?4:2);
    if(cur)crop(v+38,yt+6,112,216,54,18,36,false);
    else txt('?',v+sz/2,yt+108,133,A,500,'center',num);
    line(v+22,yt+239,v+sz-22,yt+239,cur?O:L,2);
    txt(String(i+1).padStart(2,'0'),v+sz/2,yt+274,72,cur?O:C,700,'center',num);
    if(cur){
     on(t,11.17,()=>{
      rectangle(v+38,yt+7,112,225,5,O,5);
      line(loc(225),y+90*s+6,v+94,yt,O,3)
     },0)
    }
   },22,.37);
   on(t,11.58,()=>txt('试着把第一处小点放在第 8 位',959,873,38,O,600),8);
  });
  cut(t,13.56,17.7,()=>{
   title('相邻笔尖，相隔多远？','看字顶露出的笔画');
   reveal(x,y,s,98,90,50,9,O);
   const z=16,xx=240,yy=536;
   zoom(loc(98),loc(188),y+59*s+6,xx,xx+90*z,yy);
   crop(xx,yy,90*z,98,50,90,9,false);
   box(xx,yy+3*z,90*z,z,null,0,C,2);
   for(let i=0;i<3;i++)on(t,13.86+.19*i,()=>{
    let v=xx+(15.5+30*i)*z;
    rectangle(v-(i===2?12:28),yy+3*z-7,i===2?24:56,z+14,6,O,4);
    line(v,yy+4*z+12,v,757,O,3);
    dot(v,756,8,O);
    if(i>0){
     const c=v-15*z;
     line(v-30*z,756,c-114,756,O,4);line(c+114,756,v,756,O,4);
     txt('30 像素',c,752,47,O,600)
    }
   },0,.41);
   on(t,15.2,()=>txt('先试每个字占 30 像素',960,851,47,C),12)
  });
  cut(t,17.31,23.6,()=>{
   const p=smooth(t,19.67,1.13),w=30-2*p;
   const begin=118,ys=327,k=1.115,rx=(v)=>begin+v*k;
   const ok=p>=.98,col=ok?A:O;
   title(ok?'七处都落进了字框。':'一排到行尾，就偏了。','数字表示第几个位置，含标点');
   source(begin,ys,k,.59);
   txt('原图     六处空隙和行尾一点',begin,271,34,D,500,'left');
   txt('试排',begin,705,40,col,600,'left');
   const fy=585;
   // This scale leaves room to show the 49th frame outside the source on the first trial.
   for(let j=0;j<49;j++){
    const start=rx(18+w*j),size=k*w;
    box(start+1,fy,size-3,66,'#152039',3,'#344360',1.4)
   }
   const right=rx(1420);
   line(right,318,right,662,'#9aaaca8c',2,[7,8]);
   txt('原图右边界',right,271,32,D,400,'right');
   for(let j=0;j<7;j++){
    const x0=rx(hits[j]),px=rx(18+w*(slots[j]-1)),mid=px+k*w/2;
    reveal(begin,ys,k,hits[j]-9,18,54,36,C);
    dot(x0,ys+90*k+15,7,C);
    line(x0,ys+90*k+15,mid,fy,col,4);
    box(px-2,fy-3,w*k+4,72,ok?'#86c6ff':'#f4b583',5,col,2);
    dot(mid,fy+49,8,ink);
    line(mid,fy+68,mid,fy+90,col,4);
    box(mid-48,fy+86,96,77,ok?'#14304c':'#322634',18,col,2.5);
    txt(String(slots[j]).padStart(2,'0'),mid,fy+121,56,col,700,'center',num)
   }
   txt('每字',begin,837,43,D,500,'left');
   txt(String(round(w)),begin+123,830,80,col,700,'left',num);
   txt('像素',begin+239,837,43,C,600,'left');
   txt(ok?'第 49 位左移 96 像素，回到原图内':p>.01?'把每个位置缩窄 2 像素':'第 49 位已经排到图外',1806,833,47,col,600,'right');
  })
 }
 // The reel shows a selection of the real DirectWrite glyphs. The final test in
 // grid.py evaluates all 6,763 Han characters plus five punctuation marks.
 const subset=Array.from(tests.order);
 const reel=Array.from('开结构比棱清排形位流动照眼面码试提里参据数看图设度带疑光角试猜本两飞马搜个点汉录较行字能格前现');
 const epochs=subset.map((c,i)=>i<17?4.66+.264*i:[9.14,9.84,10.53,11.27,12.47,13.69,14.92,16.55][i-17]);
 function spool(i,t,hit){
  const q=ctx();
  const cy=553,dx=69,dy=74,cx=266;
  const move=1-anim(t,epochs[i],i<17?.138:.187);
  const ix=i-move;
  q.save();q.beginPath();q.rect(85,288,363,520);q.clip();
  for(let row=-4;row<=4;row++){
   let yy=cy+(row+i-ix)*dy;
   for(let col=-2;col<3;col++){
    let ixg=i+row,cn=reel[(ixg+col*8+reel.length*4)%reel.length],selected=col===0&&row===0;
    if(col===0&&ixg>=0&&ixg<=i)cn=subset[ixg];
    if(col===0&&ixg>i&&ixg<subset.length-1)cn=subset[ixg];
    const xx=cx+col*dx,a=selected?1:clamp(1-abs(yy-cy)/321)*.65;
    fade(a,()=>{
     if(selected)box(xx-34,yy-36,68,72,hit?A:'#223550',12,A,2.2);
     txt(cn,xx,yy-2,selected?54:44,selected?(hit?ink:C):D,selected?700:500)
    })
   }
  }
  q.restore();
  if(!hit)txt('6,763 个汉字',cx,850,37,D,500);
  else txt('只剩一个',cx,850,44,A,600)
 }
 function search(t){
  cut(t,-.44,4.78,()=>{
   title('哪种字体最接近？','同一个字，比较上沿');
   ['SimSun','SimHei','DengXian','Microsoft YaHei'].forEach((font,i)=>on(t,.09+i*.26,()=>{
    let x=316+i*430,k=i===3&&t>1.68;
    if(k){halo(x,536,295,'#6e97ff31');mark(x-167,327,335,379,A)}
    txt('第',x,512,282,k?A:C,400,'center',font);
    txt(['宋体','黑体','等线','微软雅黑'][i],x,781,45,k?A:D);
    if(k)txt('28 像素',x,853,36,A,500)
   }))
  });
  const locate=smooth(t,8.48,.25)-smooth(t,10.54,.27);
  if(locate>.003)fade(locate,()=>{
   title('锁定第二行，第四个字。','每字 28 像素   ·   看最上沿');
   let x=117,y=292,u=1686/1420;
   crop(x,y,1686,0,0,1420,112,false);
   box(x,y,1686,112*u,'#090d1b9b');
   crop(x+18*u,y+53*u,196*u,18,53,196,37,false);
   box(x+102*u-2,y+53*u-2,28*u+4,37*u+4,null,5,O,4);
   line(x+102*u,y+90*u,837,565,'#ffd3b586',2);
   line(x+130*u,y+90*u,1065,565,'#ffd3b586',2);
   for(let k=0;k<7;k++){
    let xx=153+k*228;
    crop(xx,565,226,18+k*28,52,28,27,false);
    if(k!==3)box(xx,565,226,218,'#050a16ae');
    else box(xx-3,562,232,224,null,7,O,5);
    txt('0'+(k+1),xx+113,850,51,k===3?O:D,600,'center',num);
   }
   on(t,8.96,()=>{box(839+10*226/28,565+226/28-3,3*226/28+4,15,null,3,C,3);line(932,563,932,518,O,3);txt('上沿的三个像素',932,488,35,O,500)},6)
  });
  fade(1-locate,()=>cut(t,4.43,19.6,()=>{
   const i=max(0,epochs.findLastIndex(e=>e<=t)),c=subset[i],pixels=tests.glyphs[c];
   const got=tests.predicted[c],target=tests.target,hit=tests.errors[c]<4;
   const aligned=target.every((v,j)=>!!v===!!got[j]);
   const pos=again.edge[3],left=978,gap=29,gridW=28*gap;
   const marked=pos.darkX.map(n=>n-pos.x0);
   const col=hit?A:O;
   title(hit?'只有“有”通过了比对。':'把每个字的顶端，和原图比。','第二行第 4 字   ·   抽样演示');
   spool(i,t,hit);
   const glyphLeft=520,pix=14,top=344,g=ctx();
   txt('这个字的顶端',glyphLeft+14*pix,280,35,D,500);
   box(glyphLeft-4,top-10,28*pix+8,34,'#17253a',5,A,2);
   // Each bright cell marks a non-empty source pixel; compare brightness numerically below.
   for(let y=0;y<31;y++)for(let x=0;x<28;x++){
    const a=pixels[y][x];
    if(!a)continue;
    if(!y)box(glyphLeft+pix*x,top-3,pix-1,pix+6,col,1);
    else fade(a/255,()=>box(glyphLeft+pix*x,top+pix*y+11,pix-.48,pix-.48,hit?'#a6d5ff':'#d7e4f6'))
   }
   const verdict=hit?'位置和深浅都吻合':aligned?'位置对，深浅不对':'笔画位置不对';
   txt(verdict,glyphLeft+14*pix,848,39,col,600);
   const rowA=345,rowB=521;
   txt('原图上沿',left,rowA-62,37,C,600,'left');
   txt('共 28 个位置',left+gridW,rowA-62,33,D,400,'right');
   txt('“'+c+'” 的上沿',left-16,rowB-62,37,col,600,'left');
   txt('亮起处有笔画',left+gridW,rowB-62,32,D,400,'right');
   // The three columns from the original stay fixed while every candidate changes.
   let l=left+marked[0]*gap,r=left+(marked.at(-1)+1)*gap;
   box(l-4,rowA-9,r-l+6,rowB-rowA+79,'#c7e8ff10',8,'#daecff8c',2);
   [target,got].forEach((arr,n)=>arr.forEach((v,j)=>{
    const x=left+j*gap,y=n?rowB:rowA;
    box(x,y,gap-3,59,v?(n?col:C):'#26334a',4);
    if(v)box(x+3,y+54-min(v*.61,48),gap-9,min(v*.61,48),n?'#15203895':'#27476e9f',2);
   }));
   if(t<9.33){
    txt('每次只取最上面一排像素',left,712,46,C,600,'left');
    txt('位置和深浅，都要接近原图。',left,817,41,D,400,'left')
   }else{
    txt(hit||t<11.62?'三个点与背景的绿值差':'其余 25 个位置也要空着',left,645,37,C,500,'left');
    txt('原图',left,737,39,C,500,'left');
    txt('试排',left,838,39,col,500,'left');
    for(let j=0;j<3;j++){
      const cx=left+245+j*223;
      box(cx-100,695,200,84,'#1b2337',14);
      box(cx-100,795,200,84,hit?'#113151':'#2c2330',14,col+'81',2);
      txt(String(target[marked[j]]),cx,733,53,C,600,'center',num);
      txt(got[marked[j]].toFixed(2),cx,833,53,col,600,'center',num)
    }
   }
  }))
 }
 return {spacing,search}
}
