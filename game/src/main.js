'use strict';
/* Atlas of Small Changes — a cartographer's spot-the-difference journey.
   Click either plate to ring a change on both. Pure Canvas 2D, no assets. */
const W=1280,H=720;
const cv=document.getElementById('cv'),ctx=cv.getContext('2d');
const PANEL_Y=118,PANEL_W=600,PANEL_H=504,PANEL_X=[26,654];
const SX=PANEL_W/100,SY=PANEL_H/84;
const params=new URLSearchParams(location.search);
const SHOT=params.get('shot');

const G={screen:'menu',level:0,found:new Set(),score:0,streak:0,bestStreak:0,mistakes:0,
  hints:3,time:0,running:false,paused:false,muted:false,zoom:false,mouse:{x:-99,y:-99},
  cross:{panel:0,x:50,y:42,on:false},flash:null,hintPulse:null,shake:0,results:[],msg:'',msgT:0,
  unlocked:4,totalScore:0,startedAt:0};
let buttons=[];

function fmtTime(s){s=Math.max(0,Math.floor(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');}
function level(){return LEVELS[G.level];}
function remain(){return level().diffs.length-G.found.size;}

/* ---------- synthesized audio ---------- */
let AC=null;
function audio(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)();}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC;}
function tone(f,dur,type,vol,when,slide){if(G.muted)return;const ac=audio();if(!ac)return;
  const t0=ac.currentTime+(when||0),o=ac.createOscillator(),g=ac.createGain();
  o.type=type||'sine';o.frequency.setValueAtTime(f,t0);
  if(slide)o.frequency.exponentialRampToValueAtTime(slide,t0+dur);
  g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(vol||.16,t0+.015);
  g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(ac.destination);o.start(t0);o.stop(t0+dur+.05);}
const sfx={
  click:()=>tone(660,.07,'triangle',.1),
  found:st=>{const base=620+Math.min(st,6)*70;tone(base,.16,'sine',.18);tone(base*1.5,.24,'sine',.16,.07);tone(base*2,.3,'triangle',.1,.14);},
  wrong:()=>tone(150,.28,'sawtooth',.09,0,95),
  hint:()=>{tone(880,.14,'sine',.12);tone(1174,.2,'sine',.12,.1);},
  complete:()=>{[523,659,784,1046,1318].forEach((f,i)=>tone(f,.34,'triangle',.16,i*.11));},
  fanfare:()=>{[392,523,659,784,1046,784,1046,1318].forEach((f,i)=>tone(f,.4,'triangle',.17,i*.14));},
};

/* ---------- flow ---------- */
function startLevel(i){G.level=i;G.found=new Set();G.score=0;G.streak=0;G.bestStreak=0;G.mistakes=0;
  G.hints=3;G.time=0;G.running=true;G.paused=false;G.screen='play';G.flash=null;G.hintPulse=null;
  G.msg='Find all '+level().diffs.length+' changes';G.msgT=2.6;}
function finishLevel(){G.running=false;const L=level();
  const timeBonus=Math.max(0,Math.round(600-G.time*2)),hintBonus=G.hints*75;
  const total=G.score+timeBonus+hintBonus;
  const stars=G.mistakes===0&&G.hints===3?3:(G.mistakes<=3?2:1);
  G.results[G.level]={score:total,base:G.score,timeBonus,hintBonus,time:G.time,mistakes:G.mistakes,stars,bestStreak:G.bestStreak};
  G.totalScore=G.results.reduce((a,r)=>a+(r?r.score:0),0);
  const last=G.level===LEVELS.length-1;
  G.screen=last&&G.results.filter(Boolean).length===LEVELS.length?'allcomplete':'complete';
  if(G.screen==='allcomplete')sfx.fanfare();else sfx.complete();}
function guess(panel,sx,sy){
  if(G.screen!=='play'||G.paused||!G.running)return;
  const diffs=level().diffs;let hit=-1,best=1e9;
  diffs.forEach((d,i)=>{if(G.found.has(i))return;const dist=Math.hypot(d.x-sx,(d.y-sy)*1.05);
    if(dist<d.r&&dist<best){best=dist;hit=i;}});
  if(hit>=0){G.found.add(hit);G.streak++;G.bestStreak=Math.max(G.bestStreak,G.streak);
    const pts=100+(G.streak-1)*25;G.score+=pts;
    G.flash={panel,x:diffs[hit].x,y:diffs[hit].y,ok:true,t:0,pts};
    G.msg=remain()>0?('Found: '+diffs[hit].label+'  +'+pts):'Plate complete!';G.msgT=2.2;sfx.found(G.streak);
    if(remain()===0)setTimeout(finishLevel,650);
  }else{G.mistakes++;G.streak=0;G.score=Math.max(0,G.score-40);G.time+=5;G.shake=.32;
    G.flash={panel,x:sx,y:sy,ok:false,t:0};G.msg='Not a change — 5s penalty';G.msgT=1.8;sfx.wrong();}
}
function useHint(){if(G.screen!=='play'||G.paused||G.hints<=0)return;
  const left=level().diffs.map((d,i)=>i).filter(i=>!G.found.has(i));if(!left.length)return;
  const i=left[Math.floor(Math.random()*left.length)];G.hints--;G.score=Math.max(0,G.score-30);
  G.hintPulse={x:level().diffs[i].x,y:level().diffs[i].y,t:0};G.msg='Hint: look inside the pulsing ring';G.msgT=2.2;sfx.hint();}

/* ---------- drawing helpers ---------- */
function rr2(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function txt(s,x,y,size,col,align,weight,font){ctx.fillStyle=col;ctx.font=(weight||'600')+' '+size+'px '+(font||'Georgia, "Times New Roman", serif');
  ctx.textAlign=align||'left';ctx.textBaseline='middle';ctx.fillText(s,x,y);}
function button(x,y,w,h,label,action,opts){opts=opts||{};buttons.push({x,y,w,h,action});
  const hov=G.mouse.x>=x&&G.mouse.x<=x+w&&G.mouse.y>=y&&G.mouse.y<=y+h;
  rr2(x,y,w,h,10);ctx.fillStyle=opts.primary?(hov?'#c2571f':'#a84a18'):(hov?'rgba(255,243,214,.32)':'rgba(255,243,214,.16)');ctx.fill();
  ctx.strokeStyle=opts.primary?'#e8a34b':'rgba(232,197,138,.75)';ctx.lineWidth=1.6;ctx.stroke();
  txt(label,x+w/2,y+h/2+1,opts.size||17,opts.primary?'#fff6e0':'#f6e3c2','center','700');}
function backdrop(){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#241a2e');g.addColorStop(.55,'#38253a');g.addColorStop(1,'#1d1424');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const R=rng(7);for(let i=0;i<90;i++){ctx.fillStyle='rgba(246,227,194,'+(.05+R()*.16)+')';ctx.beginPath();ctx.arc(R()*W,R()*H,R()*1.5+.4,0,7);ctx.fill();}
  ctx.strokeStyle='rgba(232,197,138,.35)';ctx.lineWidth=2;ctx.strokeRect(10,10,W-20,H-20);
  ctx.strokeStyle='rgba(232,197,138,.18)';ctx.strokeRect(16,16,W-32,H-32);}

function drawPanel(idx,t){
  const x=PANEL_X[idx];
  ctx.save();
  if(G.shake>0)ctx.translate((Math.random()-.5)*G.shake*14,(Math.random()-.5)*G.shake*10);
  // gilt frame
  rr2(x-7,PANEL_Y-7,PANEL_W+14,PANEL_H+14,12);ctx.fillStyle='#8a5a2e';ctx.fill();
  rr2(x-4,PANEL_Y-4,PANEL_W+8,PANEL_H+8,10);ctx.fillStyle='#d9a84e';ctx.fill();
  ctx.save();rr2(x,PANEL_Y,PANEL_W,PANEL_H,7);ctx.clip();
  ctx.translate(x,PANEL_Y);ctx.scale(SX,SY);
  level().draw(ctx,idx,t);
  ctx.restore();
  // found rings on both plates
  for(const i of G.found){const d=level().diffs[i],cx=x+d.x*SX,cy=PANEL_Y+d.y*SY,r=d.r*SX*.92;
    ctx.strokeStyle='rgba(30,20,10,.55)';ctx.lineWidth=7;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
    ctx.strokeStyle='#ffd94d';ctx.lineWidth=4.2;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.stroke();
    ctx.strokeStyle='#fff6d8';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,cy,r-3.4,0,7);ctx.stroke();
    ctx.fillStyle='#ffd94d';ctx.beginPath();ctx.arc(cx+r*.72,cy-r*.72,10.5,0,7);ctx.fill();
    ctx.strokeStyle='#7a4a10';ctx.lineWidth=2.4;ctx.beginPath();ctx.moveTo(cx+r*.72-4.6,cy-r*.72);ctx.lineTo(cx+r*.72-1.2,cy-r*.72+3.6);ctx.lineTo(cx+r*.72+5,cy-r*.72-3.8);ctx.stroke();}
  if(G.hintPulse){const p=G.hintPulse,cx=x+p.x*SX,cy=PANEL_Y+p.y*SY;
    for(let k=0;k<3;k++){const rr3=26+((p.t*46+k*30)%90);ctx.strokeStyle='rgba(94,234,212,'+(0.85-rr3/130)+')';
      ctx.lineWidth=3.4;ctx.beginPath();ctx.arc(cx,cy,rr3,0,7);ctx.stroke();}}
  if(G.flash&&G.flash.panel===idx){const f=G.flash,cx=x+f.x*SX,cy=PANEL_Y+f.y*SY;
    ctx.strokeStyle=f.ok?'rgba(120,255,170,.95)':'rgba(255,90,90,.95)';ctx.lineWidth=4;
    ctx.beginPath();ctx.arc(cx,cy,14+f.t*64,0,7);ctx.stroke();
    if(f.ok)txt('+'+f.pts,cx,cy-34-f.t*26,21,'#a8ffc4','center','800','system-ui, sans-serif');
    else{ctx.strokeStyle='#ff5a5a';ctx.lineWidth=4.4;ctx.beginPath();
      ctx.moveTo(cx-11,cy-11);ctx.lineTo(cx+11,cy+11);ctx.moveTo(cx+11,cy-11);ctx.lineTo(cx-11,cy+11);ctx.stroke();}}
  if(G.cross.on){const cx=x+G.cross.x*SX,cy=PANEL_Y+G.cross.y*SY,active=G.cross.panel===idx;
    ctx.strokeStyle=active?'#5eead4':'rgba(94,234,212,.35)';ctx.lineWidth=2.6;
    ctx.beginPath();ctx.arc(cx,cy,17,0,7);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx-25,cy);ctx.lineTo(cx-8,cy);ctx.moveTo(cx+8,cy);ctx.lineTo(cx+25,cy);
    ctx.moveTo(cx,cy-25);ctx.lineTo(cx,cy-8);ctx.moveTo(cx,cy+8);ctx.lineTo(cx,cy+25);ctx.stroke();}
  ctx.restore();
  txt(idx===0?'ORIGINAL':'ALTERED COPY',x+PANEL_W/2,PANEL_Y+PANEL_H+24,14.5,'rgba(246,227,194,.85)','center','700','system-ui, sans-serif');
}
function drawMagnifier(t){
  if(!G.zoom||G.screen!=='play')return;
  for(let idx=0;idx<2;idx++){const x=PANEL_X[idx];
    if(G.mouse.x<x||G.mouse.x>x+PANEL_W||G.mouse.y<PANEL_Y||G.mouse.y>PANEL_Y+PANEL_H)continue;
    const sx=(G.mouse.x-x)/SX,sy=(G.mouse.y-PANEL_Y)/SY,R=104,Z=2.1;
    ctx.save();ctx.beginPath();ctx.arc(G.mouse.x,G.mouse.y,R,0,7);ctx.clip();
    ctx.translate(G.mouse.x,G.mouse.y);ctx.scale(Z,Z);ctx.translate(-sx*SX,-sy*SY);ctx.scale(SX,SY);
    level().draw(ctx,idx,t);ctx.restore();
    ctx.strokeStyle='#d9a84e';ctx.lineWidth=5;ctx.beginPath();ctx.arc(G.mouse.x,G.mouse.y,R,0,7);ctx.stroke();
    ctx.strokeStyle='rgba(255,246,216,.9)';ctx.lineWidth=1.8;ctx.beginPath();ctx.arc(G.mouse.x,G.mouse.y,R-4,0,7);ctx.stroke();
    ctx.strokeStyle='#8a5a2e';ctx.lineWidth=11;ctx.lineCap='round';ctx.beginPath();
    ctx.moveTo(G.mouse.x+R*.72,G.mouse.y+R*.72);ctx.lineTo(G.mouse.x+R*1.12,G.mouse.y+R*1.12);ctx.stroke();return;}
}
function drawHUD(){
  txt('ATLAS OF SMALL CHANGES',30,40,25,'#f6e3c2','left','800');
  txt(level().place+' — '+level().name,30,70,16.5,'rgba(246,227,194,.78)','left','600');
  // big remain counter, center
  rr2(472,22,336,72,14);ctx.fillStyle='rgba(20,12,24,.62)';ctx.fill();
  ctx.strokeStyle='#d9a84e';ctx.lineWidth=2;ctx.stroke();
  txt(String(remain()),540,58,46,'#ffd94d','center','800','system-ui, sans-serif');
  txt(remain()===1?'difference remains':'differences remain',700,46,18.5,'#fff6e0','center','700','system-ui, sans-serif');
  txt(G.found.size+' of '+level().diffs.length+' found',700,72,15.5,'rgba(246,227,194,.85)','center','600','system-ui, sans-serif');
  // right stats
  txt('⏱ '+fmtTime(G.time),1250,36,21,'#fff6e0','right','700','system-ui, sans-serif');
  txt('Score '+G.score+(G.streak>1?'   🔥×'+G.streak:''),1250,64,17,'rgba(246,227,194,.92)','right','700','system-ui, sans-serif');
  txt('Mistakes '+G.mistakes,1250,88,14,'rgba(246,227,194,.65)','right','600','system-ui, sans-serif');
  // bottom bar
  button(26,664,150,40,'💡 Hint ('+G.hints+')',useHint,{size:16});
  button(188,664,128,40,G.zoom?'🔍 Zoom on':'🔍 Zoom',()=>{G.zoom=!G.zoom;sfx.click();},{size:16});
  button(328,664,128,40,G.paused?'▶ Resume':'⏸ Pause',()=>{G.paused=!G.paused;sfx.click();},{size:16});
  button(468,664,128,40,'↺ Restart',()=>startLevel(G.level),{size:16});
  button(608,664,128,40,'☰ Plates',()=>{G.screen='menu';G.running=false;sfx.click();},{size:16});
  button(748,664,128,40,G.muted?'🔇 Muted':'🔊 Sound',()=>{G.muted=!G.muted;if(!G.muted)sfx.click();},{size:16});
  if(G.msgT>0)txt(G.msg,1250,684,17,'#a8ffc4','right','700','system-ui, sans-serif');
  else txt('Click a change on either plate · Arrows + Enter works too',1250,684,14.5,'rgba(246,227,194,.6)','right','600','system-ui, sans-serif');
}
function drawPlay(t){backdrop();drawHUD();drawPanel(0,t);drawPanel(1,t);drawMagnifier(t);
  if(G.paused){ctx.fillStyle='rgba(16,10,22,.72)';ctx.fillRect(0,0,W,H);
    txt('Paused',640,300,54,'#f6e3c2','center','800');
    txt('The plates wait for you, cartographer.',640,350,19,'rgba(246,227,194,.85)','center');
    button(540,392,200,52,'▶ Resume',()=>{G.paused=false;},{primary:true,size:20});}}

