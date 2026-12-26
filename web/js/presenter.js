// Manual, reversible presentation. Use arrow keys outside interactive controls.
const scenes=[
 ['提问与分工','#origin','.commission'],
 ['原始截图','#origin','.heading,.plate,.plate + .below'],
 ['色块揭秘','#origin','.ink-demo'],
 ['字距修正','#origin','.spacing'],
 ['顶端筛选','#glyph .wide','.heading,#trace,.glyph-lab,.glyph-foot'],
 ['字格交叠','#glyph .wide','.join-demo'],
 ['替字比对','#compare','.heading,.lab'],
 ['逐句检验','#compare','.sequence'],
 ['对照试错','#compare','.trial'],
 ['数字替换','#compare','.digits'],
 ['完整候选','#reveal .wide','h2,.answer,.receipt'],
 ['逐格核对','#reveal .wide','.summary,.caveat,.results-actions'],
 ['协作记录','#making','.time-line,.folds'],
 ['提示归档','#archive .wide','.notebook'],
 ['判断索引','#archive .wide','.decisions'],
 ['制作过程','#making','.folds,.wrapup']
];
let scene=-1,sceneScroll=0;
function stageScreen(j){
 const [,sel,targets]=scenes[j];
 const block=document.querySelector(sel), section=block.closest('section');
 all('main .screen,main .part,main .inner').forEach(el=>el.classList.remove('screen','part','inner'));
 section.classList.add('screen');block.classList.add('inner');
 for(const child of block.children)if(child.matches(targets))child.classList.add('part');
 document.body.dataset.stage=j+1;
 window.scrollTo({top:0,behavior:'instant'});
 if(!paused())block.animate([{opacity:.07,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:435,easing:'cubic-bezier(.17,.68,.2,1)'});
}
const showing=()=>$('playbar').hidden===false;
function present(j){
 if(j<0||j>=scenes.length)return;
 const [title]=scenes[j];if(scene<0)sceneScroll=scrollY;scene=j;
 $('playbar').hidden=false;document.body.classList.add('showing');menu(false);
 $('sceneNow').textContent=String(j+1).padStart(2,'0')+' / '+scenes.length+'　'+title;
 $('back').disabled=j===0;$('forward').disabled=j===scenes.length-1;
 if(j===12||j===15)all('.folds details')[j===12?0:1].open=true;
 if(j===1){selected($('mode'),0);mode(0)}
 if(j===2){$('weight').value=3;drawWeight()}
 if(j===3){selected($('widthMode'),0);setWidth(30)}
 if(j===4){selected($('position'),1);showSlot(1)}
 if(j===5)drawOverlap(5);
 if(j===6)showWindow(0);
 if(j===8){selected($('trialMode'),0);showTrial(0)}
 if(j===9)loadDigit(3);
 stageScreen(j);
 if(j===10)replay();
 if(j===4)lightUp();
 if(j===7){lastStep=-1;revealMore()}
 if(j===13){selected($('roleMode'),0);filterEvents(0)}
 if(j===14)showDecision(0);
 if(j===15)$('back').focus({preventScroll:true});
 if(j===0)$('forward').focus({preventScroll:true});
}
function leave(){
 $('playbar').hidden=true;document.body.classList.remove('showing');
 delete document.body.dataset.stage;
 all('main .screen,main .part,main .inner').forEach(el=>el.classList.remove('screen','part','inner'));
 $('showtime').focus({preventScroll:true});window.scrollTo({top:sceneScroll,behavior:'instant'});scene=-1;updatePage()
}
$('stageMd').onclick=()=>$('getMd').click();
$('jumpArchive').onclick=e=>{if(showing()){e.preventDefault();present(13)}else{selected($('roleMode'),0);filterEvents(0)}};
$('showtime').onclick=()=>{present(0);$('forward').focus({preventScroll:true})};
$('forward').onclick=()=>present(scene+1);$('back').onclick=()=>present(scene-1);
$('endShow').onclick=leave;
document.addEventListener('keydown',e=>{
 if(!showing()||$('reader').open||cinema.open)return;
 if(e.key==='Escape'){leave();return}
 if(e.target.matches('input,select,textarea')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();present(scene+(e.key==='ArrowLeft'?-1:1))}
});
