// Two views preserve original event order. Long entries stay scrollable.
const evtTitles={duo_review:'增加下篇，公开项目',trace_review:'实验顺序与逐字对照',cut_review:'打码片头与数字试排',lens_review:'图解与视觉改版',
 input:'给出原图',submission:'交卷与保留意见',confirmation_and_brief:'确认结果，委托建站',
 location:'约定文件命名',revision_and_video:'评审和视频委托',
 narration_revision:'重配旁白，取消双字幕',voice_sample_consent:'同意试用普通话女声',voice_library_consent:'同意本机合成，单设语音库',
 'progress-1':'提出验证方法','progress-2':'开头猜「第一」','progress-3':'第一段有了候选',
 'progress-4':'转查数字和单位','progress-5':'准备局部对照'
};
const pad=n=>String(n).padStart(2,'0');
function listIndex(prefix,titles,handler){
 const list=$(prefix+'List'),select=$(prefix+'Select');
 select.replaceChildren();
 titles=titles.map((e,i)=>pad(i+1)+'　'+e);
 setup(list,titles,handler);
 titles.forEach((label,k)=>select.add(new Option(label,String(k))));
 select.onchange=()=>handler(+select.value)
}
function setIndex(prefix,buttons,n,total,owner){
 const list=$(prefix+'List'),btn=list.children[n];
 selected(list,n);$(prefix+'Select').value=String(n);
 $(prefix+'Counter').textContent=pad(n+1)+' / '+pad(total)+'　'+owner;
 $(buttons+'Prev').disabled=n===0;$(buttons+'Next').disabled=n===total-1;
 if(!list.offsetHeight)return;
 const top=btn.getBoundingClientRect().top-list.getBoundingClientRect().top;
 if(top<0)list.scrollTop+=top;
 else if(top+btn.offsetHeight>list.clientHeight)list.scrollTop+=top+btn.offsetHeight-list.clientHeight
}
let events,eventIdx=0,decisionIdx=0;
function showEvent(n){
 const e=events[n];
 if(!e)return;
 eventIdx=n;
 setIndex('event','evt',n,events.length,e.role==='user'?'作者':'AI');
 $('eventHeading').textContent=evtTitles[e.id]||e.id;
 const el=$('eventBody');
 el.textContent=e.text??[...e.lines||[],'',e.note].join('\n');
 if(e.id==='input'){
  const image=$('source').querySelector('img').cloneNode(true);el.append(image);
 }
 $('evtNote').textContent=e.text&&e.note?e.note:e.role==='user'?'作者提示词节选':e.id==='submission'?'当时提交的候选和保留意见':'面向作者的进度消息';
 el.scrollTop=0;animate(el)
}
function filterEvents(i){
 events=session.events.filter(e=>i||e.role==='user');
 listIndex('event',events.map(e=>evtTitles[e.id]||e.id),showEvent);showEvent(0)
}
$('evtNext').onclick=()=>showEvent(eventIdx+1);$('evtPrev').onclick=()=>showEvent(eventIdx-1);
group('roleMode',filterEvents);filterEvents(0);
function showDecision(n){
 const d=decisions.steps[n];if(!d)return;
 decisionIdx=n;
 setIndex('decision','step',n,decisions.steps.length,'实验记录');
 $('decisionTitle').textContent=d.question;
 const dl=$('decisionBody');dl.replaceChildren();
 for(const [key,title] of [['observation','观察'],['test','检验'],['outcome','结果'],['limit','限制']]){
  const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=title;dd.textContent=d[key];dl.append(dt,dd);
 }
 $('stepNote').textContent=d.source;animate(dl)
}
listIndex('decision',decisions.steps.map(d=>d.title),showDecision);showDecision(0);
$('stepNext').onclick=()=>showDecision(decisionIdx+1);$('stepPrev').onclick=()=>showDecision(decisionIdx-1);
$('getSession').onclick=()=>save('实验对话节选.json',JSON.stringify(session,null,2),'application/json;charset=utf-8');
$('getDecisions').onclick=()=>save('AI-判断依据.json',JSON.stringify(decisions,null,2),'application/json;charset=utf-8');
