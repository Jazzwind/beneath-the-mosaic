/* Documentary part II. The web views are captured from the curated local build. */
module.exports=({createCanvas,ctx,src,anim,clamp,mix,smooth,txt,box,dot,line,arrow,fade,cut,pastel,grad,halo,on,crop,mark,tag,heading,sweep,glyph,C,A,B,O,L,D,ink,mono,num,sans,data,digits,again,story,green,imagery,waveform,qr,measured})=>{
 const {max,min,floor,round,cos,sin,PI}=Math;
 const cream='#ffe4cb',W=1920,ice='#a5d9ff',rose='#faab99',violet='#b4adff',mint='#99e3c1';
 const fill=(x,y,w=1110,h=130)=>pastel(x,y,w,h,[C,'#b5ddff','#b1acff']);
 const left=(s,x,y,size=45,col=C,w=600,lim=1630)=>txt(s,x,y,size,col,w,'left',sans,lim);
 const big=(s,x,y,size=86,lim=1490)=>left(s,x,y,size,fill(x,y,940),700,lim);
 const screen=(img,x,y,w,h,sx=0,sy=0,sw=img.width,sh=img.height,r=16)=>{const g=ctx();g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();g.drawImage(img,sx,sy,sw,sh,x,y,w,h);g.restore()};
 const drawQR=(x,y,s)=>{
  let d=(qr.length+6)*s;
  box(x,y,d,d,'#fff',19);
  for(let i=0;i<qr.length;i++)for(let j=0;j<qr.length;j++)if(qr[i][j])box(x+(j+3)*s,y+(i+3)*s,s,s,'#050913');
 };
 const browser=(x,y,w,h)=>{box(x-2,y-46,w+4,h+50,'#181e2e',22,'#9cb6d74f',2);[rose,'#ffe5aa',mint].forEach((c,i)=>dot(x+27+i*22,y-22,6,c));txt('jazzwind.github.io / beneath-the-mosaic',x+w/2,y-24,23,D,500,'center',num)};
 function wave(x,y,w,h,base,secs,p=1,c=A,step=6){
  const n=floor(w/step);
  for(let i=0;i<n;i++){
   let a=waveform[base][i];
   let b=h*(.022+.95*min(1,a*2.75));
   box(x+i*step,y-b/2,step*.66,b,i/n<p?c:'#374157',3)
  }
 }
 function dotline(t,at,x,y,w,col=A){
  let end=x+w*anim(t,at,1);line(x,y,end,y,col,3);dot(end,y,6,col)
 }
 const caret=(x,y,p=1)=>{let g=ctx();g.save();g.translate(x,y);g.scale(p,p);g.beginPath();g.moveTo(0,0);g.lineTo(13,43);g.lineTo(22,33);g.lineTo(36,51);g.lineTo(44,43);g.lineTo(29,26);g.lineTo(44,20);g.closePath();g.fillStyle=C;g.strokeStyle='#121623';g.lineWidth=3;g.fill();g.stroke();g.restore()};
 function message(t,at,ls,sign,x=150,y=304,w=1610,shade=A){
  on(t,at,()=>{
   left(sign,x+75,y,34,shade,500);
   dot(x+25,y,20,shade+'21');dot(x+25,y,8,shade);
   box(x,y+68,w,78+ls.length*88,grad(x,y,x+w,y+240,'#192840','#1b1e33'),32,'#93bbfc47',2);
   ls.forEach((s,i)=>on(t,at+.17+.24*i,()=>left(s,x+56,y+143+i*88,58,C,600,w-114),16));
  })
 }
 function title(t,name,section){big(name,115,195,74);if(section)txt(section,1798,205,32,D,500,'right',sans,570)}
 function launch(t){
  cut(t,-.5,5.69,()=>{
   let p=anim(t,.12,1.7);
   halo(1452,516,604,'#6947f32b');
   for(let i=0;i<12;i++)for(let j=0;j<13;j++){
    let u=i*13+j,q=anim(t,.08+.028*(i+j)+.2*sin(u*7),1.6),w=39+5*sin(.68*t+u*.09);
    let high=j===3||j===4||j===8||j===9;
    fade((.25+.72*q)*(.68+.23*cos(i*.73+t+j*.52)),()=>{
     let x=1104+j*51,y=228+i*51+(1-q)*(207*sin(u*5));
     box(x,y,w,w,high?fill(x,y,50,65):'#385184',9)
    })
   }
   on(t,.14,()=>left('PART  II     /     制作手记',133,301,38,B,500));
   fade(p,()=>{big('答案之后',115,493,182);dotline(t,.98,139,660,119);left('一张截图，怎样变成一部影片？',130,752,48,D,500)},0,(1-p)*44)
  });
  cut(t,5.41,10.08,()=>{
   message(t,5.52,['所有的字都猜对了','先做成Markdown，然后再做成网页。'],'原作者发来的第二条消息   ·   节选',166,255,1588);
   on(t,8.06,()=>{left('接着，他把选择留到下一步。',175,689,42,D,500);left('“我先判断网页好不好”',170,796,64,B,600)})
  });
  cut(t,9.84,18.4,()=>{
   title(t,'这一次，谁要看懂它？','作者的要求   /   节选');
   const s=['假如我一个人，','我从来没有看过任何有关的东西，','我一上来我能知道这个人他干了些什么'];
   txt('“',164,462,180,A,600,'left',num);
   s.forEach((v,i)=>on(t,10.27+i*.81,()=>left(v,298,442+i*122,80,i==2?ice:C,600,1442),21));
   on(t,14.26,()=>{line(306,790,1674,790,'#859acc55',2);left('第 04 条   /   从头讲清楚整件事',306,848,33,D,400)})
  })
 }
 function md(t){
  cut(t,-.5,4.88,()=>{
   title(t,'先留下经过。','第 02 条   /   提示词节选');
   txt('“先做成Markdown，然后再做成网页。”',960,457,79,C,600);
   on(t,1.63,()=>{txt('Markdown',556,704,85,A,600,'center',num);arrow(835,1064,709,anim(t,2.39,.62),D)});
   on(t,3.12,()=>txt('互动网页',1370,701,80,B))
  });
  cut(t,4.57,11.91,()=>{
   title(t,'我按当时的顺序，存下这些。','实验档案.md');
   const x=131,y=308;
   box(x,y,1658,554,'#101928',25,'#94bdf243',2);
   const items=['#  马赛克下，还有字吗？','>  你现在给我演示一遍。','原图　　1420 × 112 像素','阶段记录　01　02　03　04　05','提交候选　→　原作者核对'];
   items.forEach((s,i)=>on(t,[4.66,5.06,6.58,8.2,10.17][i],()=>{
    let yy=383+101*i;
    txt('0'+(i+1),202,yy,35,'#8999b9',500,'center',num);
    left(s,309,yy,49,[ice,C,C,B,mint][i],500);
    if(i===2)crop(956,yy-28,740,0,0,1420,112,false);
   }));
   line(264,340,264,825,L,2);
  });
  cut(t,11.64,20.5,()=>{
   title(t,'提交和确认，分开保存。','先后顺序   /   首轮实验');
   let a=anim(t,12.04,2.1);line(204,385,204,385+265*a,'#80bff2',4);
   for(let i=0;i<2;i++)on(t,11.83+i*1.81,()=>{
    let y=385+i*265,c=i?mint:A;
    dot(204,y,26,'#131e35');dot(204,y,12,c);
    left(i?'下一条消息　 /　 原作者':'我交卷时　 /　 保留疑问',276,y,39,c,500);
    left(i?'“所有的字都猜对了”':'“尤其是 95/43 中最后那个数字。”',272,y+105,72,C,600)
   });
   on(t,16.05,()=>{tag('当时的疑问',1394,658,O,257);txt('3  还是  5 ？',1429,760,72,O,600)})
  })
 }
 function html(t){
  cut(t,-.5,5.44,()=>{
   title(t,'先定下网页的样子。','原作者的视觉参考');
   const ls=['深色模式','科技感','苹果发布会'];
   ls.forEach((s,i)=>on(t,[.6,2.81,4.02][i],()=>{
    let x=376+577*i;halo(x,497,290,['#3b61ac2c','#7253cc33','#635ce935'][i]);let w=194;
    if(!i)box(x-w/2,417,w,w,pastel(x-85,410,192,203,['#52729a','#101a31','#050816']),99,'#c7e3ff5e',2);
    if(i==1)for(let a=0;a<5;a++)for(let b=0;b<5;b++)fade(.25+.75*anim(t,2.78+a*.09+b*.085,.4),()=>box(x-112+a*46,402+b*46,40,40,pastel(x-116,399,230,238,[A,B]),6));
    if(i==2)for(let a=0;a<6;a++)box(x-117+a*8,440+a*9,238-a*16,148-a*8,'#071026',18,[B,C,D,A,C,B][a],3)
    txt(s,x,743,61,C)
   }))
  });
  cut(t,5.14,9.83,()=>{
   let x=164,y=167,w=1592,h=708,g=ctx(),q=smooth(t,6.56,2.45);
   browser(x,y,w,h);screen(imagery.hero0,x,y,w,h,0,0,1440,640,13);
   let u=x+w*(721+625*q)/1440;
   g.save();g.beginPath();g.rect(x,y,u-x,h);g.clip();screen(imagery.hero100,x,y,w,h,0,0,1440,640,13);g.restore();
   line(u,334,u,665,C,3);halo(u,500,103,'#b5f4ff42');
   box(994,753,466,21,'#11192b',11);line(1023,760,1452,760,D,4);dot(1023+429*q,760,14,A);caret(1025+429*q,765,.9)
  });
  cut(t,9.57,19.5,()=>{
   title(t,'换一个字，亲手看差别。','网页截屏   /   交互比对');
   const x=124,y=311,w=1672,h=559;
   browser(x,y,w,h);
   const s=smooth(t,11.38,1.52);
   screen(imagery[t<12.88?'compare0':'compare1'],x,y,w,h);
   caret(315+324*s,566-24*s,1.18);
   on(t,13.74,()=>{
    box(1351,393,135,104,null,12,O,4);box(1351,683,135,104,null,12,O,4);
    box(1215,596,383,80,'#0c101d',17);txt('171 − 146 = 25',1408,632,42,O,600,'center',num);
   })
  })
 }
 function edit(t){
  cut(t,-.45,6.21,()=>{
    title(t,'下一条委托，变成了影片。','第 04 条   /   提示词节选');
    message(t,.17,['我希望你能直接做成一个视频，','有解说、有讲解，然后有背景音乐，','有整个动画动效'],'原作者',178,312,1560,B)
  });
  cut(t,5.99,13.28,()=>{
    const p=smooth(t,9.67,.55);
    fade(1-p,()=>{title(t,'网页里，你决定先看什么。','选择一个位置');screen(imagery.hero50,117,318,1003,562);caret(635+106*sin(t*1.6),724,1.3);left('试一个字',1250,445,65,C,600);left('放大一格',1250,587,65,D,500);left('回头再看',1250,725,65,D,500)});
    fade(p,()=>{
     title(t,'到了视频里，我来带路。','先定位，再放大，最后比较');
     ['t70','t104','t161'].forEach((k,i)=>on(t,9.81+i*.54,()=>{let x=104+i*584;screen(imagery[k],x,402,548,308);txt(['找到位置','逐个试字','汇总结果'][i],x+274,796,46,i===1?B:C,600)}));
    })
  });
  cut(t,12.93,18.4,()=>{
    title(t,'把一句话，放到对应的画面上。','时间轴   /   同步示意');
    const x=309,w=1460,q=clamp((t-13.14)/4.39);
    for(let j=0;j<5;j++){screen(imagery[['t18','t33','t70','t104','t161'][j]],x+293*j,345,282,159);txt('0'+(j+1),x+293*j+9,304,29,D,500,'left',num)}
    ['画面','字幕','解说','配乐'].forEach((s,i)=>left(s,116,[419,570,687,812][i],38,D,500));
    ['三路检查','颜色','字距','比对','计数'].forEach((l,i)=>{box(x+293*i,532,282,78,'#1b2946',13);txt(l,x+140+i*293,570,40,A,500)});
    wave(x,689,w,122,57,18,q,A,6);
    for(let i=0;i<242;i++){let h=15+48*(.4+.37*cos(i*.27)+.19*sin(i*1.74));box(x+i*6,816-h/2,4,h,i/242<q?B:'#363951',2)}
    let u=x+q*w;line(u,305,u,870,C,4);dot(u,305,10,C)
  })
 }
 function voice(t){
  cut(t,-.45,8.59,()=>{
   title(t,'第一版，刚听开头就得改。','第 05 条   /   试听反馈');
   message(t,.32,['我希望听起来像一个真人在给观众讲这个故事，','普通话标准一点，语气、停顿都自然一点。'],'原作者   ·   节选',140,304,1650,O);
   on(t,3.34,()=>{left('配音',177,776,45,D,500);left('口音太重',327,767,70,O)});
   on(t,5.74,()=>{left('播放时',946,777,45,D,500);left('两套字幕重叠',1138,767,70,O)})
  });
  cut(t,8.29,18.5,()=>{
   title(t,'一段一段，听完再剪。','普通话女声   /   Serena');
   left('AI 合成解说',147,371,42,C,500);txt('第 06、07 条   ·   更换声音并单独归档',1760,373,33,D,500,'right');
   let p=clamp((t-8.35)/9.27);const x=146+1624*p;
   box(128,441,1664,212,'#11192c',26,'#98b2ff42',1.5);
   wave(146,544,1624,187,83.35,9.27,p,A,7);
   line(x,443,x,653,C,3);dot(x,441,8,C);
   on(t,10.96,()=>{left('普通话女声',143,756,54,A);left('语音库单独保存',145,840,34,D,400)});
   on(t,12.22,()=>{left('逐段试听',756,756,54,B);left('错读处补录',756,840,34,D,400)});
   on(t,15.16,()=>{left('画内字幕',1323,756,54,mint);left('剪辑用 SRT 另存',1325,840,34,D,400)})
  })
 }
 function units(t){
  cut(t,-.4,8.62,()=>{
   title(t,'他边看，边把时间报给我。','第 08 条   /   旧版时间码');
   const words=[['02:38','三组分别在哪里？'],['02:54','什么在往右挪？'],['04:23','“差一级”指什么？']];
   words.forEach(([m,q],i)=>on(t,i*.76+.18,()=>{
    const x=390+i*567;txt(m,x,423,92,ice,600,'center',num);txt(q,x,544,46,D,500);
   }));
   on(t,3.91,()=>{line(139,656,1782,656,L,2);txt('“我都不知道是十五个什么东西，五十个什么东西”',960,782,60,cream,600)});
  });
  cut(t,8.37,13.29,()=>{
   title(t,'只有数字，看不出在数什么。','修改前   /   示意');
   txt('15',540,530,266,D,600,'center',num);arrow(805,1118,546,anim(t,8.84),D);txt('50',1372,530,266,A,600,'center',num);
   on(t,10.4,()=>txt('字？　像素？　还是别的？',960,806,56,O,500));
  });
  cut(t,12.91,20.5,()=>{
   title(t,'让每一个勾，都能回到原图。','修改后   /   58 个色块');
   let x=129,y=283,w=1662,u=w/1420,ax=x+884*u,ay=y+54*u;
   crop(x,y,w,0,0,1420,112,false);box(x,y,w,112*u,'#08102388');crop(ax,ay,522*u,884,54,522,36,false);box(ax-3,ay-3,522*u+6,36*u+6,null,5,A,4);
   let k=smooth(t,13.42,.81);fade(k,()=>{
    line(ax,ay+49,131,523,'#749eccb0',2);line(ax+522*u,ay+49,1789,523,'#749eccb0',2);
    txt('29 列 × 2 排',940,469,36,C,600);
   });
   let p=clamp((t-16.16)/2.32),count=0;
   for(let j=0;j<2;j++)for(let i=0;i<29;i++){
    const hit=measured.weighted[j][i]===measured.original[j][i],x=134+57*i,y=534+71*j;
    let h=hit?smooth(p,(i+.24*j)*.03,.1):0;if(h>.5)count++;
    fade(anim(t,14+i*.035,.31),()=>{
     box(x,y,50,60,'#223148',10);
     fade(h,()=>{box(x,y,50,60,ice,10);line(x+12,y+29,x+22,y+40,ink,5);line(x+22,y+40,x+39,y+20,ink,5)});
    })
   }
   on(t,15.16,()=>{txt('绿值和原图完全一样',710,794,50,C);txt(count+' / 58 格',1293,791,79,A,600)})
  })
 }
 function order(t){
  cut(t,-.5,4.35,()=>{
    title(t,'有一次，我把顺序讲反了。','第 10 条   /   看片反馈');
    message(t,.15,['你没有按照你当时真正的处理顺序来执行啊。'],'原作者   ·   节选',145,317,1630,O);
    on(t,2.13,()=>txt('我重新打开了最初的对话。',953,749,57,D,500))
  });
  cut(t,4.07,9.82,()=>{
   title(t,'为了先解释怎么选字……','精剪版   /   旧顺序');
   const q=smooth(t,5.46,1.51);
   let xx=1140-988*q;
   for(let i=0;i<2;i++){
    const x=152+490*i+q*623;
    screen(imagery[i?'t104':'t70'],x,449,463,260);
    txt(i?'边缘比对':'标点定位',x+231,798,42,D,500);
   }
   let yy=433-125*sin(PI*q);
   box(xx,yy,574,291,'#362429',23,O,3);txt('策  第  笺  算',xx+287,yy+109,76,cream);txt('后来补做的四选一',xx+287,yy+225,44,O,500);
   if(q>.92)txt('被我提前了',xx+287,802,43,O)
  });
  cut(t,9.44,14.74,()=>{
    title(t,'回到第一轮的进度消息。','原记录   /   第 2 条');
    const x=173,y=459;
    txt('“',132,428,189,A,600);
    left('第二行有六处空隙，上半格是纯背景，',x,y,74,C,600);
    left('下半格还留着小点，像中文标点。',x,y+125,74,C,600);
    let p=smooth(t,11.66,.75);line(x+295,y+62,x+295+297*p,y+62,O,8);on(t,12.26,()=>{crop(173,713,1512,0,0,1420,112,false)})
  });
  cut(t,14.4,21.4,()=>{
    title(t,'按记录，把镜头排回来。','实录版   /   现在的顺序');
    for(let i=0;i<3;i++)on(t,14.53+i*1.29,()=>{
     let x=118+i*577;
     if(!i)screen(imagery.t70,x,396,529,298);
     if(i===1){box(x,396,529,298,'#131f32',20);crop(x+42,449,445,18,50,28,11,false);box(x+38,490,452,25,null,6,O,3)}
     if(i===2){box(x,396,529,298,'#131f32',20);glyph('有',x+264,540,232,A,1,true)}
     txt(['01　标点和字距','02　上沿笔画','03　筛出“有”'][i],x+264,784,47,i===2?A:C);
    })
  })
 }
 function share(t){
  cut(t,-.5,14.85,()=>{
   title(t,'这次，他想把实验公开。','第 11 条   /   发布委托');
   const s=[['原图与互动页','index.html'],['实验档案','Markdown'],['双篇影片','MP4'],['复核数据','JSON']];
   left('Jazzwind',143,367,63,C,600);left('/   beneath-the-mosaic',466,367,60,A,500);
   for(let i=0;i<4;i++)on(t,2.42+i*1.21,()=>{
    let x=144+417*i;box(x,475,381,230,'#141f37',23,'#89aef048',1.5);
    left(s[i][1],x+36,542,34,A,500);left(s[i][0],x+36,631,46,C,600);
   });
   on(t,9.86,()=>{dot(164,823,9,O);left('留在本地　完整对话与试录',198,820,42,D,500)});
   on(t,12.34,()=>{dot(991,823,9,mint);left('公开分享　必要的提示词节选',1022,820,42,mint,500)})
  });
  cut(t,14.55,22.7,()=>{
   left('PIXEL TRACE    /    互动实验',126,269,37,B,500);big('换你来试。',106,477,150);
   left('换一个字，看看哪一格先变。',131,663,53,C,500);
   left('jazzwind.github.io/beneath-the-mosaic/',133,817,42,A,500,1130);
   drawQR(1296,267,12);txt('扫码打开互动网页',1530,818,41,D,500)
  })
 }
 return (n,t,d)=>[launch,md,html,edit,voice,units,order,share][n-16](t)
}
