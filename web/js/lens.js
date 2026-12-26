// The original image is kept byte-for-byte. Boxes mark inferred text extents or actual samples.
{
 const measurement=JSON.parse($('lensData').textContent);
 const chapters=[7,8,12].map(k=>filmChapters[k]);
 const questions=['第二行的三句话，分别在哪里？','取样框往右挪，多少格能对上？','第二行左端这一格，绿值差多少？'];
 const modes=['unshifted','shifted','weighted'];
 let focus=0,chosen=1,method=1,queued=null;
 const region=$('lensRegion');
 let variant=2;
 function comparePhrase(i){
   variant=i;
   const {actual,predicted,error,phrase}=measurement.variants[i];
   const word=$('lensWords').querySelector('em');
   if(word){word.textContent=phrase;word.style.color=i===2?'var(--g)':'var(--apricot)'}
   const cells=actual.flat().map((v,k)=>Math.abs(v-predicted.flat()[k]));
   $('lensSample').replaceChildren();
   const row=document.createElement('div');row.className='lens-delta';
   for(const d of cells){
      const el=document.createElement('span');el.textContent=d;el.className=d?'off':'';row.append(el);
   }
   const result=document.createElement('div');result.textContent='16 格绿值差的绝对值之和';
   const number=document.createElement('strong');number.textContent=error;result.append(number);
   $('lensSample').append(row,result);
   selected($('lensAlt'),i);
   animate(row)
 }
 setup($('lensAlt'),measurement.variants.map(v=>v.phrase),comparePhrase);
 const pct=n=>n*100/1420+'%';
 function mark(x,width,top=53,h=37){
   region.style.left=pct(x);region.style.width=pct(width);region.style.top=100*top/112+'%';region.style.height=100*h/112+'%';
 }
 const groups=data.lines[1].split('。').filter(Boolean).map(v=>v+'。');
 const extent=groups.map((s,i)=>[18+groups.slice(0,i).join('').length*28,s.length*28]);
 function groupAt(i){
   chosen=i;const [x,w]=extent[i];
   mark(x,w);
   const clip=$('lensClose');
   clip.style.aspectRatio=w+'/36';
   const im=clip.firstElementChild;
   im.style.width=1420/w*100+'%';im.style.left=(-x/w*100)+'%';im.style.top='-150%';
   $('lensWords').textContent=groups[i];
   $('lensVariants').hidden=$('lensFocus').hidden=i!==1;
   if(i===1){
      const em=document.createElement('em');em.textContent='比较吃力了';
      $('lensWords').replaceChildren('第二组',em,'，其实有点勉强。');
      comparePhrase(variant);
   }
   $('lensHint').textContent=['第二行从左端的「第一组」开始。沿着逗号和句号，先找出第一句的范围。','框里是「第二组」后面的五个字。依次换上三种说法，数字代表原图和模拟图同一格的绿值相差多少。总差越小越吻合。这里用光影版新复算的 16 格，和早期试验的评分方法不同。','第二个句号后面是「第三组」。右边有两处「吃力」。下一幕就在这段核对色块的深浅。'][i];
   animate($('lensDetail'));
 }
 function inspectCell(j){
   const i=Math.floor(j/29),k=j%29,x=measurement.xs[k],y=measurement.ys[i],m=measurement.original[i][k],n=measurement[modes[method]][i][k];
   $('lensPointer').style.left=100*k/29+'%';$('lensPointer').style.top=(i*50)+'%';
   $('lensProbe').value=String(j);$('lensXY').textContent=(i?'下':'上')+'排第 '+(k+1)+' 格';
   const note=['先按左边的间距取样，不平移。','把候选图的取样框一律向右移 2 像素。','把原位和右移的两次取样按位置混合。这里右移结果占约 '+Math.round(measurement.weight[k]*100)+'%。'][method];
   $('lensReadout').textContent=note+'坐标（'+x+'，'+y+'）实测绿值 '+m+'，模拟绿值 '+n+'，'+(m===n?'完全相同。':'相差 '+Math.abs(m-n)+'。');
   [...$('lensCells').children].forEach((b,i)=>b.classList.toggle('chosen',i===j));
 }
 function shiftMethod(i){
   method=i;
   const matches=measurement[modes[i]].flat().map((v,j)=>v===measurement.original.flat()[j]);
   $('lensTally').textContent=matches.filter(Boolean).length;
   $('lensCells').replaceChildren(...matches.map((match,j)=>{
      const b=document.createElement('b');b.classList.toggle('same',match);b.onclick=()=>inspectCell(j);return b;
   }));
   inspectCell(+$('lensProbe').value);animate($('lensTally'));
 }
 $('lensProbe').oninput=e=>inspectCell(Number(e.target.value));
 function explain(i){
   focus=i;
   $('lensQuestion').textContent=questions[i];
   $('lensPlay').querySelector('span').textContent='从 '+watchAt(chapters[i].start)+' 播放';
   ['lensLocate','lensShift','lensUnit'].forEach((id,j)=>{$(id).hidden=j!==i});
   if(i===0)groupAt(chosen);
   if(i===1){mark(measurement.xs[0]-9,29*18,54,36);shiftMethod(method)}
   if(i===2)mark(36,18,54,18);
 }
 all('small',$('lensTabs')).forEach((e,i)=>e.textContent=watchAt(chapters[i].start));
 group('lensTabs',explain);group('lensGroups',groupAt);group('lensMethods',shiftMethod);
 $('lensToSample').onclick=()=>{
   inspect(samples.findIndex(s=>s.x===measurement.example.x&&s.y===measurement.example.y)+1);
   $('pick').focus({preventScroll:true});$('matrix').scrollIntoView({block:'center',behavior:paused()?'instant':'smooth'});
 };
 function seekOnReady(){
   if(queued!==null&&movie.readyState>=1&&!movie.error){
     movie.currentTime=queued;queued=null
   }
 }
 movie.addEventListener('loadedmetadata',seekOnReady);
 cinema.addEventListener('close',()=>queued=null);
 $('lensPlay').onclick=()=>{
   queued=chapters[focus].start+.01;
   cinema.showModal();loadMovie();seekOnReady()
 };
 explain(0)
}
