// The source remains intact. The annotation surface is a separate transparent layer.
// One color convention in all the numerical comparison tables.
function greenInk(g){
 const a=(210-g)/188;
 return 'rgb('+[53-42*a,g,141-126*a].map(v=>Math.round(v)).join(',')+')';
}
function tintSample(el,g){
 el.dataset.tone='g';
 el.style.setProperty('--sampleG',greenInk(g))
}
function updateBlend(lines,g){
 const dark=lines*18,bg=324-dark;
 $('mixLight').textContent=bg;
 $('mixDark').textContent=dark;
 $('mixG').textContent=g;
 $('mixDot').style.background=greenInk(g);
 $('mixMath').textContent='('+bg+' × 210 + '+dark+' × 22) ÷ 324 ≈ '+g
}
function setupPins(){
 cols.forEach((k,j)=>{
  const z=document.createElement('b');
  z.style.left=y1.x[k]/1480*100+'%';
  z.classList.toggle('alternate',!!(j%2));
  z.textContent=String(locations[j]).padStart(2,'0');
  z.title='第 '+locations[j]+' 个字位，原图标点取样点在 '+y1.x[k];
  $('pins').append(z);
  $('frames').append(document.createElement('b'))
 });
}
function widthExperiment(w){
 let inside=0;
 all('b',$('frames')).forEach((el,j)=>{
  const l=18+(locations[j]-1)*w,x=y1.x[cols[j]],yes=x>=l&&x<l+w;
  inside+=+yes;el.style.left=l/1480*100+'%';el.style.width=w/1480*100+'%';el.classList.toggle('wrong',!yes);
  $('pins').children[j].classList.toggle('wrong',!yes);
  el.title='假设第 '+locations[j]+' 个字位从 '+l+' 到 '+(l+w-1)
 });
 $('fits').textContent=inside+' / 7 格对齐';
 const tail=18+48*w;
 $('frameFinding').textContent='第 49 个字位从横坐标 '+tail+' 开始。'+(w===30?'截图总宽只有 1,420 像素，末格已跑到画面外。换成 28 像素看看。':'末尾小点的取样位置为 1,379，落在字框内。七段正文长度依次为 7、6、8、6、7、4、4。')
}

