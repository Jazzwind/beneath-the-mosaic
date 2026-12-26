// Nothing loads until the viewer deliberately opens the local film.
const cinema=$('cinema'),movie=$('movie');
let localMovie='';
const filmChapters=JSON.parse($('watchData').textContent),watchMenu=$('watchChapter');
const watchAt=v=>pad(Math.floor(v/60))+':'+pad(Math.floor(v%60));
filmChapters.forEach(({title,start},j)=>watchMenu.add(new Option(watchAt(start)+'　'+title,j)));
watchMenu.onchange=()=>{movie.currentTime=filmChapters[+watchMenu.value].start+.01;movie.focus({preventScroll:true})};
movie.addEventListener('loadedmetadata',()=>{$('watchTools').hidden=Math.abs(movie.duration-filmChapters.at(-1).end)>1});
movie.addEventListener('timeupdate',()=>{
 const i=filmChapters.findLastIndex(c=>c.start<=movie.currentTime);
 if(document.activeElement!==watchMenu && i>=0)watchMenu.value=String(i)
});
$('watchTry').onclick=()=>{
 const i=+watchMenu.value,step=[0,0,2,3,4,4,6,7,8,8,8,9,11,10,12][i];
 movie.pause();cinema.close();if([4,5,10].includes(i)){if(showing())leave();$(({4:'edgeTest',5:'matchTest',10:'pairTest'})[i]).scrollIntoView({block:'start',behavior:paused()?'instant':'smooth'});return}present(step);
 if(i===4){selected($('position'),0);showSlot(0)}
 if(i===9)$('phraseMode').value=String(retests.phrases.findIndex(p=>p.variant==='其实帅点勉强'));
 if(i===8||i===9||i===10){const j=i===8?1:i===9?3:2;selected($('trialMode'),j);showTrial(j)}
};
$('watchText').onclick=()=>{
 const parts=filmChapters.map(c=>'## '+watchAt(c.start)+'　'+c.title+'\n\n'+c.cues.map(q=>'- '+watchAt(q.start)+'　'+q.text).join('\n'));
 save('AI-双篇版-解说与时间码.md',['# 马赛克下，还有字吗？','[B 站正片]('+$('biliHome').href+') · [从 04:51 看制作篇]('+$('biliHome').href+'?t=291)','小红书分篇 · [猜字篇]('+$('xhsGuess').href+') · [制作篇]('+$('xhsMaking').href+')',...parts].join('\n\n'),'text/markdown;charset=utf-8')
};
function loadMovie(){
 movie.hidden=false;$('movieFallback').hidden=true;
 const file=localMovie||'media/film.mp4';
 $('filmEdition').textContent=localMovie?'本地影片':'07:27　/　双篇版';
 if(movie.getAttribute('src')!==file||movie.error)movie.src=file;
 movie.play().catch(()=>{if(movie.error)movie.onerror()})
}
movie.onerror=()=>{$('watchTools').hidden=true;movie.hidden=true;$('movieFallback').hidden=false};
$('openMovie').onchange=e=>{
 const f=e.target.files[0];if(!f)return;
 if(localMovie)URL.revokeObjectURL(localMovie);
 localMovie=URL.createObjectURL(f);loadMovie();
};
all('.film-button').forEach(el=>el.onclick=()=>{cinema.showModal();loadMovie()});
cinema.onclose=()=>movie.pause();$('closeFilm').onclick=()=>cinema.close();
cinema.onclick=e=>{if(e.target!==cinema)return;const r=cinema.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cinema.close()};
