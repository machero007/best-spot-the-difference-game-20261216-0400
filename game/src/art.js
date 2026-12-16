'use strict';
/* Atlas of Small Changes — all artwork is procedural Canvas 2D, drawn fresh
   for this game. Scene space: x 0..100, y 0..84. Each scene is drawn twice;
   variant 1 (right panel) applies that scene's listed differences. */

// Deterministic PRNG so both panels share identical scatter.
function rng(seed){let s=seed>>>0;return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};}
function rr(c,x,y,w,h,r){c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function circ(c,x,y,r,col){c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,7);c.fill();}
function ell(c,x,y,rx,ry,col,rot){c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot||0,0,7);c.fill();}
function poly(c,pts,col){c.fillStyle=col;c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);c.closePath();c.fill();}
function seg(c,x1,y1,x2,y2,col,w){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();}
function box(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h);}
function grad(c,y0,y1,stops){const g=c.createLinearGradient(0,y0,0,y1);for(const s of stops)g.addColorStop(s[0],s[1]);return g;}
function leaf(c,x,y,len,ang,col){c.save();c.translate(x,y);c.rotate(ang);ell(c,len/2,0,len/2,len/5.2,col);seg(c,0,0,len,0,'rgba(0,0,0,.18)',.28);c.restore();}
function flower(c,x,y,r,petal,core){for(let i=0;i<6;i++){const a=i*Math.PI/3;ell(c,x+Math.cos(a)*r*.72,y+Math.sin(a)*r*.72,r*.62,r*.4,petal,a);}circ(c,x,y,r*.45,core);}
function pot(c,x,y,w,h,col){poly(c,[[x-w/2,y],[x+w/2,y],[x+w*.36,y+h],[x-w*.36,y+h]],col);box(c,x-w/2-.5,y-1.4,w+1,1.8,col);}
function plantInPot(c,x,y,s,potCol,leafCols,seed){const R=rng(seed);pot(c,x,y,7*s,6*s,potCol);
  for(let i=0;i<9;i++){const a=-Math.PI/2+(R()-.5)*1.9;leaf(c,x,y-1,(5+R()*5)*s,a,leafCols[i%leafCols.length]);}}
function cloud(c,x,y,s,col){ell(c,x,y,7*s,2.6*s,col);ell(c,x-4.5*s,y+.7*s,4.6*s,2*s,col);ell(c,x+4.6*s,y+.7*s,5*s,2.1*s,col);ell(c,x+.6*s,y-1.6*s,4.4*s,2.4*s,col);}
function bird(c,x,y,s,col,flap){c.strokeStyle=col;c.lineWidth=.55*s;c.lineCap='round';c.beginPath();
  c.moveTo(x-2.4*s,y+flap*s);c.quadraticCurveTo(x-1.1*s,y-1.1*s,x,y);c.quadraticCurveTo(x+1.1*s,y-1.1*s,x+2.4*s,y+flap*s);c.stroke();}
