// Primary sources, simplified experiments and linked records for the narrated edition.
const session=JSON.parse($('session').textContent),decisions=JSON.parse($('decisions').textContent);
const eventById=id=>session.events.find(e=>e.id===id);
$('originalPrompt').textContent=eventById('input').text;
$('firstReply').textContent=eventById('progress-1').text;
$('doubt').textContent=eventById('submission').note;
$('verification').textContent='原作者在收到答案后，确认两行文字全部猜对。';
const rgb=arr=>'rgb('+arr.join(',')+')';
function drawWeight(){
 const lines=+$('weight').value;
 const c=$('brush').getContext('2d');
 const g=Math.round(210-188*lines/18);
 for(let y=0;y<18;y++)for(let x=0;x<18;x++){
   const t=Math.floor((18-lines)/2);
   c.fillStyle=y>=t&&y<t+lines?'#0b160f':'#35d28d';
   c.fillRect(x*18,y*18,17,17);
 }
 $('stroke').textContent=lines+' px';
 $('coverage').textContent=lines*18+' 点';
 $('swatch').style.background=rgb([53-(53-11)*lines/18,g,141-(141-15)*lines/18]);
 $('sample63').style.background=rgb(data.sampleRGB[0][3]);
 $('green').textContent=g;updateBlend(lines,g);
 const diff=g-y1.observed[3];
 $('inkFinding').textContent=diff===0?'绿值吻合。36 个暗点可以排成一横，也能排出别的形状，还得检查相邻的字。':'模拟值比原图'+(diff>0?'高':'低')+Math.abs(diff)+'。试着'+(diff>0?'加粗':'调细')+'横画，让它接近 189。';
 $('inkFinding').classList.toggle('success',!diff);
}
$('weight').oninput=drawWeight;drawWeight();

// Upper strip shows the same 28-column glyph coverage as the matching pane.
// Lower strips use the actual green cells from source columns 1–6.
const excerpt=Array.from(data.lines[1].slice(0,4));
function drawOverlap(k){
 const c=$('joined').getContext('2d'),left=(k-1)*18;
 $('joinPos').value=k;
 $('joinNo').textContent=k+' / 6';
 $('joinCoord').textContent='x = '+(left+18)+'–'+(left+35);
 c.clearRect(0,0,1120,370);
 const labels=[];
 excerpt.forEach((ch,i)=>{
   const from=i*28,n=Math.max(0,Math.min(left+18,from+28)-Math.max(left,from));
   if(n)labels.push('「'+ch+'」的 '+n+' 列');
   data.glyphs[ch].forEach((row,y)=>row.forEach((q,x)=>{
     if(!q)return;
     const on=from+x>=left&&from+x<left+18;
     c.fillStyle='rgba('+(on?'255,214,168':'148,190,255')+','+q/255+')';
     c.fillRect((from+x)*10,y*10,9.6,9.6);
   }));
   c.strokeStyle='#aac1e373';c.lineWidth=2;
   c.strokeRect(i*280+1,1,278,368)
 });
 c.fillStyle='#b9cefa15';c.fillRect(left*10,10,180,360);
 c.strokeStyle='#ffc687';c.lineWidth=4;c.strokeRect(left*10+2,12,176,356);
 c.setLineDash([6,6]);c.strokeStyle='#ffc687b8';c.lineWidth=2;c.beginPath();c.moveTo(left*10,190);c.lineTo(left*10+180,190);c.stroke();c.setLineDash([]);
 selected($('joinCells'),k-1);
 $('overlap').textContent='第 '+k+' 格横跨'+labels.join('和')+'。'+(labels.length>1?'改动其中任一字，都可能影响这格。':'这个位置可以单独检查一个字。');
}
for(let k=1;k<=6;k++){
 const b=document.createElement('button');b.setAttribute('aria-label','取第 '+k+' 列');
 b.onclick=()=>drawOverlap(k);
 for(let j=0;j<2;j++){
   const span=document.createElement('span');
   span.style.background=rgb(data.sampleRGB[j][k]);span.textContent=data.rows[j+3].observed[k];b.append(span);
 }
 $('joinCells').append(b)
}
$('joinPos').oninput=e=>drawOverlap(+e.target.value);
drawOverlap(5);

