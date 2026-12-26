// Prefix trials use the two initial columns only. Suffix trials use one other point.
{
 const d=JSON.parse($('pairData').textContent);
 const byNumber=d.trials.slice().sort((a,b)=>Number(a.pair)-Number(b.pair));
 const fmt=n=>String(n).padStart(2,'0');
 const buttons=[],modes=['col1','sse'];
 let phase=0,candidate=99;
 const coord=$('pairWindow');
 const unit=d.unit;
 function compare(n){
   candidate=n;
   buttons.forEach((b,i)=>{b.tabIndex=i===n?0:-1;b.setAttribute('aria-pressed',String(i===n))});
   const selectedPair=byNumber[n],key=modes[phase];
   const score=selectedPair[key],best=Math.min(...d.trials.map(t=>t[key]));
   $('pairValue').textContent=selectedPair.pair;
   const count=phase+1;
   for(const [id,values] of [['pairRaw',d.observed],['pairGuess',selectedPair.green]]){
     const table=$(id);table.replaceChildren();
     table.style.setProperty('--pair-columns',count);
     values.forEach((row,i)=>row.slice(0,count).forEach((v,j)=>{
       const el=document.createElement('span');el.textContent=v;tintSample(el,v);
       el.title='坐标（'+d.positions.x[j]+'，'+d.positions.y[i]+'）的绿值';
       if(id==='pairGuess'&&v!==d.observed[i][j])el.className='off';table.append(el);
     }));
   }
   $('pairScore').textContent=score;
   $('pairNote').textContent=selectedPair.pair+' 的'+(phase?'六':'三')+'格得分为 '+score+'。'+(score===best?(phase?'这是 100 组里唯一的最低分。':'有 10 组数字并列最低。'):'这一步最低分是 '+best+'。');
   $('pairStats').textContent=phase?'再加右边一列，95 得 1 分，99 得 10 分，89 得 14 分。按这六格的结果先保留 95。':'只看第一列，90 到 99 的分数全是 1。可以先锁定开头的 9，第二位还分不出来。';
   $('pairBest').replaceChildren();
   for(const u of (phase?[95,99,89]:[89,90,99])){
     const b=document.createElement('button');b.textContent='试 '+fmt(u);
     b.onclick=()=>compare(u);b.setAttribute('aria-pressed',String(n===u));$('pairBest').append(b);
   }
   animate($('pairScore'));animate($('pairGuess'))
 }
 byNumber.forEach(({pair},n)=>{
    const b=document.createElement('button');buttons.push(b);b.textContent=pair;
    b.onclick=()=>compare(n);
    b.onkeydown=e=>{
       const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-10,ArrowDown:10,Home:-n,End:99-n}[e.key];
       if(step==null)return;
       e.preventDefault();const k=Math.min(99,Math.max(0,n+step));compare(k);buttons[k].focus({preventScroll:true})
    };
    $('pairGrid').append(b)
 });
 function unitAt(n){
   const v=n?unit.slash4:unit.kg;
   tintSample($('unitInput'),unit.actual);tintSample($('unitPred'),v);
   $('unitInput').textContent=unit.actual;$('unitPred').textContent=v;$('unitDiff').textContent=unit.actual-v;
   $('unitExample').querySelector('em').textContent=n?'/4':'kg';
   $('unitExample').classList.toggle('unitSlash',!!n);
   $('unitNote').textContent=n?'换成「95/4」，这格的绿值回到 205，和原图相同。':'字母 g 的尾巴让下方这一格变深，绿值降到 181，比原图低了 24。';
   animate($('unitExample'));animate($('unitPred'))
 }
 function step(i){
   phase=i;
   $('pairNext').textContent=['下一步　加上第二列 →','下一步　比较 kg 和 /4 →','↺　重回第一列'][i];
   $('pairDigits').hidden=$('pairFoot').hidden=i===2;
   $('pairUnit').hidden=i!==2;
   const x=i===2?unit.x-9:d.positions.x[0]-9;
   coord.style.left=100*x/396+'%';coord.style.top=i===2?'66.6667%':'0%';
   coord.style.height=i===2?'33.3333%':'100%';coord.style.width=(i===1?36:18)*100/396+'%';
   $('pairWhere').textContent=['第 8 列 · 3 格','第 8、9 列 · 6 格','坐标（189，39）· 1 格'][i];
   if(i===2){selected($('pairUnitTabs'),0);unitAt(0);return}
   const key=modes[i],best=Math.min(...d.trials.map(t=>t[key]));
   buttons.forEach((b,j)=>{
     b.classList.toggle('low',byNumber[j][key]===best);
     b.setAttribute('aria-label',byNumber[j].pair+'，得分 '+byNumber[j][key])
   });
   compare(i?95:candidate)
 }
 $('pairNext').onclick=()=>{
    const next=(phase+1)%3;
    const btn=$('pairTabs').querySelectorAll('button')[next];
    btn.click();btn.focus({preventScroll:true});
    $('pairTest').querySelector('.lens-panel').scrollIntoView({behavior:paused()?'instant':'smooth',block:'start'});
 };
 group('pairTabs',step);group('pairUnitTabs',unitAt);step(0);
 const chapter=filmChapters[10];
 $('pairPlay').querySelector('span').textContent='从 '+watchAt(chapter.start)+' 播放';
 let pending=false;
 function jump(){
   if(pending&&movie.readyState>=1&&!movie.error){movie.currentTime=chapter.start+.01;pending=false}
 }
 movie.addEventListener('loadedmetadata',jump);cinema.addEventListener('close',()=>pending=false);
 $('pairPlay').onclick=()=>{pending=true;cinema.showModal();loadMovie();jump()};
}
