// The same four edge candidates from the glyph panel, now compared in the next two cells.
{
 const {edge}=JSON.parse($('pairData').textContent);
 const {letters,target}=edge;
 const make=(id,values,off=[])=>{
   const area=$(id);area.replaceChildren();
   values.forEach((v,i)=>{
      const span=document.createElement('span');span.textContent=v;
      if(id!=='edgeDiff')tintSample(span,v);
      if(off[i])span.className='off';
      area.append(span);
   })
 };
 make('edgeRaw',target);
 const chars=Array.from(data.topCandidates[0]);
 function showEdge(k){
   const ch=chars[k],record=letters[ch];
   const diffs=record.values.map((v,i)=>Math.abs(v-target[i]));
   $('edgeLetter').textContent=ch;
   make('edgePredict',record.values,diffs);make('edgeDiff',diffs,diffs);
   $('edgeTotal').textContent=record.difference;
   $('edgeNote').textContent=record.difference?
    '顶端吻合，但下方的两格分别相差 '+diffs[0]+' 和 '+diffs[1]+'。换一个字试试。':
    '两格都与原图一致。再看下一个字顶端留下的横画，可以试着把「第」和「一」连起来。';
   animate($('edgeTotal'));animate($('edgePredict'));
 }
 setup($('edgeTabs'),chars,k=>{selected($('edgeTabs'),k);showEdge(k)});
 selected($('edgeTabs'),0);showEdge(0);
 $('edgePlay').querySelector('span').textContent='从 '+watchAt(filmChapters[4].start)+' 播放';
 let queued=null;
 function seekFirst(){
   if(queued!==null&&movie.readyState>=1&&!movie.error){movie.currentTime=queued;queued=null}
 }
 movie.addEventListener('loadedmetadata',seekFirst);
 cinema.addEventListener('close',()=>queued=null);
 $('edgePlay').onclick=()=>{
   queued=filmChapters[4].start+.01;
   cinema.showModal();loadMovie();seekFirst()
 };
}

// An illustrative subset, using the measured 28-point edge profile for each glyph.
{
 $('earliestClue').textContent=session.events.find(e=>e.id==='progress-2').text;
 const grid=JSON.parse($('searchData').textContent),letters=Array.from(grid.order);
 const c=$('sampleGlyph').getContext('2d');
 const raw=grid.target;
 let k=0,run=0;
 function row(id,values,mark){
   const area=$(id);area.replaceChildren();
   values.forEach((v,j)=>{
    const b=document.createElement('b');
    const g=210-v;
    b.title='横坐标 '+(102+j)+'，绿值 '+Number(g.toFixed(2));
    b.style.background=greenInk(g);
    if(v>0)b.classList.add('stroke');
    if(mark&&Math.abs(v-raw[j])>1)b.classList.add('miss');
    area.append(b)
   });
 }
 row('edgeActual',raw,false);
 function select(i){
   k=Math.max(0,Math.min(i,letters.length-1));
   const ch=letters[k],values=grid.predicted[ch],error=grid.errors[ch],ok=error<4;
   selected($('matchList'),k);
   c.clearRect(0,0,560,620);
   grid.glyphs[ch].forEach((r,y)=>r.forEach((a,x)=>{
     c.fillStyle=a?'rgba('+(y===0?'165,222,255':'151,190,255')+','+(.06+.94*a/255)+')':'#a9ceff0b';
     c.fillRect(20*x+1,20*y+1,18,18);
   }));
   $('sampleGlyph').setAttribute('aria-label','候选字「'+ch+'」的字形和取样线');
   $('matchCharacter').textContent=ch;
   $('testLabel').textContent='「'+ch+'」顶端';
   $('matchIndex').textContent=String(k+1).padStart(2,'0')+' / '+letters.length;
   $('matchError').textContent=error.toFixed(2);
   $('matchError').classList.toggle('miss',!ok);
   row('edgeSim',values,true);
   $('matchStatus').textContent=ok?'三个暗点对得上，另外 25 处也都空着。总差小于 4。在整个字库中，只有「有」通过。':
      '总差超过 4。'+(!values.some(Boolean)?'这个字的顶端整行都是空白，少了三处笔迹。':'再换一个字，看看位置和深浅能否更接近。');
   $('glyphPrev').disabled=!k;$('glyphNext').disabled=k===letters.length-1;
   if(!run)$('matchRun').textContent=k===letters.length-1?'重新播放':'播放对照';
 }
 function stop(){
   clearInterval(run);run=0;$('matchRun').textContent=k===letters.length-1?'重新播放':'播放对照';
 }
 setup($('matchList'),letters,n=>{stop();select(n)});
 $('glyphPrev').onclick=()=>{stop();select(k-1)};
 $('glyphNext').onclick=()=>{stop();select(k+1)};
 $('matchRun').onclick=()=>{
   if(run){stop();return}
   if(k>=letters.length-1)select(0);
   $('matchRun').textContent='暂停对照';
   run=setInterval(()=>{select(k+1);if(k===letters.length-1)stop()},600)
 };
 document.addEventListener('motion',()=>{if(paused())stop()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 new IntersectionObserver(([e])=>{if(!e.isIntersecting&&run)stop()}).observe($('matchTest'));
 select(0);
 const chapter=filmChapters[5];let queued=false;
 $('matchPlay').querySelector('span').textContent='从 '+watchAt(chapter.start)+' 播放';
 function seek(){if(queued&&movie.readyState>=1&&!movie.error){movie.currentTime=chapter.start+.01;queued=false}}
 movie.addEventListener('loadedmetadata',seek);cinema.addEventListener('close',()=>queued=false);
 $('matchPlay').onclick=()=>{stop();queued=true;cinema.showModal();loadMovie();seek()};
}