const retests=JSON.parse($('retests').textContent);
const trials=[
 {type:'原实验　/　早期比较',title:'哪一种「吃力」？',
  why:'第二组已经有了开头，后面的「已经」「有点」「比较」读起来都通顺。把三种说法依次排回相同的位置，比较多格的整体偏差。',
  rows:[['已经吃力了',26.6],['有点吃力了',16.6],['比较吃力了',5.2]],max:26.6,winner:2,unit:'早期综合偏差，约值，越小越接近',
  finding:'「比较吃力了」在当时的排法下偏差最小。这里比较多格误差的平方和再开方，和上一组实验的单格最大差分开看。'},
 {type:'第二版复算　/　已知全文',title:'第二行右边，哪里错位了？',
  why:'看「第三组」附近。第二行右侧的色块边界比预计的靠右约 2 像素。在这里取 29 列、上下两排共 58 格，比较模拟图与原图的绿值。',
  rows:retests.shifts.slice(1).map((m,i)=>[['不移动','右移 2 像素','按位置加权'][i],m.right.exact]),max:58,winner:2,unit:'58 格中，模拟绿值与原图完全相同的格数',
  finding:'统一右移时，只有 15 格的绿值完全一样。把原位置和右移后的结果按位置混合，有 50 格完全一样。这是用本图拟合的近似模型，无法确定原软件具体用了哪种算法。'},
 {type:'原实验　/　第一行排版',title:'常见的 kg 写在哪里？',
  why:'分组和吃力让训练记录成为一个合理猜测。但补上 kg 后，字母 g 向下伸的笔画让底格太深。还得试斜杠、空格、星号和重复数字。',
  rows:[['数字',16.42],['斜杠',11.96],['空格',8.29]],max:28,winner:-1,unit:'微软雅黑 28 像素下的近似字宽，单位为像素',
  finding:'版式助手逐步延长数字串，保留更匹配的开头。按自然字宽累计到末端约为 346.66，先取整再累加只到 342。最终候选保留原样，未加单位。'}
];
function showTrial(i){
 $('phraseControl').hidden=i!==3;
 const pair=retests.phrases[+$('phraseMode').value];
 const t=i===3?{
 type:'第二版复算　/　已知全文',title:pair.variant+'，行得通吗？',
 why:'拿已知答案做对照。挑一个替代词，只改这一处。第二行 156 个取样点都保留，包括背景。比较每一格绿色数值的差，分别平方再相加。',
 rows:[[pair.original,retests.baseline.sumSquared],[pair.variant,pair.sumSquared]],
 max:Math.max(retests.baseline.sumSquared,pair.sumSquared),winner:0,unit:'整行差平方和，柱子越短越吻合。每组单独定标。',
 finding:pair.variant==='其实帅点勉强'?'换成「帅」后，156 个采样点里只有一个变了。坐标 (765, 76) 实测 182，「有」预测 182，「帅」预测 183。颜色太接近，还要看句义。':'换词后，'+pair.exact+' 格与原图完全相同，最大绿值差为 '+pair.maxAbs+'。保留「'+pair.original+'」时，142 格完全相同，最大差为 1。'
 }:trials[i];
 $('trialProblem').textContent=t.why;$('trialType').textContent=t.type;$('trialHead').textContent=t.title;
 $('trialRead').dataset.read=i===3||i===1?16:i+6;
 $('trialVisual').replaceChildren();
 for(const [k,[label,value]] of t.rows.entries()){
  const row=document.createElement('div');
  row.className='trial-row'+(k===t.winner?' win':'');
  const n=document.createElement('span'),bar=document.createElement('b'),val=document.createElement('strong');
  n.textContent=label;val.textContent=value;
  bar.style.setProperty('--share',100*value/t.max+'%');
  row.append(n,bar,val);$('trialVisual').append(row);
 }
 const note=document.createElement('div');note.className='smallcap';note.textContent=t.unit;$('trialVisual').append(note);
 $('trialOutcome').textContent=t.finding;
 animate($('trialVisual'));animate($('trialOutcome'));
}
retests.phrases.forEach((p,i)=>$('phraseMode').add(new Option(p.original+' → '+p.variant,String(i))));
$('phraseMode').value=String(retests.phrases.findIndex(p=>p.variant==='其实帅点勉强'));
$('phraseMode').onchange=()=>showTrial(3);
group('trialMode',showTrial);showTrial(0);
