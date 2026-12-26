const $=id=>document.getElementById(id), all=(s,el=document)=>Array.from(el.querySelectorAll(s));
const data=JSON.parse($('data').textContent),doc=JSON.parse($('md').textContent);
const paused=()=>document.body.classList.contains('paused');
function motion(stop){
  document.body.classList.toggle('paused',stop);document.body.classList.toggle('motion-allowed',!stop);
  $('motion').title=stop?'开启动效':'暂停动效';$('motion').setAttribute('aria-label',$('motion').title);
  document.dispatchEvent(new Event('motion'))
}
const pref=matchMedia('(prefers-reduced-motion: reduce)');
motion(pref.matches);pref.addEventListener('change',e=>motion(e.matches));$('motion').onclick=()=>motion(!paused());
function save(name,body,type){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body],{type}));a.download=name;
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
$('getMd').onclick=()=>save('实验档案.md',doc.replace(/\]\((?:\.\/)?(?:media|evidence)\/input\.png\)/g,']('+$('source').querySelector('img').src+')'),'text/markdown;charset=utf-8');
const sections=all('nav a').map(a=>[a,$(a.hash.slice(1))]);
function updatePage(){
  $('nav').classList.toggle('stuck',scrollY>30);$('progress').style.width=100*scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+'%';
  const active=sections.filter(([,s])=>s.getBoundingClientRect().top<=innerHeight*.37).pop();
  sections.forEach(([a,s])=>a.classList.toggle('active',!!active&&a===active[0]));
  all('.steps article').forEach(el=>{const r=el.getBoundingClientRect();el.classList.toggle('lit',r.top<innerHeight*.8&&r.bottom>innerHeight*.1)})
}
window.addEventListener('scroll',updatePage,{passive:true});window.addEventListener('resize',updatePage);updatePage();
function menu(open){$('links').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',String(open))}
$('menu').onclick=()=>menu(!$('links').classList.contains('open'));$('links').onclick=()=>menu(false);
document.addEventListener('click',e=>{if(!e.target.closest('#nav'))menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
const viewed=new IntersectionObserver(entries=>entries.forEach(e=>{
 if(e.isIntersecting){e.target.classList.add('animate-in');viewed.unobserve(e.target)}
}),{threshold:.09});
all('.reveal').forEach(el=>viewed.observe(el));
function selected(node,j){all('button',node).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===j)))}
function setup(node,labels,callback){
  node.replaceChildren();
  labels.forEach((label,i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>callback(i);node.append(b)})
}
function group(id,fn){const a=$(id);all('button',a).forEach((b,i)=>{b.onclick=()=>{selected(a,i);fn(i)}})}
function animate(el){
 if(!paused()&&el.animate)el.animate([{opacity:.34,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:300,easing:'ease-out'})
}