function drawMenu(t){backdrop();
  txt('✦  ATLAS OF SMALL CHANGES  ✦',640,86,52,'#f6e3c2','center','800');
  txt('A cartographer’s spot-the-difference journey across four illustrated plates',640,132,20,'rgba(246,227,194,.88)','center','600');
  txt('Each altered copy hides a handful of changes. Ring them all — on either plate.',640,162,16.5,'rgba(246,227,194,.66)','center','600','system-ui, sans-serif');
  // four plate cards with live mini renders
  LEVELS.forEach((L,i)=>{const x=52+i*302,y=196,w=282,h=300;
    rr2(x-5,y-5,w+10,h+10,14);ctx.fillStyle='#8a5a2e';ctx.fill();
    rr2(x-2,y-2,w+4,h+4,12);ctx.fillStyle='#d9a84e';ctx.fill();
    ctx.save();rr2(x,y,w,196,9);ctx.clip();ctx.translate(x,y);ctx.scale(w/100,196/84);L.draw(ctx,0,t+i);ctx.restore();
    rr2(x,y+196,w,h-196,9);ctx.fillStyle='rgba(24,15,30,.88)';ctx.fill();
    txt(L.place,x+w/2,y+222,13.5,'rgba(232,197,138,.85)','center','700','system-ui, sans-serif');
    txt(L.name,x+w/2,y+250,19.5,'#fff6e0','center','800');
    txt(L.diffs.length+' differences',x+w/2,y+278,15.5,'#ffd94d','center','700','system-ui, sans-serif');
    const r=G.results[i];
    if(r)txt('★'.repeat(r.stars)+'☆'.repeat(3-r.stars)+'  ·  '+r.score+' pts',x+w/2,y+300-14,15,'#a8ffc4','center','700','system-ui, sans-serif');
    buttons.push({x,y,w,h,action:()=>{audio();sfx.click();startLevel(i);}});});
  button(490,540,300,58,'▶  Begin the journey',()=>{audio();startLevel(0);},{primary:true,size:21});
  txt('Mouse / touch: click a change   ·   Keyboard: arrows or WASD + Enter   ·   H hint · Z zoom · P pause · M mute',
    640,640,15.5,'rgba(246,227,194,.72)','center','600','system-ui, sans-serif');
  txt('Wrong guesses cost 40 pts and 5 seconds. Streaks earn bonus points. Three hints per plate.',
    640,670,15,'rgba(246,227,194,.55)','center','600','system-ui, sans-serif');
  if(G.totalScore>0)txt('Journey score so far: '+G.totalScore,640,512,17,'#ffd94d','center','700','system-ui, sans-serif');
}
function starRow(cx,y,n,size){for(let i=0;i<3;i++){const x=cx+(i-1)*(size*2.3);
  ctx.fillStyle=i<n?'#ffd94d':'rgba(246,227,194,.22)';ctx.font='800 '+size+'px system-ui, sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('★',x,y);}}
function drawComplete(t,all){backdrop();
  // faded twin plates behind card
  ctx.save();ctx.globalAlpha=.34;drawPanel(0,t);drawPanel(1,t);ctx.restore();
  rr2(340,96,600,528,20);ctx.fillStyle='rgba(26,17,34,.94)';ctx.fill();
  ctx.strokeStyle='#d9a84e';ctx.lineWidth=2.4;ctx.stroke();
  if(all){txt('✦ THE ATLAS IS COMPLETE ✦',640,158,36,'#f6e3c2','center','800');
    txt('Every plate reconciled. The map is true again.',640,200,18,'rgba(246,227,194,.85)','center');
    const stars=G.results.reduce((a,r)=>a+r.stars,0);
    starRow(640,248,Math.round(stars/4),44);
    txt(stars+' of 12 stars',640,292,16,'rgba(246,227,194,.8)','center','600','system-ui, sans-serif');
    let y=336;LEVELS.forEach((L,i)=>{const r=G.results[i];
      txt(L.name,420,y,17,'#fff6e0','left','700');
      txt('★'.repeat(r.stars)+'☆'.repeat(3-r.stars),760,y,17,'#ffd94d','center','700','system-ui, sans-serif');
      txt(r.score+' pts · '+fmtTime(r.time),862,y,16,'rgba(246,227,194,.9)','right','600','system-ui, sans-serif');y+=38;});
    txt('TOTAL  '+G.totalScore+' pts',640,y+14,30,'#ffd94d','center','800','system-ui, sans-serif');
    button(440,540,190,52,'☰ Plates',()=>{G.screen='menu';},{size:18});
    button(650,540,190,52,'↺ Play again',()=>{G.results=[];G.totalScore=0;startLevel(0);},{primary:true,size:18});
  }else{const r=G.results[G.level];
    txt('Plate reconciled!',640,162,42,'#f6e3c2','center','800');
    txt(level().place+' — '+level().name,640,206,18,'rgba(246,227,194,.85)','center');
    starRow(640,262,r.stars,52);
    const rows=[['Differences found',level().diffs.length+' / '+level().diffs.length],
      ['Find points',r.base],['Time bonus ('+fmtTime(r.time)+')','+'+r.timeBonus],
      ['Unused hints','+'+r.hintBonus],['Mistakes',r.mistakes],['Best streak','×'+r.bestStreak]];
    let y=318;for(const [k,val] of rows){txt(k,440,y,18,'rgba(246,227,194,.88)','left','600','system-ui, sans-serif');
      txt(String(val),840,y,18,'#fff6e0','right','700','system-ui, sans-serif');y+=33;}
    txt('SCORE  '+r.score,640,y+8,32,'#ffd94d','center','800','system-ui, sans-serif');
    button(396,552,170,52,'↺ Replay',()=>startLevel(G.level),{size:18});
    button(582,552,170,52,'☰ Plates',()=>{G.screen='menu';},{size:18});
    if(G.level<LEVELS.length-1)button(768,552,196,52,'Next plate ▶',()=>startLevel(G.level+1),{primary:true,size:18});
    else button(768,552,196,52,'Finish ▶',()=>{G.screen=G.results.filter(Boolean).length===LEVELS.length?'allcomplete':'menu';},{primary:true,size:18});
  }
}

/* ---------- input ---------- */
function toGame(e){const r=cv.getBoundingClientRect();
  return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
cv.addEventListener('pointermove',e=>{G.mouse=toGame(e);});
cv.addEventListener('pointerdown',e=>{audio();const p=toGame(e);G.mouse=p;
  for(let i=buttons.length-1;i>=0;i--){const b=buttons[i];
    if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){b.action();return;}}
  if(G.screen==='play'&&!G.paused){for(let idx=0;idx<2;idx++){const x=PANEL_X[idx];
    if(p.x>=x&&p.x<=x+PANEL_W&&p.y>=PANEL_Y&&p.y<=PANEL_Y+PANEL_H){
      G.cross={panel:idx,x:(p.x-x)/SX,y:(p.y-PANEL_Y)/SY,on:G.cross.on};
      guess(idx,(p.x-x)/SX,(p.y-PANEL_Y)/SY);return;}}}});
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();
  if(k==='m'){G.muted=!G.muted;return;}
  if(G.screen==='menu'&&(k==='enter'||k===' ')){audio();startLevel(0);return;}
  if(G.screen!=='play')return;
  if(k==='p'||k==='escape'){G.paused=!G.paused;return;}
  if(k==='h'){useHint();return;}
  if(k==='z'){G.zoom=!G.zoom;return;}
  const step=e.shiftKey?1.2:3.4;let moved=false;
  if(k==='arrowleft'||k==='a'){G.cross.x-=step;moved=true;}
  if(k==='arrowright'||k==='d'){G.cross.x+=step;moved=true;}
  if(k==='arrowup'||k==='w'){G.cross.y-=step;moved=true;}
  if(k==='arrowdown'||k==='s'){G.cross.y+=step;moved=true;}
  if(k==='tab'){e.preventDefault();G.cross.panel=1-G.cross.panel;G.cross.on=true;return;}
  if(moved){G.cross.on=true;G.cross.x=Math.max(1,Math.min(99,G.cross.x));G.cross.y=Math.max(1,Math.min(83,G.cross.y));}
  if(k==='enter'||k===' '){audio();G.cross.on=true;guess(G.cross.panel,G.cross.x,G.cross.y);}
});

