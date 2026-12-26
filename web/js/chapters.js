{
 let queued=null;
 function seek(){
   if(queued!==null&&movie.readyState>=1&&!movie.error){movie.currentTime=queued;queued=null}
 }
 movie.addEventListener('loadedmetadata',seek);
 cinema.addEventListener('close',()=>queued=null);
 for(const [id,index] of [['inksPlay',2],['marksPlay',3]]){
    const chapter=filmChapters[index],b=$(id);
    b.querySelector('span').textContent='从 '+watchAt(chapter.start)+' 播放';
    b.onclick=()=>{queued=chapter.start+.01;cinema.showModal();loadMovie();seek()};
 }
}

createScan($('object'),$('scanCanvas'),$('wipe'))
// Seek buttons work for a bundled video and for a user-selected offline copy.
{
 // Pass the current position to Bilibili, without embedding a remote player.
 const bili=$('watchBili'),startURL=$('biliHome').href;
 function setBiliTime(){
   const seconds=Math.floor(movie.currentTime||0);
   bili.href=seconds>0?startURL+'?t='+seconds:startURL;
   bili.title='在 B 站观看 · '+watchAt(seconds)
 }
 movie.addEventListener('timeupdate',setBiliTime);
 movie.addEventListener('seeked',setBiliTime);
 bili.addEventListener('click',()=>{setBiliTime();movie.pause()});
 const split = 15;
 // Each RedNote edit starts at zero. Select the relevant note, not a time offset.
 const redNote=$('watchXhs');
 function selectShort(){
   const target=$(movie.currentTime>=filmChapters[split].start?'xhsMaking':'xhsGuess');
   if(redNote.href===target.href)return;
   redNote.href=target.href;
   redNote.title=target.title;
   const label=target.getAttribute('aria-label');
   redNote.setAttribute('aria-label',label);
   redNote.firstChild.textContent=label;
 }
 movie.addEventListener('timeupdate',selectShort);
 movie.addEventListener('seeked',selectShort);
 redNote.addEventListener('click',()=>{selectShort();movie.pause()});
 const update = () => {
   const i = Math.max(0,filmChapters.findLastIndex(c=>c.start<=movie.currentTime+.005));
   if(document.activeElement!==watchMenu)watchMenu.value=String(i);
   $('watchTry').textContent=(+watchMenu.value>=split?'阅读制作手记':'动手验证这一章')+' ↗';
 };
 let queued = null;
 function seek(){
   if(queued===null||movie.error||movie.readyState<1)return;
   movie.currentTime=queued;
   queued=null;
   update()
 }
 function playFrom(index){
   menu(false);
   queued=filmChapters[index].start+.01;
   watchMenu.value=String(index);
   if(!cinema.open)cinema.showModal();
   loadMovie();
   seek()
 }
 movie.addEventListener('loadedmetadata',seek);
 cinema.addEventListener('close',()=>{queued=null});
 movie.addEventListener('timeupdate',update);
 watchMenu.addEventListener('change',update);
 all('[data-duo-play]').forEach(b=>b.onclick=()=>playFrom(+b.dataset.duoPlay));
 $('watchTry').addEventListener('click',e=>{
   if(+watchMenu.value<split)return;
   e.stopImmediatePropagation();movie.pause();cinema.close();
   if(showing())leave();
   $('duoNotes').click();
 },{capture:true});
 const parts=['上篇 · 两行字','下篇 · 制作手记'].map(label=>{
   let group=document.createElement('optgroup');group.label=label;return group;
 });
 Array.from(watchMenu.options).forEach((n,i)=>parts[i<split?0:1].append(n));
 watchMenu.replaceChildren(...parts);
 watchMenu.value='0';
 const orderedChapters=chapters.map((el,i)=>[+(el.textContent.match(/^\s*0*(\d+)(?!\d)/)||[])[1],i]);
 const map=new Map(orderedChapters.filter(([i])=>i));
 for(const b of all('[data-read]')){
   b.onclick=()=>{
     const key=+b.dataset.read;
     const i=map.get(key)??(key>10?map.get(22):0)??0;
     menu(false);reader.showModal();go(i);highlight();
     all('button',$('toc'))[i]?.scrollIntoView({block:'nearest',behavior:'instant'})
   }
 }
 $('duoPrompts').onclick=()=>{
   if(showing())leave();
   selected($('roleMode'),0);filterEvents(0);showEvent(10);
   $('archiveBrowser').scrollIntoView({block:'center',behavior:paused()?'instant':'smooth'})
 };
}
