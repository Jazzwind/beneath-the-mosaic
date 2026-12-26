// A live rendering of a letter, followed by a two-colour arithmetic example and two measured pixels.
module.exports=({createCanvas,ctx,src,anim,clamp,mix,smooth,txt,box,dot,line,arrow,fade,cut,pastel,grad,halo,on,crop,mark,tag,heading,sweep,glyph,C,A,B,O,L,D,ink,mono,num,sans,data,digits,again,story,green})=>{
 const {min,max,round,abs}=Math;
 const bg=[53,210,141],stroke=[27,60,45],mean=bg.map((v,k)=>(v+stroke[k])/2);
 const color=rgb=>'rgb('+rgb.join(',')+')';
 function cap(title,note){
  txt(title,108,177,73,pastel(115,155,1180,55,['#fff','#bddfff']),700,'left',sans,1290);
  txt(note,1806,195,32,D,400,'right',sans,448)
 }
 const tile=18,N=6,S=tile*N;
 let raster;
 function source(){
  if(raster)return raster;
  let sheet=createCanvas(S,S),c=sheet.getContext('2d');
  c.fillStyle=color(bg);c.fillRect(0,0,S,S);c.fillStyle=color(stroke);
  c.font='700 94px "'+sans+'"';c.textAlign='center';c.textBaseline='middle';c.fillText('字',54,51);
  const px=c.getImageData(0,0,S,S).data,tiles=[];
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){
   let sum=[0,0,0],samples=[];
   for(let y=0;y<tile;y++)for(let x=0;x<tile;x++){
    let k=4*((j*tile+y)*S+i*tile+x);
    for(let m=0;m<3;m++)sum[m]+=px[k+m];
    samples.push([px[k],px[k+1],px[k+2]])
   }
   const av=sum.map(a=>round(a/(tile*tile)));
   tiles.push({x:i,y:j,mean:av,samples})
  }
  const best=tiles.filter(o=>o.x>=3&&o.y>=1&&o.y<5).sort((a,b)=>abs(a.mean[1]-135)-abs(b.mean[1]-135))[0];
  return raster={sheet,tiles,best}
 }
 function principle(t){
  cut(t,-.45,9.83,()=>{
   cap(t<5.2?'马赛克是怎么打的？':'一格，变成一种颜色。','原理演示   ·   分块取平均');
   const {sheet,tiles,best}=source();
   const p=smooth(t,2.09,1.28),v=smooth(t,4.56,.85),m=smooth(t,7.42,1.36);
   const x=170,y=318,d=84,size=N*d,g=ctx();
   g.save();g.imageSmoothingEnabled=false;g.drawImage(sheet,x,y,size,size);g.restore();
   tiles.forEach(o=>{const q=smooth(t,7.86+o.x*.095,.62);
    fade(q,()=>box(x+o.x*d,y+o.y*d,d+.4,d+.4,color(o.mean)))});
   for(let i=0;i<=N;i++){
    line(x+i*d,y,x+i*d,y+size*p,'#0a2235c4',2.5);
    line(x,y+i*d,x+size*p,y+i*d,'#0a2235c4',2.5);
   }
   fade(1-v,()=>{
    txt('字',981,553,151,C);
    arrow(1154,1333,561,anim(t,.62,.86),A);
    for(let o of tiles)box(1417+o.x*53,403+o.y*53,52,52,color(o.mean),3);
    txt('把整张图划成小方格',1337,820,43,D,500)
   });
   fade(v,()=>{
    let sx=x+best.x*d,sy=y+best.y*d;
    box(sx-3,sy-3,d+6,d+6,null,5,C,5);
    line(sx+d+3,sy,872,393,'#d0e6fdc0',2);line(sx+d+3,sy+d,872,753,'#d0e6fdc0',2);
    txt('放大其中一格',1052,318,38,C);
    best.samples.forEach((rgb,i)=>{
     let col=rgb.map((q,k)=>round(mix(q,best.mean[k],m)));
     box(872+(i%tile)*20,393+Math.floor(i/tile)*20,19+m,19+m,color(col))
    });
    txt('18 × 18 = 324 个像素',1052,826,34,D,500);
    arrow(1285,1425,573,anim(t,6.1,.84),A);
    on(t,6.68,()=>{
     txt('平均色',1613,318,38,A);
     box(1479,439,269,269,color(best.mean),18);
     txt('填满这一格',1613,826,36,C,500)
    })
   })
  });
  cut(t,9.58,19.7,()=>{
   const focus=smooth(t,16.75,.58);
   cap(t<16.98?'颜色也能取平均。':'绿值，就是中间这个数。',t<16.9?'简化例子   ·   两种颜色各占一半':'(210 + 60) ÷ 2 = 135');
   const stages=[bg,stroke,mean],xs=[806,1186,1566],ys=[433,587,785];
   const hues=['#ffb1a4','#72e2aa','#98caff'];
   fade(focus,()=>box(1012,277,348,605,'#16322f',28,'#6ddba3b5',2));
   ['红  R','绿  G','蓝  B'].forEach((l,k)=>on(t,11.46+.44*k,()=>txt(l,xs[k],332,44,hues[k])));
   for(let i=0;i<3;i++){
    const y=ys[i];
    on(t,i<2?9.84+i*.34:15.23,()=>{
     box(150,y-54,118,118,color(stages[i]),17,'#c9f9e540',2);
     txt(['背景色','笔画色','平均色'][i],316,y,48,i<2?C:A,600,'left');
     stages[i].forEach((n,k)=>on(t,i<2?11.52+k*.44:15.35+k*.21,()=>{
       let col=k===1?'#95f0bc':C;
       txt(''+n,xs[k],y,73,col,600,'center',num)
     },13))
    },12)
   }
   line(135,688,1774,688,'#6c829981',2);
   on(t,16.76,()=>txt('0 至 255',1795,331,31,D,500,'right'))
  });
  cut(t,19.39,29.4,()=>{
   cap('同一张图，深浅看绿值。','原图取样   ·   第二行第一格');
   const X=119,Y=265,W=1682,q=W/1420;
   crop(X,Y,W,0,0,1420,112,false);
   const sx=X+18*q,sy=Y+54*q;
   box(sx-3,sy-3,18*q+6,18*q+6,null,4,C,4);
   const v=smooth(t,22.24,.68);
   const blocks=[[460,210,bg,'纯色背景'],[1421,135,mean,'含有笔画的色块']];
   fade(v,()=>{line(sx,sy+25,1244,509,'#badaff73',2);line(sx+24,sy+25,1598,509,'#badaff73',2)});
   blocks.forEach(([x,n,rgb,desc],i)=>fade(i?v:1,()=>{
     txt(desc,x,466,39,D,500);
     box(x-178,519,356,196,color(rgb),22);
     txt(''+n,x,606,105,'#061b1b',700,'center',num);
     txt('绿值  '+n,x,774,40,C,500)
   }));
   on(t,22.46,()=>{arrow(736,1156,620,anim(t,22.47,1.26));txt('降低 75',947,533,55,O)});
   on(t,25.88,()=>{txt('绿色色块显示深浅',592,867,34,'#a5e9c8',500);
    txt('蓝色标出吻合处',994,867,34,A,500);txt('橙色提醒看差异',1374,867,34,O,500)},9)
  })
 }
 return {principle}
}