const cols=[12,23,37,48,60,68,76],y1=data.rows[3],y2=data.rows[4];
let sourceMode=0;
function sample(k){
  $('pos').value=k;
  const v=y1.observed[k],w=y2.observed[k],x=y1.x[k];
  $('scan').style.left=(100*x/1420)+'%';$('coordinate').textContent='x = '+x;
  $('mags').replaceChildren();
  const from=Math.min(73,Math.max(k-2,0));
  for(const row of [y1,y2]){
    for(let j=from;j<from+5;j++){
      const b=document.createElement('b'),G=row.observed[j];
      b.style.background='rgb('+data.sampleRGB[row===y1?0:1][j].join(',')+')';
      b.className=j===k?'picked':'';$('mags').append(b)
    }
  }
  $('rgb').innerHTML='上排 G　<strong>'+v+'</strong><br>下排 G　<strong>'+w+'</strong>';
  $('finding').textContent=sourceMode===2?'六处内部间隙和一个行尾小点。上排与背景同色，下排留有墨迹，符合低位标点的特征。':sourceMode===1?'主要色块约 18 × 18 像素，一个汉字却占约 28 像素。两套网格错开，相邻的字会落进同一格。':v===210&&w!==210?'上排和背景一样，下排却偏深。这处很像标点。试试「标点」视图，看看整行有多少处。':w===210?'这里的下半格完全空白。绿色数值相同的两格，底下也可能藏着不同形状。':'两格都比背景深。移动取样线，比较上下两排的绿值。颜色越深，绿值越低。';
}
function mode(j){
 sourceMode=j;const c=$('overlay').getContext('2d');c.clearRect(0,0,1420,112);
 $('scan').style.display=j===1?'block':'none';
 if(j===1){
   c.strokeStyle='#1118348c';c.lineWidth=1.2;c.beginPath();
   for(const x of y1.x){c.moveTo(x-9,0);c.lineTo(x-9,112)}
   for(let y=18;y<112;y+=18){c.moveTo(0,y);c.lineTo(1420,y)}
   c.stroke()
 }
 if(j===2){
   c.fillStyle='#080c1db3';c.fillRect(0,0,1420,112);
   for(const k of cols){
    const x=y1.x[k];c.clearRect(x-9,54,18,36);c.strokeStyle='#ffc687';c.lineWidth=2;c.strokeRect(x-10,53,20,38);
    c.fillStyle='#ffe1c2';c.font='bold 29px Consolas, monospace';c.textAlign='center';c.fillText(String([8,15,24,31,39,44,49][cols.indexOf(k)]).padStart(2,'0'),x,38)
   }
 }
 sample(+$('pos').value);animate($('overlay'))
}
group('mode',mode);mode(0);
function moveTo(k){if(sourceMode!==1){selected($('mode'),1);mode(1)}sample(k)}
$('pos').oninput=e=>moveTo(+e.target.value);
function probe(e){const r=$('source').getBoundingClientRect();moveTo(Math.max(1,Math.min(76,Math.floor((e.clientX-r.left)*1420/r.width/18))))}
$('source').onpointerdown=probe;$('source').onpointermove=e=>{if(e.buttons===1||sourceMode===1&&e.pointerType==='mouse')probe(e)};
const locations=[8,15,24,31,39,44,49];
setupPins();function setWidth(w){widthExperiment(w)}group('widthMode',i=>setWidth(i===0?30:28));setWidth(30);
// Measured edge vs. glyphs from the supplied DirectWrite calculation.
const slots=[0,3,4,6],picks=['第','有','点','力'];
function traceText(idx){
 const c=$('traces').getContext('2d');c.clearRect(0,0,1080,40);
 data.edge.forEach((v,i)=>{const inBox=i>=18+slots[idx]*28&&i<46+slots[idx]*28;
   c.fillStyle=v?('rgba(148,190,255,'+(.35+v/125)+')'):inBox?'#4a5464':'#292b37';
   c.fillRect(i*5, v?1:9,4,v?38:22)
 });
 c.strokeStyle='#9fc6ff';c.lineWidth=1.4;c.strokeRect((18+slots[idx]*28)*5,.9,140,38)
}
function showGlyph(ch){
 const p=$('letter'),c=p.getContext('2d');c.clearRect(0,0,p.width,p.height);
 data.glyphs[ch].forEach((row,y)=>row.forEach((alpha,x)=>{
   c.fillStyle=alpha?'rgba('+(y===0?'255,198,135':'143,198,255')+','+(.08+.92*alpha/255)+')':'#b4d2ff0b';
   c.fillRect(x*20+1,y*20+1,18,18)
 }));
 c.fillStyle='#ffc687';c.fillRect(0,20,560,2);
 const top=data.glyphs[ch][0].map(q=>Math.round(q*63)/100);
 const start=18+slots[all('button',$('position')).findIndex(b=>b.getAttribute('aria-pressed')==='true')]*28;
 const edge=data.edge.slice(start,start+28);
 const sum=top.reduce((prev,v,k)=>prev+Math.abs(v-edge[k]),0);
 $('rim').textContent='原图色差　'+edge.filter(Boolean).join(' · ')+'\n模拟色差　'+top.filter(Boolean).join(' · ')+'\n绝对差之和　'+sum.toFixed(2)+' ＜ 4';
 $('letterTag').textContent='模拟字形 · '+ch;p.setAttribute('aria-label','模拟字形「'+ch+'」与顶端笔画');animate(p)
}
function showSlot(j){
 const slot=slots[j],hits=Array.from(data.topCandidates[slot]);$('survivors').textContent=hits.length;
 const choose=n=>{selected($('hits'),n);showGlyph(hits[n])};
 setup($('hits'),hits,choose);choose(hits.indexOf(picks[j]));traceText(j);
 $('glyphText').textContent=[
 '两簇各三个点，四个竹字头都能解释。试着切换上面的字，顶端不变。再看下一字留下的一横，「第一」才变得可信。',
 '三个暗点与另 25 处空白一起比。把 28 处差距的大小加起来，须小于 4。在这套条件下，只有「有」通过。',
 '「点」「虎」「卣」都能通过顶端筛选。接回前一个「有」字，比较下半部分，再看后续词语。',
 '「力」与「老」在最上方留下了同样的痕迹。下方色块和后面重复出现的「吃力」帮助取舍。'][j]
}
group('position',showSlot);showSlot(1);
// Two precomputed alternatives per six-column window.
function map(node,values,original){
 node.replaceChildren();values.forEach((v,i)=>{
  const el=document.createElement('span'),delta=Math.abs(v-original[i]);el.textContent=v;
  el.style.background='hsl(222 42% '+(9+(210-v)*.21)+'%)';
  tintSample(el,v);if(delta>1)el.classList.add('bad');
  el.title=(i<6?'上':'下')+'排第'+(i%6+1)+'格，差 '+delta;node.append(el)
 })
}
function showWindow(j){
 const w=data.windows[j];selected($('samples'),j);map($('observed'),w.observed,w.observed);
 const select=n=>{
   selected($('choices'),n);const vals=n?w.alternative:w.predicted;
   const delta=Math.max(...vals.map((v,i)=>Math.abs(v-w.observed[i])));
   $('largest').innerHTML='<b class="'+(delta>1?'bad':'')+'">'+delta+'</b>　最大绿值差';
   $('context').textContent=[
    '两种开头都通顺。上排第四格实测 146，「组」对应 146，换成「次」就到了 171。',
    '最接近的备选。上排第五格是 164，「43」正好对上，「45」是 162，绿值差 2。交卷时仍保留了疑问。',
    '「其实」和「确实」只差一个字。第二格原图为 157，换成「确」后降到 145。',
    '上排第四格实测 137。句末语气词从「啊」换成「了」，模拟值就变成了 180。'][j];
   $('candidate').innerHTML='模拟 · '+(n?w.alt:w.word)+'<small>上排 y = '+w.y[0]+'　下排 y = '+w.y[1]+'</small>';
   map($('predicted'),vals,w.observed);animate($('predicted'));animate($('largest'))
 };
 setup($('choices'),[w.word,w.alt],select);select(1)
}
setup($('samples'),data.windows.map(w=>w.label),showWindow);
all('button',$('samples')).forEach((el,i)=>el.innerHTML='<span>0'+(i+1)+'</span>'+el.textContent);showWindow(0);
// Verified answer and linked sample ledger.
let replayTimer,played=false;
const letters=[];
for(const p of all('p',$('answerText'))){
 const t=p.textContent;p.setAttribute('aria-label',t);p.replaceChildren();
 Array.from(t).forEach(ch=>{const k=document.createElement('span');k.className='unit';k.textContent=ch;k.setAttribute('aria-hidden','true');letters.push(k);p.append(k)})
}
function replay(){
 clearInterval(replayTimer);played=true;letters.forEach(k=>k.classList.toggle('hidden-unit',!paused()));
 if(paused())return;
 let n=0;replayTimer=setInterval(()=>{letters[n++].classList.remove('hidden-unit');if(n>=letters.length)clearInterval(replayTimer)},35)
}
$('replay').onclick=replay;document.addEventListener('motion',()=>{if(paused()){clearInterval(replayTimer);letters.forEach(k=>k.classList.remove('hidden-unit'))}});
new IntersectionObserver(([e])=>{if(e.isIntersecting&&!played&&!document.body.classList.contains('showing'))replay()},{threshold:.48}).observe($('answerText'));
let samples=[];const csv=['y,x,observed_G,predicted_G,signed_delta,included'];
data.rows.forEach(row=>row.x.forEach((x,k)=>{
 const a=row.observed[k],b=row.predicted[k],delta=b-a;csv.push([row.y,x,a,b,delta,+(a!==210)].join(','));
 if(a===210)return;
 const el=document.createElement('b');if(delta)el.className='diff';
 el.dataset.id=samples.length+1;$('matrix').append(el);samples.push({x,y:row.y,a,b,delta,el})
}));
function inspect(n){
 const v=samples[n-1];$('pick').value=n;$('gridNo').textContent=n+' / '+samples.length;
 $('point').textContent='('+v.x+', '+v.y+')　原图 '+v.a+'　模拟 '+v.b+'　差值 '+(v.delta>0?'+':'')+v.delta;
 samples.forEach(({el},i)=>el.classList.toggle('active',i===n-1))
}
$('matrix').onpointermove=$('matrix').onclick=e=>{if(e.target.dataset.id)inspect(+e.target.dataset.id)};
$('pick').oninput=e=>inspect(+e.target.value);inspect(samples.findIndex(s=>s.x===45&&s.y===64)+1);
$('csv').onclick=()=>save('AI-222格比对.csv',csv.join(String.fromCharCode(13,10)),'text/csv;charset=utf-8');