/* ---------- deterministic screenshot states ---------- */
function seedShot(name){
  if(name==='menu'){G.screen='menu';return;}
  if(name==='level1'){startLevel(0);[0,3,4].forEach(i=>G.found.add(i));
    G.score=350;G.streak=2;G.time=52;G.mistakes=0;G.hints=3;G.msg='Found: cat  +125';G.msgT=99;G.running=false;return;}
  if(name==='level2'||name==='cover'){startLevel(1);[0,1,4,7].forEach(i=>G.found.add(i));
    G.score=475;G.streak=3;G.time=74;G.mistakes=1;G.hints=2;G.msg='Found: buoy  +150';G.msgT=99;G.running=false;return;}
  if(name==='level3'){startLevel(2);[1,5,6,10].forEach(i=>G.found.add(i));
    G.score=525;G.streak=2;G.time=96;G.mistakes=2;G.hints=3;G.msg='Found: signpost  +125';G.msgT=99;G.running=false;return;}
  if(name==='level4'){startLevel(3);[0,2,3,6,11].forEach(i=>G.found.add(i));
    G.score=650;G.streak=4;G.time=121;G.mistakes=1;G.hints=1;G.msg='Found: turban  +175';G.msgT=99;G.running=false;return;}
  if(name==='complete'){startLevel(1);LEVELS[1].diffs.forEach((d,i)=>G.found.add(i));
    G.score=1150;G.time=132;G.mistakes=1;G.hints=2;G.bestStreak=5;finishLevel();return;}
  if(name==='allcomplete'){LEVELS.forEach((L,i)=>{G.results[i]={score:1200+i*180,base:900,timeBonus:200,hintBonus:75,time:110+i*22,mistakes:i%2,stars:i===2?2:3,bestStreak:5};});
    G.totalScore=G.results.reduce((a,r)=>a+r.score,0);G.level=3;G.screen='allcomplete';
    LEVELS[3].diffs.forEach((d,i)=>G.found.add(i));return;}
}
if(SHOT)seedShot(SHOT);

/* ---------- main loop ---------- */
let last=performance.now();
function frame(now){const dt=Math.min(.05,(now-last)/1000);last=now;
  const t=SHOT?12.34:now/1000;
  if(!SHOT){if(G.screen==='play'&&G.running&&!G.paused)G.time+=dt;
    if(G.msgT>0&&G.msgT<90)G.msgT-=dt;
    if(G.shake>0)G.shake-=dt;
    if(G.flash){G.flash.t+=dt;if(G.flash.t>.85)G.flash=null;}
    if(G.hintPulse){G.hintPulse.t+=dt;if(G.hintPulse.t>2.6)G.hintPulse=null;}}
  buttons=[];
  if(G.screen==='menu')drawMenu(t);
  else if(G.screen==='play')drawPlay(t);
  else drawComplete(t,G.screen==='allcomplete');
  if(!SHOT)requestAnimationFrame(frame);}
requestAnimationFrame(frame);
window.__atlas={G,LEVELS,guess,startLevel,remain};
