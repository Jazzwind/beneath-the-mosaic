function createScan(host,canvas,range){
 const W=1260,H=648,scale=2,cell=18*scale;
 const ctx=canvas.getContext('2d'),background='#0b1020';
 const clamp=v=>Math.min(1,Math.max(0,v));
 const smooth=v=>.5-.5*Math.cos(clamp(v)*Math.PI);
 const tile=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c};
 const full=tile(),mosaic=tile();
 function source(){
   const c=full.getContext('2d',{willReadFrequently:true});
   c.fillStyle=background;c.fillRect(0,0,W,H);
   const light=c.createLinearGradient(85,85,1190,550);
   [[0,'#f4f7ff'],[.31,'#9bcfff'],[.57,'#c5cfff'],[.77,'#9b94fc'],[1,'#dfdbff']].forEach(([p,v])=>light.addColorStop(p,v));
   c.fillStyle=light;c.textAlign='center';c.textBaseline='middle';
   c.font='bold 516px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
   c.fillText('线',357,339);c.fillText('索',914,339);
   const pixels=c.getImageData(0,0,W,H).data;
   const b=mosaic.getContext('2d');b.fillStyle=background;b.fillRect(0,0,W,H);
   for(let y=0;y<H;y+=cell)for(let x=0;x<W;x+=cell){
      const v=[0,0,0];
      for(let i=y;i<y+cell;i++)for(let j=x;j<x+cell;j++){
        const p=4*(i*W+j);for(let k=0;k<3;k++)v[k]+=pixels[p+k];
      }
      const rgb=v.map(u=>Math.round(u/(cell*cell)));
      b.fillStyle='rgb('+rgb.join(',')+')';b.fillRect(x,y,cell,cell);
      b.strokeStyle=rgb[2]>60?'#b3caff26':'#98a8f314';b.strokeRect(x+1,y+1,cell-2,cell-2);
   }
   const grid=full.getContext('2d');grid.strokeStyle='#becbff0b';grid.lineWidth=.85;
   for(let y=0;y<H;y+=cell)for(let x=0;x<W;x+=cell)grid.strokeRect(x+.5,y+.5,cell-1,cell-1);
 }
 source();
 let raf=0,start=0,manual=false,visible=false,held=null,last=0,once=false,lastX=-1;
 const paused=()=>document.body.classList.contains('paused');
 function draw(p){
   p=clamp(p);const x=Math.round(p*W);
   if(lastX===x)return;
   lastX=x;
   range.value=Math.round(100*p);range.setAttribute('aria-valuetext','清晰文字占 '+range.value+'%');
   ctx.clearRect(0,0,W,H);
   ctx.drawImage(mosaic,0,0);
   if(x>0)ctx.drawImage(full,0,0,x,H,0,0,x,H);
   if(x<1||x>W-1)return;
   const plume=ctx.createLinearGradient(x-90,0,x+95,0);
   [[0,'#8bcdff00'],[.43,'#92cdff23'],[.48,'#b6e2ffab'],[.51,'#c6f4ff8b'],[.58,'#a298ff3d'],[1,'#8bcdff00']].forEach(([t,c])=>plume.addColorStop(t,c));
   ctx.fillStyle=plume;ctx.fillRect(x-90,0,185,H);
   const edge=ctx.createLinearGradient(0,0,0,H);
   [[0,'#d8fbff00'],[.09,'#aebcff'],[.43,'#ffffff'],[.8,'#e9e4ff'],[1,'#d3eaff00']].forEach(([t,c])=>edge.addColorStop(t,c));
   ctx.save();ctx.shadowColor='#a5deff';ctx.shadowBlur=22;ctx.fillStyle=edge;ctx.fillRect(x-2,0,4,H);ctx.restore();
 }
 function running(){return visible&&(!paused()||once)&&!manual&&!document.hidden}
 function tick(now){
   raf=0;
   if(!running())return;
   if(!start)start=now;
   if(now-start+last>=3840){once=false;manual=true;start=last=0;draw(1);return}
   const t=now-start+last;
   draw(smooth((t-560)/2980));
   raf=requestAnimationFrame(tick);
 }
 function schedule(){
   if(raf&&!running()){
      cancelAnimationFrame(raf);raf=0;if(start)last+=performance.now()-start;start=0;
   }
   if(!raf&&running())raf=requestAnimationFrame(tick)
 }
 function drag(x){
   manual=true;once=false;schedule();draw(x)
 }
 function position(e){const r=canvas.getBoundingClientRect();drag((e.clientX-r.left)/r.width)}
 canvas.addEventListener('pointerdown',e=>{held=e.pointerId;canvas.setPointerCapture(held);position(e)});
 canvas.addEventListener('pointermove',e=>{if(e.pointerId===held)position(e)});
 canvas.addEventListener('lostpointercapture',()=>{held=null});
 range.addEventListener('input',()=>drag(+range.value/100));
 document.getElementById('scanReplay').onclick=()=>{
   manual=false;last=0;start=0;draw(0);
   once=paused();
   schedule();
 };
 document.addEventListener('motion',()=>{once=false;schedule()});
 document.addEventListener('visibilitychange',schedule);
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;schedule()}).observe(host);
 draw(0)
}