function lantern(c,x,y,s,body,glow){if(glow){const g=c.createRadialGradient(x,y,0,x,y,7*s);g.addColorStop(0,'rgba(255,214,120,.55)');g.addColorStop(1,'rgba(255,214,120,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,7*s,0,7);c.fill();}
  box(c,x-1.5*s,y-2.6*s,3*s,.7*s,'#3a2c20');rr(c,x-1.7*s,y-1.9*s,3.4*s,4.4*s,.8*s);c.fillStyle=body;c.fill();
  c.strokeStyle='rgba(40,26,16,.8)';c.lineWidth=.35*s;c.stroke();box(c,x-1.5*s,y+2.5*s,3*s,.7*s,'#3a2c20');circ(c,x,y+.3*s,1.05*s,'#ffe9a8');}
function cat(c,x,y,s,fur,stripe){ell(c,x,y,4.6*s,2.2*s,fur);circ(c,x+4.4*s,y-1.5*s,2*s,fur);
  poly(c,[[x+3*s,y-3.2*s],[x+3.7*s,y-5*s],[x+4.4*s,y-3.4*s]],fur);poly(c,[[x+4.8*s,y-3.4*s],[x+5.7*s,y-5*s],[x+6.1*s,y-3.1*s]],fur);
  c.strokeStyle=fur;c.lineWidth=1.1*s;c.lineCap='round';c.beginPath();c.moveTo(x-4.4*s,y);c.quadraticCurveTo(x-7.5*s,y-1*s,x-7*s,y-4.4*s);c.stroke();
  for(let i=0;i<3;i++)seg(c,x-1.6*s+i*1.7*s,y-2*s,x-1.9*s+i*1.7*s,y-.4*s,stripe,.5*s);
  circ(c,x+5.1*s,y-1.7*s,.32*s,'#20242a');seg(c,x+6.2*s,y-1*s,x+7.6*s,y-1.3*s,'rgba(255,255,255,.75)',.22*s);seg(c,x+6.2*s,y-.6*s,x+7.6*s,y-.3*s,'rgba(255,255,255,.75)',.22*s);}
function pine(c,x,y,s,trunk,cols,snow){box(c,x-.55*s,y-3*s,1.1*s,3.4*s,trunk);
  for(let i=0;i<4;i++){const w=(6.4-i*1.25)*s,ty=y-(2.6+i*3.1)*s;poly(c,[[x-w/2,ty],[x+w/2,ty],[x,ty-4.6*s]],cols[i%cols.length]);
    if(snow)poly(c,[[x-w*.26,ty-2.2*s],[x+w*.26,ty-2.2*s],[x,ty-4.6*s]],'rgba(240,248,255,.9)');}}
function person(c,x,y,s,coat,skin,hat){seg(c,x,y-4.6*s,x-1.4*s,y,'#33302e',1.15*s);seg(c,x,y-4.6*s,x+1.5*s,y,'#33302e',1.15*s);
  poly(c,[[x-1.9*s,y-4.2*s],[x+1.9*s,y-4.2*s],[x+1.35*s,y-9.6*s],[x-1.35*s,y-9.6*s]],coat);
  seg(c,x-1.5*s,y-9*s,x-3.4*s,y-5.6*s,coat,1.05*s);seg(c,x+1.5*s,y-9*s,x+3.4*s,y-6.4*s,coat,1.05*s);
  circ(c,x,y-11.3*s,1.75*s,skin);if(hat){ell(c,x,y-12.6*s,2.7*s,.75*s,hat);rr(c,x-1.7*s,y-14.6*s,3.4*s,2.2*s,.7*s);c.fillStyle=hat;c.fill();}}

/* ---------------- Scene 1: Botanical greenhouse at dawn (7) ---------------- */
function sceneGreenhouse(c,v,t){
  const D=id=>v===1; // right panel carries the changes
  box(c,0,0,100,84,grad(c,0,84,[[0,'#ffe3b3'],[.45,'#ffd9a0'],[.72,'#cfe6bd'],[1,'#9dbb7e']]));
  // dawn sun through glass
  const sg=c.createRadialGradient(76,15,1,76,15,26);sg.addColorStop(0,'rgba(255,244,190,.95)');sg.addColorStop(1,'rgba(255,244,190,0)');
  c.fillStyle=sg;c.fillRect(44,0,56,46);circ(c,76,15,5.4,'#fff3c4');
  cloud(c,16+((t*1.2)%8),11,.85,'rgba(255,250,235,.75)');cloud(c,52+((t*.8)%6),7,.6,'rgba(255,250,235,.6)');
  // distant hills + trees outside
  poly(c,[[0,52],[22,40],[42,50],[62,39],[84,49],[100,42],[100,84],[0,84]],'rgba(120,160,105,.55)');
  const R=rng(41);for(let i=0;i<26;i++){const x=R()*100,y=43+R()*9;circ(c,x,y,2+R()*2.6,'rgba(92,140,86,.5)');}
  // glasshouse frame: arched panes
  c.strokeStyle='rgba(74,96,84,.85)';c.lineWidth=.8;
  for(let i=0;i<=5;i++){const x=4+i*18.4;c.beginPath();c.moveTo(x,80);c.lineTo(x,26);c.quadraticCurveTo(x,4,50,3);c.stroke();}
  for(const y of[24,40,56,72]){c.beginPath();c.moveTo(2,y);c.lineTo(98,y);c.stroke();}
  c.beginPath();c.moveTo(2,80);c.lineTo(98,80);c.stroke();
  box(c,0,78,100,6,'#7d9b62'); // floor band
  const R2=rng(97);for(let i=0;i<70;i++){const x=R2()*100,y=79+R2()*4.6;seg(c,x,y,x+(R2()-.5)*1.4,y-1.6-R2()*1.6,'rgba(70,110,60,.8)',.32);}
  // stone path
  poly(c,[[42,84],[58,84],[53.5,66],[46.5,66]],'#d9c49a');
  for(let i=0;i<4;i++)ell(c,50,69.5+i*4,3.4+i*.5,1.15,'#c9b183');
  // back shelf with small pots
  box(c,6,47,34,1.4,'#8a6242');box(c,8,48.4,1.4,8,'#75513a');box(c,36,48.4,1.4,8,'#75513a');
  const cols=['#3f7d4e','#57a05e','#2f6b46','#79b96a'];
  plantInPot(c,11,46,.62,'#c96f4a',cols,11);plantInPot(c,19,46,.55,'#b85c3e',cols,12);
  plantInPot(c,27,46,.66,'#d18a55',cols,13);plantInPot(c,35,46,.52,'#a85a44',cols,14);
  flower(c,19,39.5,1.7,'#f28bb4','#ffe08a');flower(c,27,38.6,1.5,'#f6c453','#b85c3e');
  // hanging planters + lamps on chains
  for(const hx of[18,50,82]){seg(c,hx,4,hx,11,'rgba(74,96,84,.9)',.4);}
  plantInPot(c,50,15.5,.8,'#7a9e7e',cols,21);plantInPot(c,82,15.5,.72,'#c96f4a',cols,22);
  // DIFF 1: hanging lamp amber -> teal
  lantern(c,18,15.5,1.15,D()? '#2fa8a0':'#f2a541',true);
  // tall monstera left, fern right
  const R3=rng(7);for(let i=0;i<11;i++){const a=-Math.PI/2+(R3()-.5)*2.1;leaf(c,9,66,(13+R3()*9),a,cols[i%4]);}
  pot(c,9,67,11,9,'#b85c3e');
  for(let i=0;i<12;i++){const a=-Math.PI/2+(R3()-.5)*2.3;leaf(c,92,68,(10+R3()*8),a,cols[(i+2)%4]);}
  pot(c,92,69,10,8,'#8a6242');
  // bench with cat (DIFF 5: orange -> grey)
  box(c,38,68.5,25,1.7,'#9c6b45');box(c,40,70.2,1.6,7,'#7d5636');box(c,59,70.2,1.6,7,'#7d5636');
  for(let i=0;i<4;i++)box(c,39+i*6,64.6,1.1,4,'#9c6b45');box(c,38,63.8,25,1.3,'#a9744c');
  cat(c,48,66.4,.92,D()?'#8d939e':'#e8893b',D()?'#6d737d':'#c96a26');
  plantInPot(c,59.5,67.8,.55,'#c96f4a',cols,31);
  // sunflower cluster right (DIFF 2: big head vanishes)
  for(const [sx,sy] of[[76,60],[84,63],[70,64]]){seg(c,sx,sy+12,sx,sy,'#3f7d4e',.8);leaf(c,sx,sy+7,5,-.6,'#57a05e');leaf(c,sx,sy+9,5,Math.PI+.6,'#2f6b46');}
  flower(c,76,58.5,3.1,'#f6c453','#7a4a21');flower(c,70,62.5,2.4,'#f6c453','#7a4a21');
  if(!D())flower(c,84,61,3.4,'#f2a541','#6d3f1c');else{leaf(c,84,63,6,-1.1,'#57a05e');leaf(c,84,63,6,-2,'#3f7d4e');}
  // watering can (DIFF 3: green -> purple)
  const can=D()?'#8b5cc7':'#3e8e5a';
  rr(c,26,71,9,7,1.6);c.fillStyle=can;c.fill();poly(c,[[26,73],[19.5,68.5],[21,67.4],[26.5,71.4]],can);
  circ(c,20.2,67.9,1.5,can);c.strokeStyle=can;c.lineWidth=1.1;c.beginPath();c.arc(37.5,74.5,3.4,-1.2,1.5);c.stroke();
  box(c,28.5,69.6,4,1.6,can);
  // striped pot front-left (DIFF 6: cream stripe gone)
  plantInPot(c,20.5,74.5,.9,'#c96f4a',cols,51);
  if(!D())box(c,17.6,76.5,5.8,1.5,'#f6e3c2');
  // gardener with hat, right of path
  person(c,66,79,1.05,'#4a7d8c','#e8b58c','#f2d38a');
  seg(c,69.6,72.4,73,79,'#8a6242',.7);poly(c,[[71.6,79],[74.6,79],[73.4,76.8]],'#9aa3ad');
  // bird on branch (DIFF 7: present left, gone right)
  seg(c,64,36,80,31,'#6d4a2f',1.1);leaf(c,70,33.4,5,-.9,'#57a05e');leaf(c,76,32,5,-2.2,'#3f7d4e');leaf(c,66,35,4.4,-.4,'#79b96a');
  if(!D()){ell(c,72,31.6,2.6,1.9,'#4a90c2',-.3);circ(c,74.2,30.2,1.45,'#5aa3d6');poly(c,[[75.5,30.2],[77.4,30.7],[75.5,31.2]],'#f2a541');
    poly(c,[[69.6,32.4],[66.8,34.6],[70,34]],'#35709e');circ(c,74.6,29.9,.34,'#20242a');ell(c,71.8,31.8,1.7,1,'#35709e',-.4);}
  // butterfly (DIFF 4: only on right)
  if(D()){const bx=60,by=22+Math.sin(t*2)*.7;ell(c,bx-1.9,by,2.1,1.4,'#f28bb4',-.6);ell(c,bx+1.9,by,2.1,1.4,'#f28bb4',.6);
    ell(c,bx-1.5,by+1.6,1.6,1.1,'#b85cc7',.5);ell(c,bx+1.5,by+1.6,1.6,1.1,'#b85cc7',-.5);ell(c,bx,by+.6,.55,2,'#3a2c3a');}
  // bunting, tools, crates, mushrooms, scattered flowers
  c.strokeStyle='rgba(90,70,50,.7)';c.lineWidth=.35;c.beginPath();c.moveTo(4,30);c.quadraticCurveTo(50,38,96,29);c.stroke();
  const flagCols=['#f28bb4','#f6c453','#57a05e','#4a90c2','#e8893b'];
  for(let i=0;i<9;i++){const fx=9+i*10.2,fy=31.4+Math.sin(i/8*Math.PI)*3.4;poly(c,[[fx,fy],[fx+4.6,fy+.3],[fx+2.3,fy+4.2]],flagCols[i%5]);}
  box(c,86,74,9,6,'#a9744c');box(c,86,76.8,9,.8,'#8a5a36');seg(c,86,74,95,80,'#8a5a36',.7);seg(c,95,74,86,80,'#8a5a36',.7);
  flower(c,89,72.6,1.8,'#e85d75','#ffe08a');flower(c,92.5,73.2,1.5,'#f28bb4','#ffe08a');
  for(const [mx,my] of[[36,79.5],[38.4,80.4],[34,80.6]]){box(c,mx-.5,my,1,2,'#f6ead2');c.fillStyle='#d9534f';c.beginPath();c.arc(mx,my,1.7,Math.PI,0);c.fill();circ(c,mx-.6,my-.8,.35,'#fff');circ(c,mx+.7,my-.5,.3,'#fff');}
  const R4=rng(123);for(let i=0;i<16;i++){const x=3+R4()*94,y=76+R4()*6;if(x>40&&x<60)continue;flower(c,x,y,.95,flagCols[i%5],'#fff3c4');}
  // sign
  box(c,44.6,54,1,7,'#75513a');rr(c,38.5,49.5,13,5.4,1);c.fillStyle='#f6ead2';c.fill();c.strokeStyle='#8a6242';c.lineWidth=.5;c.stroke();
  c.fillStyle='#5d4630';c.font='700 3.1px Georgia,serif';c.textAlign='center';c.fillText('FERNS',45,53.6);
  bird(c,30,14,.8,'rgba(90,80,70,.8)',Math.sin(t*3)*.4);bird(c,38,10,.6,'rgba(90,80,70,.7)',Math.cos(t*3)*.4);
}

/* ---------------- Scene 2: Lighthouse harbor at dusk (9) ---------------- */
function sceneHarbor(c,v,t){
  const D=()=>v===1;
  box(c,0,0,100,84,grad(c,0,84,[[0,'#2e3a67'],[.38,'#7a4a7e'],[.58,'#e2703a'],[.66,'#f2a65a'],[.68,'#31556e'],[1,'#1d3a52']]));
  // stars up top
  const R=rng(55);for(let i=0;i<70;i++){const x=R()*100,y=R()*30,a=.35+.65*Math.abs(Math.sin(t*1.5+i));c.fillStyle='rgba(255,246,220,'+(a*.85)+')';circ(c,x,y,R()*.32+.14,c.fillStyle);}
  // DIFF 4: crescent moon -> full moon
  circ(c,13,13,4.6,'#f7ead0');if(!D())circ(c,15.2,11.6,4,'#333d6b');
  cloud(c,34+((t*.9)%7),12,.9,'rgba(70,60,105,.85)');cloud(c,66+((t*.6)%5),8,.65,'rgba(70,60,105,.75)');cloud(c,86,20,.75,'rgba(120,80,110,.7)');
  // sun low on horizon + glitter path
  circ(c,40,56,4.1,'#ffd98a');const Rg=rng(9);
  for(let i=0;i<46;i++){const y=58+Rg()*24,x=44+(Rg()-.5)*(6+y*.28);seg(c,x-1.6,y,x+1.6,y,'rgba(255,205,130,'+(.25+Rg()*.5)+')',.5);}
  // headland + lighthouse (DIFF 1: red band -> blue)
  poly(c,[[64,84],[70,58],[84,54],[100,60],[100,84]],'#3d3a4a');poly(c,[[64,84],[70,58],[76,56],[72,84]],'#4a4658');
  const Rr=rng(31);for(let i=0;i<20;i++){circ(c,68+Rr()*30,62+Rr()*20,.8+Rr()*1.6,'rgba(20,18,30,.35)');}
  const lx=82;poly(c,[[lx-4.6,56],[lx+4.6,56],[lx+3.4,26],[lx-3.4,26]],'#f2ead8');
  poly(c,[[lx-4.15,47],[lx+4.15,47],[lx+3.85,39],[lx-3.85,39]],D()?'#3a6ea8':'#d9534f');
  poly(c,[[lx-3.6,33],[lx+3.6,33],[lx+3.4,26],[lx-3.4,26]],'#d9534f');
  box(c,lx-4.4,23.4,8.8,1.6,'#2c2c38');rr(c,lx-2.9,17.6,5.8,5.8,.6);c.fillStyle='#ffe9a8';c.fill();c.strokeStyle='#2c2c38';c.lineWidth=.7;c.stroke();
  seg(c,lx,17.6,lx,23.4,'#2c2c38',.6);poly(c,[[lx-3.8,17.6],[lx+3.8,17.6],[lx,13.6]],'#2c2c38');circ(c,lx,13.2,.8,'#d9534f');
  // light beam sweeping
  const ba=Math.sin(t*.45)*.16;c.save();c.translate(lx,20.4);c.rotate(-.1+ba);
  const bg=c.createLinearGradient(0,0,-52,0);bg.addColorStop(0,'rgba(255,233,168,.5)');bg.addColorStop(1,'rgba(255,233,168,0)');
  c.fillStyle=bg;poly(c,[[0,-1.6],[-52,-7],[-52,7],[0,1.6]],bg);c.restore();
  box(c,lx-1.3,49.5,2.6,3.6,'#2c2c38');circ(c,lx,36,1.15,'#2c2c38');
  // keeper cottage (DIFF 8: lit window -> dark)
  box(c,88,48,10,7.5,'#e8dcc4');poly(c,[[87,48],[99,48],[93,43.4]],'#8c4a3a');box(c,95.6,44.6,1.8,3.4,'#7a6a58');
  box(c,89.6,50.4,2.6,2.8,D()?'#3a3f52':'#ffd98a');box(c,93.8,50.8,2.2,4.7,'#6d4a2f');seg(c,90.9,50.4,90.9,53.2,'#6d4a2f',.4);
  // far shore houses left
  poly(c,[[0,58],[0,50],[14,47],[30,52],[34,58]],'#43364e');
  const houses=[[3,47,'#e8dcc4'],[10,45.6,'#d9c8ae'],[17,46.8,'#e8dcc4'],[24,48.4,'#cdbb9e']];
  for(const [hx,hy,hc] of houses){box(c,hx,hy,5.4,4.6,hc);poly(c,[[hx-.6,hy],[hx+6,hy],[hx+2.7,hy-2.8]],'#6d3f4a');
    box(c,hx+1,hy+1.2,1.4,1.6,'#ffd98a');box(c,hx+3.2,hy+1.2,1.4,1.6,'#ffd98a');}
  pine(c,33,54,.75,'#2c2430',['#2f4a3e','#274034','#355544'],false);pine(c,1.5,55,.65,'#2c2430',['#2f4a3e','#274034','#355544'],false);
  // sea waves
  const Rw=rng(77);for(let i=0;i<60;i++){const x=Rw()*100,y=59+Rw()*24;seg(c,x,y,x+2.4+Rw()*2.6,y,'rgba(180,220,235,'+(.14+Rw()*.3)+')',.45);}
  // sailboat (DIFF 2: sail white -> yellow; DIFF 3: pennant gone)
  const bob=Math.sin(t*1.4)*.5,bx=27,by=66+bob;
  seg(c,bx,by-16,bx,by+1,'#5d4630',.8);
  poly(c,[[bx+.8,by-15.4],[bx+.8,by-2],[bx+9.5,by-2]],D()?'#f6c453':'#f7f2e2');
  poly(c,[[bx-.8,by-13.4],[bx-.8,by-2],[bx-7.6,by-2]],'#e8dcc4');
  if(!D())poly(c,[[bx,by-16],[bx+4.6,by-15],[bx,by-13.9]],'#d9534f');
  poly(c,[[bx-8.6,by],[bx+10.6,by],[bx+7.4,by+3.8],[bx-5.4,by+3.8]],'#8c4a3a');box(c,bx-8.6,by-.9,19.2,1,'#6d3a2c');
  person(c,bx+3.4,by-.6,.62,'#31556e','#e8b58c','#d9534f');
  ell(c,bx+1,by+5.6,10,1.1,'rgba(255,255,255,.18)');
  // fishing boat right-mid
  const fx=56,fy=72+Math.cos(t*1.2)*.45;
  poly(c,[[fx-9,fy],[fx+9,fy],[fx+6.4,fy+3.6],[fx-6.4,fy+3.6]],'#3e7d8c');box(c,fx-9,fy-1,18,1.1,'#2f6270');
  box(c,fx-3.4,fy-5.4,6.8,4.6,'#e8dcc4');box(c,fx-2.2,fy-4.4,2,2,'#ffd98a');box(c,fx+1,fy-4.4,2,2,'#31556e');
  seg(c,fx+5.4,fy-1,fx+5.4,fy-9,'#5d4630',.7);lantern(c,fx+5.4,fy-10.4,.8,'#f2a541',true);
  person(c,fx-6,fy-1,.6,'#e2703a','#c98a5e','#f2d38a');
  ell(c,fx,fy+5.2,9.4,1,'rgba(255,255,255,.16)');
  // buoy (DIFF 5: red -> green)
  const ux=62.5,uy=63.5+Math.sin(t*1.7+2)*.5;poly(c,[[ux-2.4,uy+2],[ux+2.4,uy+2],[ux+1.2,uy-2.6],[ux-1.2,uy-2.6]],D()?'#3e9e5f':'#d9534f');
  box(c,ux-1.9,uy-.6,3.8,1.1,'#f7f2e2');circ(c,ux,uy-3.6,.85,'#ffd98a');ell(c,ux,uy+3.2,3.6,.8,'rgba(255,255,255,.2)');
  // dock foreground with crates/barrels (DIFF 6: star on crate gone)
  poly(c,[[0,84],[0,77],[46,74.5],[52,84]],'#6d5138');
  for(let i=0;i<7;i++)seg(c,2+i*7,77.6-i*.32,5+i*7,84,'rgba(0,0,0,.25)',.6);
  for(const px of[6,20,34,46])box(c,px,74.8,1.7,6,'#543e2a');
  box(c,4,68.6,8.4,6.4,'#a9744c');seg(c,4,68.6,12.4,75,'#8a5a36',.7);seg(c,12.4,68.6,4,75,'#8a5a36',.7);
  box(c,13.2,70.6,7,4.8,'#b9855a');seg(c,13.2,70.6,20.2,75.4,'#96683e',.6);seg(c,20.2,70.6,13.2,75.4,'#96683e',.6);
  if(!D()){c.fillStyle='#f6e3c2';c.font='700 4.6px Georgia,serif';c.textAlign='center';c.fillText('★',8.2,73.6);}
  for(const [brx,bry] of[[24,71.6],[28.6,72.2]]){rr(c,brx,bry,4.2,5,1.2);c.fillStyle='#8a5a36';c.fill();box(c,brx,bry+1.2,4.2,.7,'#5d3f24');box(c,brx,bry+3.4,4.2,.7,'#5d3f24');ell(c,brx+2.1,bry+.2,2.1,.7,'#a9744c');}
  // coiled rope + anchor (DIFF 9: anchor silver -> gold... drawn hanging on post)
  c.strokeStyle='#c9a86a';c.lineWidth=.8;for(let i=0;i<3;i++){c.beginPath();c.ellipse(38,75.6,3.4-i*.8,1.15-i*.24,0,0,7);c.stroke();}
  const anch=D()?'#f2c14e':'#b9c2cc';seg(c,44,66,44,74,anch,1);circ(c,44,64.8,1.2,'rgba(0,0,0,0)');c.strokeStyle=anch;c.lineWidth=.8;c.beginPath();c.arc(44,64.8,1.2,0,7);c.stroke();
  seg(c,41.6,67.6,46.4,67.6,anch,.9);c.beginPath();c.arc(44,71.4,3.1,.25*Math.PI,.75*Math.PI);c.stroke();
  poly(c,[[40.9,72.6],[42.6,71.2],[42.4,74]],anch);poly(c,[[47.1,72.6],[45.4,71.2],[45.6,74]],anch);
  box(c,43.2,62.6,1.6,3,'#543e2a');
  // dock lamp + fisher silhouette
  seg(c,34,74.6,34,63,'#2c2c38',.9);lantern(c,34,61.4,1,'#f2a541',true);
  person(c,40,76.4,.95,'#274b63','#e8b58c','#31556e');seg(c,43.2,70,52,62,'#3a2c20',.55);seg(c,52,62,52,69.5,'rgba(240,240,240,.75)',.3);circ(c,52,70,.5,'#d9534f');
  cat(c,17,68.2,.7,'#3a3f4a','#262a33');
  // seagulls (DIFF 7: extra gull on right)
  bird(c,52,16,1,'rgba(240,238,230,.95)',Math.sin(t*2.4)*.5);bird(c,59,20,.8,'rgba(240,238,230,.85)',Math.cos(t*2.4)*.5);
  bird(c,24,24,.85,'rgba(240,238,230,.8)',Math.sin(t*2.1+1)*.5);
  if(D())bird(c,70,26,1.05,'rgba(255,246,220,.98)',Math.sin(t*2.6)*.5);
}

/* ---------------- Scene 3: Alpine observatory under stars (11) ---------------- */
function sceneAlpine(c,v,t){
  const D=()=>v===1;
  box(c,0,0,100,84,grad(c,0,84,[[0,'#0d1836'],[.5,'#1d2f57'],[.72,'#35507a'],[.78,'#dfeaf5'],[1,'#b9cfe4']]));
  const R=rng(202);for(let i=0;i<150;i++){const x=R()*100,y=R()*52,a=.3+.7*Math.abs(Math.sin(t*1.8+i*1.7));
    c.fillStyle='rgba(255,250,230,'+a+')';const r=R()*.34+.12;circ(c,x,y,r,c.fillStyle);
    if(r>.38){seg(c,x-r*2.4,y,x+r*2.4,y,'rgba(255,250,230,'+(a*.5)+')',.22);seg(c,x,y-r*2.4,x,y+r*2.4,'rgba(255,250,230,'+(a*.5)+')',.22);}}
  // milky way band
  c.save();c.translate(50,22);c.rotate(-.42);const mg=c.createLinearGradient(0,-9,0,9);
  mg.addColorStop(0,'rgba(200,215,255,0)');mg.addColorStop(.5,'rgba(200,215,255,.20)');mg.addColorStop(1,'rgba(200,215,255,0)');
  c.fillStyle=mg;c.fillRect(-62,-9,124,18);c.restore();
  // DIFF 3: comet only on right
  if(D()){const cx=30,cy=12;const cg=c.createLinearGradient(cx,cy,cx-17,cy-6);cg.addColorStop(0,'rgba(190,230,255,.95)');cg.addColorStop(1,'rgba(190,230,255,0)');
    c.fillStyle=cg;poly(c,[[cx,cy-1.1],[cx-17,cy-7.5],[cx-15,cy-2.6],[cx,cy+1.1]],cg);circ(c,cx,cy,1.5,'#eaf6ff');}
  // DIFF 1: moon crescent -> gibbous (shadow shrinks)
  circ(c,86,12,5,'#f4ecd8');circ(c,D()?88.6:88.2,10.4,D()?3.4:4.4,'#12203f');
  cloud(c,20+((t*.7)%6),30,.8,'rgba(40,56,96,.8)');cloud(c,64+((t*.5)%5),36,.65,'rgba(40,56,96,.7)');
  // mountain ranges
  poly(c,[[0,64],[14,44],[26,58],[38,40],[52,58],[64,45],[78,60],[90,47],[100,58],[100,84],[0,84]],'#5a7396');
  for(const [px,py] of[[14,44],[38,40],[64,45],[90,47]])poly(c,[[px-4.4,py+6.4],[px+4.4,py+6.4],[px,py]],'#eef4fb');
  poly(c,[[0,84],[0,68],[20,60],[42,70],[62,61],[84,70],[100,64],[100,84]],'#8299b5');
  poly(c,[[0,84],[0,74],[30,68],[58,75],[100,70],[100,84]],'#e6eff8');
  const Rs=rng(64);for(let i=0;i<50;i++){circ(c,Rs()*100,72+Rs()*11,.25+Rs()*.5,'rgba(255,255,255,.85)');}
  // pine forest edges (DIFF 9: one tall pine loses its snow cap)
  const pineCols=['#1e4034','#26503f','#18362c'];
  pine(c,4,76,1.05,'#3a2c20',pineCols,true);pine(c,10,78,.85,'#3a2c20',pineCols,true);pine(c,96,77,1,'#3a2c20',pineCols,true);
  pine(c,90.5,79,.8,'#3a2c20',pineCols,true);pine(c,15,80,.65,'#3a2c20',pineCols,true);pine(c,85,81,.6,'#3a2c20',pineCols,true);
  pine(c,20,74,1.15,'#3a2c20',pineCols,!D());
  // observatory: stone tower + dome (DIFF 2: slit open dark -> lit amber)
  box(c,52,52,20,24,'#8d99ad');for(let i=0;i<5;i++)box(c,52,56+i*4.6,20,.55,'rgba(60,70,90,.45)');
  for(let i=0;i<4;i++)for(let j=0;j<3;j++)box(c,55+j*6.4+(i%2)*2.4,53.4+i*4.6,.55,4,'rgba(60,70,90,.35)');
  box(c,59.6,66,4.8,10,'#4a3626');circ(c,63.4,71.4,.42,'#f2c14e');
  box(c,55,57.5,3,3.6,'#ffd98a');box(c,66.4,57.5,3,3.6,'#ffd98a');seg(c,56.5,57.5,56.5,61.1,'#5d4630',.4);seg(c,67.9,57.5,67.9,61.1,'#5d4630',.4);
  c.fillStyle='#c7d3e2';c.beginPath();c.arc(62,52,12.4,Math.PI,0);c.fill();
  c.strokeStyle='rgba(90,110,140,.6)';c.lineWidth=.6;
  for(const a of[.35,.7,1.05,1.4,1.75,2.1,2.45,2.8]){c.beginPath();c.moveTo(62,52);c.lineTo(62+Math.cos(a+Math.PI)*12.4,52+Math.sin(a+Math.PI)*12.4);c.stroke();}
  c.beginPath();c.arc(62,52,8.4,Math.PI,0);c.stroke();box(c,48.8,51.2,26.4,1.7,'#77879e');
  // dome slit + telescope poking out
  poly(c,[[59.4,52],[64.6,52],[63.6,40.6],[60.4,40.6]],D()?'#ffca6a':'#16233f');
  c.save();c.translate(62,46);c.rotate(-.62);rr(c,-1.7,-13,3.4,14,1.2);c.fillStyle='#e8b34b';c.fill();box(c,-2.1,-14.2,4.2,2,'#b9852f');box(c,-1.1,1,2.2,3,'#77879e');c.restore();
  // DIFF 11: flag on dome red -> teal
  seg(c,62,39.6,62,34.4,'#dfe8f2',.55);poly(c,[[62,34.4],[67.6,35.7],[62,37.2]],D()?'#2fa8a0':'#d9534f');
  // astronomer + tripod telescope foreground
  person(c,44,79,1.05,'#7a4a8c','#e8b58c','#35507a');
  seg(c,36,79,38.6,71.6,'#3a2c20',.8);seg(c,41.4,79,38.6,71.6,'#3a2c20',.8);seg(c,38.6,79,38.6,71.6,'#3a2c20',.7);
  c.save();c.translate(38.6,71);c.rotate(-.55);rr(c,-1.4,-8.6,2.8,9.6,1);c.fillStyle='#c7d3e2';c.fill();box(c,-1.8,-9.8,3.6,1.7,'#8d99ad');box(c,-.8,1,1.6,2.4,'#5d6a7e');c.restore();
  // cabin left (DIFF 4: window lit -> dark; DIFF 5: chimney smoke ring count handled by extra puff)
  box(c,24,63,15,11,'#7a5638');for(let i=0;i<4;i++)box(c,24,65.4+i*2.4,15,.5,'rgba(50,34,20,.5)');
  poly(c,[[22.4,63],[40.6,63],[31.5,56.6]],'#5d4630');poly(c,[[22.4,63],[40.6,63],[31.5,56.6]],'rgba(240,248,255,.28)');
  box(c,35.6,56.8,2.4,4.4,'#8d8578');
  const puff=(x,y,r,a)=>circ(c,x,y,r,'rgba(230,238,248,'+a+')');
  puff(37.4,54.6,1.7,.8);puff(38.6,52,2.2,.6);puff(40.2,49.2,2.8,.42);if(D())puff(42.4,46,3.5,.3);
  box(c,26.4,66.4,3.6,3.8,D()?'#26314a':'#ffd98a');seg(c,28.2,66.4,28.2,70.2,'#5d4630',.45);seg(c,26.4,68.3,30,68.3,'#5d4630',.45);
  box(c,32.8,67,3.8,7,'#4a3626');circ(c,35.8,70.6,.4,'#f2c14e');
  wreath(c,34.7,69,1.25);
  // snowman (DIFF 6: scarf red -> purple)
  circ(c,79,75.6,4.1,'#f4f8fc');circ(c,79,69.6,2.9,'#f7fbff');circ(c,79,65.2,2.05,'#ffffff');
  circ(c,78.3,64.8,.3,'#20242a');circ(c,79.8,64.8,.3,'#20242a');poly(c,[[79,65.3],[82.2,65.9],[79,66.1]],'#e2703a');
  circ(c,79,68.6,.42,'#20242a');circ(c,79,70.6,.42,'#20242a');
  const scarf=D()?'#8b5cc7':'#d9534f';rr(c,76.6,66.6,4.8,1.5,.7);c.fillStyle=scarf;c.fill();box(c,80.2,67.8,1.5,3.6,scarf);
  seg(c,75.4,70,71.8,66.8,'#5d4630',.65);seg(c,82.6,70,86,66.4,'#5d4630',.65);
  box(c,76.9,61.4,4.2,.9,'#2c2c38');box(c,77.7,58.8,2.6,2.8,'#2c2c38');box(c,77.7,60.9,2.6,.8,'#d9534f');
  // signpost (DIFF 7: arrow flips direction)
  box(c,12.4,66,1.2,12,'#5d4630');
  if(!D()){poly(c,[[9,66.4],[16.4,66.4],[18.4,68.2],[16.4,70],[9,70]],'#a9744c');}
  else{poly(c,[[17,66.4],[9.6,66.4],[7.6,68.2],[9.6,70],[17,70]],'#a9744c');}
  c.fillStyle='#3a2c20';c.font='700 2.5px Georgia,serif';c.textAlign='center';c.fillText('PEAK',13,69.1);
  lantern(c,13,63.4,.95,'#f2a541',true);
  // owl on branch (DIFF 8: gone on right)
  seg(c,86,58,98,54,'#4a3626',1.1);pine(c,97,66,.9,'#3a2c20',pineCols,true);
  if(!D()){ell(c,91.5,55.6,2.2,2.9,'#8a6a4a');circ(c,90.6,54.2,1.05,'#f2e3c2');circ(c,92.5,54.2,1.05,'#f2e3c2');
    circ(c,90.6,54.2,.45,'#20242a');circ(c,92.5,54.2,.45,'#20242a');poly(c,[[91.1,55.2],[92,55.2],[91.55,56]],'#e2703a');
    poly(c,[[89.6,52.6],[90.2,51.2],[90.9,52.4]],'#8a6a4a');poly(c,[[92.2,52.4],[92.9,51.2],[93.5,52.6]],'#8a6a4a');}
  // deer silhouette right (DIFF 10: antlers gone)
  const dx=88,dy=79;ell(c,dx,dy-4.6,4.4,2.3,'#4a3a30');seg(c,dx+3.6,dy-5.6,dx+5.4,dy-9,'#4a3a30',1.7);
  ell(c,dx+6,dy-9.6,1.9,1.15,'#4a3a30',.35);circ(c,dx+6.4,dy-9.9,.3,'#e8dcc4');
  for(const lx2 of[-3.2,-1.6,2.2,3.6])seg(c,dx+lx2,dy-3,dx+lx2+(lx2<0?-.4:.4),dy,'#4a3a30',.95);
  poly(c,[[dx-4.3,dy-5.6],[dx-5.9,dy-7.6],[dx-3.9,dy-4.4]],'#4a3a30');
  if(!D()){c.strokeStyle='#d9c8ae';c.lineWidth=.55;c.lineCap='round';
    for(const s of[-1,1]){c.beginPath();c.moveTo(dx+5.4+s*.7,dy-10.6);c.quadraticCurveTo(dx+5+s*1.6,dy-13.4,dx+4.2+s*2.4,dy-14.6);c.stroke();
      seg(c,dx+5.1+s*1.2,dy-12.4,dx+3.9+s*1.7,dy-13.8,'#d9c8ae',.45);seg(c,dx+4.7+s*1.9,dy-13.8,dx+4.9+s*2.9,dy-15,'#d9c8ae',.45);}}
  // sled, crates, footprints, fence
  seg(c,26,80.6,34,80.6,'#8c4a3a',.9);box(c,27,78.6,6,1.4,'#a9744c');seg(c,27.6,78.6,27.6,80.6,'#6d3a2c',.6);seg(c,32.4,78.6,32.4,80.6,'#6d3a2c',.6);
  box(c,28,76.4,4.4,2.4,'#d9534f');box(c,29.8,76.4,.8,2.4,'#f6e3c2');
  for(let i=0;i<6;i++)ell(c,47+i*2.2,81.6-(i%2)*1.3,1,.5,'rgba(150,175,205,.65)',.4);
  for(let i=0;i<5;i++){box(c,2+i*4.6,72.6,1,4.6,'#5d4630');}seg(c,1.6,74,21,73.2,'#6d5138',.8);
  bird(c,44,18,.8,'rgba(220,232,250,.85)',Math.sin(t*2.2)*.4);
}
function wreath(c,x,y,r){c.strokeStyle='#2f6b46';c.lineWidth=r*.62;c.beginPath();c.arc(x,y,r,0,7);c.stroke();
  for(let i=0;i<7;i++){const a=i/7*6.28;circ(c,x+Math.cos(a)*r,y+Math.sin(a)*r,r*.2,'#d9534f');}}

/* ---------------- Scene 4: Desert caravan oasis at noon (13) ---------------- */
function sceneDesert(c,v,t){
  const D=()=>v===1;
  box(c,0,0,100,84,grad(c,0,84,[[0,'#7ec8e8'],[.42,'#bfe6f2'],[.55,'#f7e3b0'],[.72,'#f0cd8a'],[1,'#e0aa5e']]));
  // DIFF 1: sun grows + turns orange
  const sunR=D()?7.2:5.4;const sg=c.createRadialGradient(15,12,1,15,12,24);sg.addColorStop(0,'rgba(255,240,190,.9)');sg.addColorStop(1,'rgba(255,240,190,0)');
  c.fillStyle=sg;c.fillRect(0,0,44,38);circ(c,15,12,sunR,D()?'#f28c28':'#ffd94d');circ(c,15,12,sunR*.78,D()?'#ffa53e':'#ffe98a');
  cloud(c,44+((t*.8)%7),10,.85,'rgba(255,255,255,.92)');cloud(c,78+((t*.55)%5),15,.65,'rgba(255,255,255,.85)');cloud(c,30,20,.55,'rgba(255,255,255,.7)');
  bird(c,58,13,.9,'rgba(70,80,90,.85)',Math.sin(t*2.6)*.5);bird(c,64,17,.7,'rgba(70,80,90,.75)',Math.cos(t*2.6)*.5);
  // dunes layers
  poly(c,[[0,58],[22,46],[46,55],[70,45],[100,54],[100,84],[0,84]],'#eec27e');
  poly(c,[[0,66],[26,55],[52,64],[78,54],[100,62],[100,84],[0,84]],'#e3ac62');
  c.strokeStyle='rgba(180,125,60,.5)';c.lineWidth=.55;
  for(const [yy,ph] of[[60,0],[66,2],[72,4],[78,1]]){c.beginPath();for(let x=0;x<=100;x+=4){const y=yy+Math.sin(x/9+ph)*1.1;x===0?c.moveTo(x,y):c.lineTo(x,y);}c.stroke();}
  const R=rng(88);for(let i=0;i<60;i++){circ(c,R()*100,58+R()*25,.22+R()*.4,'rgba(160,105,50,.5)');}
  // oasis pool with shimmer + lilies (DIFF 11: pink lily gone)
  ell(c,68,73,19,6.4,'#3fa8c9');ell(c,68,72.4,17.4,5.4,'#5cc2dd');
  const Rw=rng(17);for(let i=0;i<26;i++){const x=53+Rw()*30,y=69+Rw()*7.6;seg(c,x,y,x+2+Rw()*2.4,y,'rgba(255,255,255,'+(.25+Rw()*.45)+')',.45);}
  for(const [lx,ly] of[[58,71.6],[76,74.6],[64,75.8]]){ell(c,lx,ly,2.5,1,'#3e9e5f');poly(c,[[lx,ly],[lx+2.5,ly-.5],[lx+1.4,ly+.8]],'#5cc2dd');}
  if(!D())flower(c,71,70.8,1.5,'#f28bb4','#ffe08a');
  ell(c,68,79.8,19,1.3,'rgba(160,105,50,.35)');
  // palms (DIFF 2: date cluster gone on tall palm)
  palm(c,50,72,1.25,t);palm(c,86,71,1.05,t+2);palm(c,93,74,.8,t+4);palm(c,44,75,.7,t+1);
  if(!D()){for(let i=0;i<7;i++)circ(c,55.6+(i%3)*1.3,50.6+Math.floor(i/3)*1.5,.85,'#e2703a');}
  // tents (DIFF 3: big tent stripe teal->red)
  tent(c,20,66,17,13,'#f2e3c2',D()?'#d9534f':'#2fa8a0');
  tent(c,36,70,11,9,'#e8d3ac','#8b5cc7');
  // camel with saddle (DIFF 4: saddle blanket red->blue)
  camel(c,30,79,1.05,D()?'#3a6ea8':'#d9534f');
  camel(c,13,81,.72,'#2fa8a0');
  // merchant (DIFF 12: turban white->purple)
  person(c,58,80,1.05,'#e8e0cc','#a86a42',null);
  ell(c,58,66.6,2.5,1.7,D()?'#8b5cc7':'#f7f2e2');circ(c,58,65.2,1.1,D()?'#a87fd6':'#fffdf4');
  box(c,56.6,71.4,2.8,1,'#8c4a3a');
  // goat (DIFF 13: gone on right)
  if(!D()){const gx=76,gy=82;ell(c,gx,gy-2.6,3.2,1.8,'#f2ead8');seg(c,gx+2.8,gy-3.4,gx+4,gy-5.4,'#f2ead8',1.3);
    ell(c,gx+4.5,gy-5.7,1.4,.95,'#f2ead8',.3);c.strokeStyle='#c9b183';c.lineWidth=.5;
    c.beginPath();c.arc(gx+3.9,gy-6.6,1.1,3.4,5.6);c.stroke();circ(c,gx+4.9,gy-5.9,.26,'#20242a');
    for(const ox of[-2.2,-1,1.6,2.6])seg(c,gx+ox,gy-1.4,gx+ox,gy,'#e2d4b8',.8);
    poly(c,[[gx-3.1,gy-3.6],[gx-4.3,gy-5.4],[gx-2.4,gy-4.4]],'#f2ead8');circ(c,gx+.6,gy-3.4,.9,'#d9c8ae');}
  // jars + crates (DIFF 5: third jar appears on right)
  jar(c,46,79,1,'#c96f4a');jar(c,49.6,79.6,.8,'#b85c3e');if(D())jar(c,52.6,79.2,.9,'#d18a55');
  box(c,6,74,7,5,'#a9744c');seg(c,6,74,13,79,'#8a5a36',.7);seg(c,13,74,6,79,'#8a5a36',.7);
  box(c,7.2,69.8,5.4,4.2,'#b9855a');seg(c,7.2,69.8,12.6,74,'#96683e',.6);
  // rug with pattern (DIFF 7: center diamond -> circle)
  poly(c,[[56,82.6],[72,82.6],[69,78.2],[59,78.2]],'#b03a4a');poly(c,[[57.6,82],[70.4,82],[68.2,78.9],[59.8,78.9]],'#d9534f');
  if(!D())poly(c,[[64,79.5],[66.6,80.5],[64,81.5],[61.4,80.5]],'#f6e3c2');else circ(c,64,80.5,1.15,'#f6e3c2');
  for(let i=0;i<5;i++)circ(c,59.6+i*2.2,81.7,.42,'#f2c14e');
  // cactus with flower (DIFF 6: flower pink->yellow... vanishes? color change)
  cactus(c,95,80,1.1);flower(c,95,68.6,1.6,D()?'#f6c453':'#f28bb4','#fff3c4');
  cactus(c,3.4,82,.75);
  // lantern post (DIFF 8: lantern body amber->green)
  seg(c,40,78,40,64,'#5d4630',.9);seg(c,40,64,44.6,64,'#5d4630',.8);lantern(c,44.6,66.6,.95,D()?'#3e9e5f':'#f2a541',false);
  // flag on dune (DIFF 9: flag gone)
  seg(c,78,54,78,46,'#5d4630',.7);if(!D())poly(c,[[78,46],[84,47.6],[78,49.4]],'#d9534f');
  // well / stone ring + bucket
  ell(c,24,82.4,4.6,1.7,'#9aa3ad');ell(c,24,81.9,3.7,1.25,'#3a5a6e');
  for(let i=0;i<6;i++)circ(c,20.4+i*1.45,82.9,.75,'#7d8794');
  box(c,27.6,80.6,2.6,2.6,'#8a5a36');seg(c,27.6,80.6,30.2,80.6,'#5d3f24',.5);
  // distant caravan silhouettes on dune
  camelSil(c,60,52.6,.42);camelSil(c,67,51.6,.38);camelSil(c,53.5,53.4,.36);
  // rocks, grass tufts, footprints
  const R2=rng(140);for(let i=0;i<14;i++){const x=R2()*100,y=64+R2()*18;ell(c,x,y,1+R2()*1.8,.6+R2()*.7,'rgba(150,110,70,.75)');}
  for(const [tx,ty] of[[48,76],[88,77],[54,68],[82,68],[38,76]]){for(let i=0;i<5;i++)seg(c,tx,ty,tx+(i-2)*.9,ty-2.6-Math.abs(i-2)*-.4,'#5a9e4e',.45);}
  for(let i=0;i<7;i++)ell(c,34+i*2.4,82.8-(i%2)*1.2,.95,.48,'rgba(160,105,50,.55)',.35);
  // DIFF 10: extra bird flock member / hawk circling right only
  if(D())bird(c,70,22,1.15,'rgba(90,60,40,.95)',Math.sin(t*2.2)*.45);
}
function palm(c,x,y,s,t){c.strokeStyle='#8a6a42';c.lineWidth=1.7*s;c.lineCap='round';
  c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+1.6*s,y-9*s,x+4.6*s,y-17*s);c.stroke();
  c.strokeStyle='rgba(90,64,36,.65)';c.lineWidth=.5*s;
  for(let i=1;i<6;i++){const px=x+ (i*i)*.13*s,py=y-i*2.9*s;seg(c,px-1*s,py,px+1.1*s,py-.5*s,'rgba(90,64,36,.65)',.45*s);}
  const tx=x+4.6*s,ty=y-17*s,sway=Math.sin(t*1.3+x)*.05;
  for(let i=0;i<8;i++){const a=-Math.PI*.92+i*(Math.PI*.92/7)+sway;leaf(c,tx,ty,(10.5-Math.abs(i-3.5)*.9)*s,a,i%2?'#3e9e5f':'#2f8550');}
  circ(c,tx-1.2*s,ty+1.2*s,1.05*s,'#7a5a34');circ(c,tx+1.3*s,ty+1.1*s,.95*s,'#8a6a42');}
function tent(c,x,y,w,h,body,stripe){poly(c,[[x-w/2,y],[x+w/2,y],[x,y-h]],body);
  poly(c,[[x-w*.31,y-h*.38],[x+w*.31,y-h*.38],[x,y-h]],stripe);
  poly(c,[[x-w*.17,y],[x+w*.17,y],[x,y-h*.52]],'#5d4630');
  seg(c,x,y-h,x,y-h-2.6,'#5d4630',.55);circ(c,x,y-h-3,.75,'#f2c14e');
  seg(c,x-w/2,y,x-w/2-2.6,y+1.6,'rgba(90,64,36,.8)',.4);seg(c,x+w/2,y,x+w/2+2.6,y+1.6,'rgba(90,64,36,.8)',.4);
  for(let i=0;i<5;i++)circ(c,x-w*.36+i*w*.18,y-h*.2,.55,stripe);}
function camel(c,x,y,s,blanket){const fur='#d9a05e',dark='#b97f42';
  for(const ox of[-4.6,-3.2,3.4,4.8]){seg(c,x+ox*s,y-5.4*s,x+ox*s+(ox<0?-.5:.5)*s,y,fur,1.25*s);ell(c,x+ox*s+(ox<0?-.7:.7)*s,y+.2*s,1.05*s,.5*s,dark);}
  ell(c,x,y-7*s,6.4*s,3.1*s,fur);ell(c,x-1.6*s,y-9.8*s,2.7*s,2.2*s,fur);ell(c,x+2.4*s,y-9.5*s,2.4*s,2*s,fur);
  c.strokeStyle=fur;c.lineWidth=2.1*s;c.lineCap='round';c.beginPath();c.moveTo(x+5.6*s,y-8.4*s);c.quadraticCurveTo(x+8.6*s,y-11*s,x+8.2*s,y-15*s);c.stroke();
  ell(c,x+8.9*s,y-15.6*s,2.15*s,1.3*s,fur,.25);circ(c,x+9.4*s,y-16*s,.34*s,'#20242a');
  poly(c,[[x+7.6*s,y-16.6*s],[x+8*s,y-18*s],[x+8.7*s,y-16.7*s]],dark);
  seg(c,x-6.2*s,y-8*s,x-7.4*s,y-3.6*s,dark,.8*s);circ(c,x-7.5*s,y-3.2*s,.85*s,dark);
  rr(c,x-3.4*s,y-12.6*s,6.8*s,4.6*s,.9*s);c.fillStyle=blanket;c.fill();
  for(let i=0;i<4;i++)box(c,x-3.4*s+i*1.75*s,y-8.4*s,.8*s,1.5*s,blanket);
  box(c,x-3.4*s,y-10.6*s,6.8*s,.85*s,'#f6e3c2');
  seg(c,x+8.6*s,y-14.6*s,x+5.4*s,y-10.4*s,'#8c4a3a',.5*s);circ(c,x+6.6*s,y-11.9*s,.62*s,'#f2c14e');}
function camelSil(c,x,y,s){const col='rgba(120,78,42,.8)';ell(c,x,y-4*s,5.4*s,2.5*s,col);
  ell(c,x-1*s,y-6.6*s,2.2*s,1.8*s,col);c.strokeStyle=col;c.lineWidth=1.8*s;c.lineCap='round';
  c.beginPath();c.moveTo(x+4.6*s,y-5.4*s);c.quadraticCurveTo(x+7.4*s,y-8*s,x+7*s,y-11.4*s);c.stroke();
  ell(c,x+7.7*s,y-11.9*s,1.8*s,1.05*s,col,.25);
  for(const ox of[-3.8,-2.4,2.8,4.2])seg(c,x+ox*s,y-2.4*s,x+ox*s,y,col,1.05*s);}
function jar(c,x,y,s,col){ell(c,x,y-2.6*s,2.5*s,2.9*s,col);box(c,x-1.15*s,y-6.4*s,2.3*s,1.7*s,col);
  ell(c,x,y-6.4*s,1.35*s,.55*s,'#8a5a36');box(c,x-2.3*s,y-3.4*s,4.6*s,.8*s,'rgba(246,227,194,.85)');}
function cactus(c,x,y,s){rr(c,x-1.7*s,y-13*s,3.4*s,13*s,1.7*s);c.fillStyle='#3e9e5f';c.fill();
  c.strokeStyle='#2f8550';c.lineWidth=2.3*s;c.lineCap='round';
  c.beginPath();c.moveTo(x-1.6*s,y-7*s);c.lineTo(x-4.4*s,y-7*s);c.lineTo(x-4.4*s,y-10.6*s);c.stroke();
  c.beginPath();c.moveTo(x+1.6*s,y-9*s);c.lineTo(x+4.6*s,y-9*s);c.lineTo(x+4.6*s,y-12.4*s);c.stroke();
  for(let i=0;i<5;i++)seg(c,x-1*s+i*.55*s,y-12.4*s,x-1*s+i*.55*s,y-1*s,'rgba(255,255,255,.28)',.3*s);}

const LEVELS=[
 {name:'The Glasshouse at Dawn',place:'Plate I · Botanical Gardens',draw:sceneGreenhouse,
  diffs:[{x:18,y:15.5,r:6,label:'hanging lamp'},{x:84,y:61,r:6,label:'sunflower head'},{x:30,y:74,r:6.5,label:'watering can'},
         {x:60,y:22,r:5.5,label:'butterfly'},{x:48,y:65,r:6.5,label:'cat'},{x:20.5,y:76.5,r:5.5,label:'striped pot'},{x:72,y:31.5,r:6,label:'songbird'}]},
 {name:'Lighthouse Harbor',place:'Plate II · The Dusk Coast',draw:sceneHarbor,
  diffs:[{x:82,y:43,r:6,label:'lighthouse band'},{x:32,y:57,r:7,label:'sail'},{x:29.5,y:50.5,r:5,label:'pennant'},
         {x:13,y:13,r:6,label:'moon'},{x:62.5,y:62,r:5.5,label:'buoy'},{x:8.2,y:71.8,r:5.5,label:'crate star'},
         {x:70,y:26,r:5.5,label:'extra gull'},{x:90.9,y:51.8,r:5,label:'cottage window'},{x:44,y:69.5,r:6,label:'anchor'}]},
 {name:'The Alpine Observatory',place:'Plate III · High Peaks',draw:sceneAlpine,
  diffs:[{x:86,y:12,r:6.5,label:'moon'},{x:62,y:46,r:6.5,label:'dome slit'},{x:26,y:9,r:7,label:'comet'},
         {x:28.2,y:68.3,r:5.5,label:'cabin window'},{x:40,y:50,r:6,label:'chimney smoke'},{x:79,y:67.5,r:6,label:'snowman scarf'},
         {x:13,y:68.2,r:6,label:'signpost'},{x:91.5,y:55,r:6,label:'owl'},{x:20,y:66,r:6.5,label:'snowy pine'},
         {x:93,y:66,r:6,label:'deer antlers'},{x:64.8,y:35.7,r:5,label:'dome flag'}]},
 {name:'Caravan Oasis at Noon',place:'Plate IV · The Great Erg',draw:sceneDesert,
  diffs:[{x:15,y:12,r:7.5,label:'sun'},{x:57,y:51.5,r:5.5,label:'date cluster'},{x:20,y:58,r:6.5,label:'tent stripe'},
         {x:30,y:68.5,r:6.5,label:'saddle blanket'},{x:52.6,y:76,r:5,label:'third jar'},{x:95,y:68.6,r:5,label:'cactus flower'},
         {x:64,y:80.5,r:5,label:'rug pattern'},{x:44.6,y:66.6,r:5.5,label:'lantern'},{x:81,y:47.6,r:5.5,label:'dune flag'},
         {x:70,y:22,r:5.5,label:'hawk'},{x:71,y:70.8,r:5,label:'pink lily'},{x:58,y:66.2,r:5.5,label:'turban'},{x:78,y:79,r:6,label:'goat'}]},
];
