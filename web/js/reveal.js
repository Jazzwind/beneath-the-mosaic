// The cases below use measured samples. The navigation sequence is editorial.
let lastStep=-1;
function revealMore(){
 if(!($('typeset').offsetWidth))return;
 const k=document.body.classList.contains('showing')?3:Math.max(0,all('.steps article').filter(a=>a.getBoundingClientRect().top<innerHeight*.52).length-1);
 if(k===lastStep)return;
 lastStep=k;
 const cut=[8,15,31,49][k],text=data.lines[1],p=$('partial');
 $('seqNo').textContent='0'+(k+1)+' / 04';
 p.replaceChildren(document.createTextNode(text.slice(0,cut)));
 for(let i=cut;i<text.length;i++)p.append(document.createElement('b'));
 animate(p)
}
window.addEventListener('scroll',revealMore,{passive:true});revealMore();
// Numeric substitutions. Each point is one complete 66-sample evaluation.
let digitIndex=3;
function tryDigit(n){
 const d=data.digitTests[digitIndex],best=d.scores.indexOf(Math.min(...d.scores));
 selected($('bars'),n);
 $('score').innerHTML='选用 <em>'+n+'</em> 的差平方和为 <em>'+d.scores[n]+'</em>。'+(n===best?'这是这个位置的最低值。':'换成 '+best+' 可降到 '+d.scores[best]+'。');
 all('button',$('numbers'))[digitIndex].textContent=n;
}
setup($('bars'),Array.from({length:10},(_,i)=>String(i)),tryDigit);
function loadDigit(j){
 digitIndex=j;
 const d=data.digitTests[j],best=d.scores.indexOf(Math.min(...d.scores)),max=Math.max(...d.scores);
 selected($('numbers'),j);
 all('button',$('numbers')).forEach((b,i)=>b.textContent=data.digitTests[i].digit);
 $('digit-pos').textContent='第 '+d.position+' 个字符';
 all('button',$('bars')).forEach((el,k)=>{
    el.classList.toggle('best',k===best);
    if(!el.firstElementChild)el.innerHTML='<strong></strong><b></b><span>'+k+'</span>';
    el.querySelector('strong').textContent=d.scores[k];
    el.querySelector('b').style.setProperty('--value','max(3px,'+d.scores[k]*63/max+'%)');
    el.setAttribute('aria-label','改成 '+k+'，差平方和 '+d.scores[k])
 });
 tryDigit(best)
}
Array.from(data.lines[0]).forEach((c,i)=>{
  const k=data.digitTests.findIndex(e=>e.position===i+1);
  if(k<0){const part=document.createElement('span');part.textContent=c===' '?'\u00a0':c; $('numbers').append(part);return}
  const button=document.createElement('button');button.textContent=c;button.setAttribute('aria-label','检验第 '+(i+1)+' 个字符，原候选 '+c);button.onclick=()=>loadDigit(k);$('numbers').append(button)
});
loadDigit(3);
// Reveal the full glyph from its measured top row. Animation is explanatory.
function lightUp(){
 if(paused())return;
 $('letter').animate([{clipPath:'inset(0 0 96% 0)'},{clipPath:'inset(0 0 0% 0)'}],{duration:900,easing:'cubic-bezier(.42,.02,.2,1)'})
}
$('position').addEventListener('click',lightUp);$('hits').addEventListener('click',lightUp);
const shine=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){lightUp();shine.unobserve(e.target)}}),{threshold:.45});
shine.observe($('letter'));
const sweep=new IntersectionObserver(es=>es.forEach(e=>{
 if(!e.isIntersecting)return;
 if(!paused())all('b',$('matrix')).forEach((el,i)=>el.animate([{opacity:.06,transform:'scale(.5)'},{opacity:1,transform:'scale(1)'}],{duration:300,delay:(i%17)*26+Math.floor(i/17)*37,fill:'backwards'}));
 sweep.unobserve(e.target)
}),{threshold:.45});
sweep.observe($('matrix'));
