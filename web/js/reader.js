// Self-contained reader with mouse, keyboard and small-screen navigation.
const reader=$('reader'),pane=$('article-wrap'),chapters=all('h1,h2',$('article'));
function go(j){
 const el=chapters[j]||chapters[0];pane.scrollTop+=el.getBoundingClientRect().top-pane.getBoundingClientRect().top-24
}
chapters.forEach((h,i)=>{
 const name=i===0?'卷首':h.textContent;
 const el=document.createElement('button');el.textContent=name;el.onclick=()=>go(i);$('toc').append(el);
 $('chapter-select').add(new Option(name,String(i)))
});
$('chapter-select').onchange=e=>go(+e.target.value);
function highlight(){
 let index=0;chapters.forEach((el,i)=>{if(el.getBoundingClientRect().top<=pane.getBoundingClientRect().top+56)index=i});
 if(pane.scrollHeight-pane.scrollTop-pane.clientHeight<5)index=chapters.length-1;
 all('button',$('toc')).forEach((el,i)=>el.classList.toggle('on',i===index));$('chapter-select').value=String(index)
}
pane.onscroll=highlight;
all('[data-read]').forEach(el=>el.onclick=()=>{menu(false);reader.showModal();go(+el.dataset.read);highlight();const b=all('button',$('toc'))[+el.dataset.read];if(b)b.scrollIntoView({block:'nearest',behavior:'instant'})});
$('close').onclick=()=>reader.close();
reader.addEventListener('click',e=>{if(e.target!==reader)return;const r=reader.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)reader.close()});
