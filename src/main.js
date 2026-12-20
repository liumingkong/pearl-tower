import {drawMoon, moonStatus} from './moon.js';
import {catAt, catRobotAt, drawCat} from './cat.js';
import {geologyAt,drawGeology,meteorRobotAt} from './geology.js';
import {sceneTime,disasterAt} from './disaster-state.js';
import {drawDisaster} from './disaster.js';
import {voyageAt,boardingRobot,drawVoyage,drawSpace} from './voyage.js';
import {dragonAt,drawDragon,dragonFire} from './dragon.js';
import {constructionAt,towerLiftAt,towerSections,drawConstruction} from './construction.js';
import {StoryAudio} from './audio.js?v=3';
import {DURATION,MOON_START,storyAt,clamp,ease,battleAt,armyAt,advanceStory,grassShotAt} from './story.js';
const canvas=document.querySelector('#scene'),ctx=canvas.getContext('2d');
const $=s=>document.querySelector(s);
const storyAudio=new StoryAudio(message=>{$('#audio-status').textContent=message;});
let time=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,last=0,sound=false,bursts=[],lastAuto=-1,chapter=-1,loopCount=1;
let W=1440,H=800,scale=1,offsetX=0,offsetY=0,viewW=1440,viewH=800;
const palette=['#ffc77b','#ff8da4','#90e8d7','#b7a9ff','#ffe7a6'];
function resize(){const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=r.width*d;canvas.height=r.height*d;viewW=r.width;viewH=r.height;scale=Math.min(viewW/W,viewH/H);offsetX=(viewW-W*scale)/2;offsetY=(viewH-H*scale)/2;}
new ResizeObserver(resize).observe(canvas);
function path(points,fill,stroke,width=1){ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function ellipse(x,y,rx,ry,color,stroke,width=1){ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);if(color){ctx.fillStyle=color;ctx.fill()}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function line(x,y,x2,y2,color,width=2){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()}
function rect(x,y,w,h,c,r=0){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill()}
function text(t,x,y,size=16,c='#d4e6f4',align='center'){ctx.font=`${size}px "PingFang SC",sans-serif`;ctx.fillStyle=c;ctx.textAlign=align;ctx.fillText(t,x,y)}
function glow(x,y,r,color){const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,'transparent');ellipse(x,y,r,r,g)}
function star(x,y,r,c){ctx.save();ctx.translate(x,y);path([[0,-r],[r*.24,-r*.24],[r,0],[r*.24,r*.24],[0,r],[-r*.24,r*.24],[-r,0],[-r*.24,-r*.24]],c);ctx.restore()}
function background(t){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#101e3c');g.addColorStop(.46,'#314766');g.addColorStop(.72,'#5c607b');g.addColorStop(1,'#172b49');rect(-2000,-2000,5500,5000,g);
  glow(740,310,400,'#ac8da31c');
  for(let i=0;i<95;i++){const x=(i*137.51)%1440,y=48+(i*73.7)%390;ctx.globalAlpha=.25+.45*(.5+.5*Math.sin(t*.8+i));if(i%8===0)star(x,y,3,'#ffe1b1');else ellipse(x,y,1,1,'#ceddec');}ctx.globalAlpha=1;
  glow(1160,135,75,'#f6dba51d');ellipse(1160,135,31,31,'#f6ddb0');ellipse(1174,124,28,28,'#1c2d4c');
  // Distant clouds and the Pudong skyline.
  for(let i=0;i<5;i++){const x=(i*339+t*2)%1750-150,y=145+i%3*74;ellipse(x,y,95,8,'#a0acc20b');ellipse(x+60,y-6,60,12,'#a0acc209')}
  for(let i=0;i<39;i++){const x=i*41-25,h=35+(Math.sin(i*8.3)+1)*55;rect(x,532-h,30,h,'#243a57');for(let j=0;j<3;j++)for(let k=0;k<h/15-1;k++)if((i+j+k)%3===0)rect(x+5+j*8,541-h+k*14,3,5,'#c9b79630')}
  path([[970,520],[970,328],[1000,303],[1033,337],[1033,520]],'#2a415d');path([[1070,520],[1070,290],[1100,269],[1138,520]],'#30475f');path([[1100,269],[1115,279],[1121,480]],null,'#70819455',2);
  rect(908,380,40,148,'#31455e');path([[900,385],[928,344],[956,385]],'#344b64');line(928,344,928,321,'#718496',2);
  rect(0,533,1440,100,'#2d5369');
  for(let i=0;i<75;i++){const x=(i*107.3)%1440,y=540+(i*17.7)%82;line(x,y,x+12+(i%6)*12,y,i%3?'#91bbc519':'#edbd8b36',2)}
  // Quiet little ferry.
  const bx=1100-Math.sin(t*.018)*130;path([[bx,568],[bx+93,568],[bx+80,582],[bx+17,582]],'#abb0af');rect(bx+22,550,47,18,'#d5b795',3);rect(bx+29,554,10,8,'#3c6577',2);rect(bx+47,554,10,8,'#3c6577',2);line(bx+46,549,bx+46,538,'#d1bb95',2);
  path([[-100,661],[260,605],[565,608],[730,587],[1130,619],[1540,672],[1540,900],[-100,900]],'#1b3449');
  ellipse(760,677,457,87,'#294557');ellipse(760,666,438,76,'#486074');ellipse(760,660,438,69,'#60717f');ellipse(760,654,408,59,'#70808a');
  ctx.save();ctx.globalAlpha=.18;for(let i=-4;i<6;i++)line(760+i*90,605,760+i*125,713,'#d9d0b5',1);for(let i=0;i<4;i++)ellipse(760,651,160+i*75,18+i*11,null,'#e1d0b7',1);ctx.restore();
  // Foreground planting beds.
  path([[-20,733],[210,683],[344,722],[301,812],[-20,830]],'#1c4048');path([[1120,727],[1308,677],[1460,722],[1460,850],[1180,835]],'#173d48');
  for(const x of [86,153,1245,1336]){const y=x<400?682:675;line(x,y,x,y-43,'#587b76',5);ellipse(x,y-64,29,34,'#376c6b');ellipse(x-19,y-48,23,24,'#30605e');ellipse(x+15,y-47,26,27,'#3e7770')}
  for(let i=0;i<25;i++){const x=i<12?i*24:1130+(i-12)*25;const y=755+(i*13)%45;line(x,y,x+3,y-10,'#649085',2);ellipse(x+3,y-12,2,3,i%3?'#a1c798':'#f1c998')}
}
function intactTower(t){ctx.save();ctx.translate(764,0);
  ellipse(0,643,91,16,'#32495e');
  // Three sloping concrete legs.
  for(const side of [-1,1]){path([[side*17,448],[side*33,446],[side*98,638],[side*69,642]],'#c4c3b8','#627687',2);line(side*29,478,side*82,630,'#f0d8b5',3)}
  rect(-15,387,30,248,'#9babb1',5);rect(-5,389,8,245,'#e1d3bd');
  rect(-22,221,44,185,'#bac3c5',4);rect(-12,220,7,180,'#e1ddd1');rect(8,220,6,180,'#7d96a4');
  rect(-9,139,18,83,'#c6cdcf',3);rect(-3,78,6,66,'#dfd8ca',2);line(0,54,0,82,'#f8d997',2);glow(0,64,18,'#ffd9914a');ellipse(0,64,3,3,'#ffe6bc');
  function pearl(y,r){const grad=ctx.createRadialGradient(-r*.3,y-r*.4,r*.03,0,y,r);grad.addColorStop(0,'#ffdcba');grad.addColorStop(.35,'#f0a1a1');grad.addColorStop(.8,'#c9718d');grad.addColorStop(1,'#855a80');ellipse(0,y,r,r*.93,grad,'#efc7b0',1.5);ctx.save();ctx.beginPath();ctx.ellipse(0,y,r,r*.93,0,0,7);ctx.clip();for(let n=-3;n<=3;n++)ellipse(0,y+n*r*.22,r,5,null,'#794f7c66',1);for(let n=-2;n<=2;n++)ellipse(n*r*.30,y,r*.16,r,null,'#ffdfbd70',1);ctx.restore();rect(-r-4,y-6,r*2+8,13,'#696f8e',6);for(let n=-r+5;n<r;n+=10)rect(n,y-3,5,6,'#f9e7b6',1);ellipse(-r*.35,y-r*.43,r*.13,r*.08,'#ffe9c884');}
  pearl(205,33);pearl(412,65);pearl(594,19);
  rect(-54,632,108,12,'#a9b3b1',5);rect(-70,644,140,9,'#cad1c5',5);
  // Tiny architectural lights.
  for(let i=0;i<8;i++){glow(-15,269+i*15,7,'#ffdf9d20');ellipse(-15,269+i*15,1.5,1.5,'#ffe8ba')}
  ctx.restore();
}
function intactWall(t){const rise=ease((t-17)/3),shield=ease((t-19)/2)*(1-ease((t-31)/3));if(!rise)return;
 ctx.save();ctx.translate(0,(1-rise)*130);ctx.globalAlpha=rise;
 // Wall wraps the tower, with tall crenellated sentry posts.
 path([[496,563],[651,592],[957,578],[1037,548],[1037,648],[957,681],[651,691],[496,653]],'#59848b','#9ac8bf',2);
 path([[496,563],[651,592],[957,578],[1037,548],[1020,538],[947,564],[654,577],[514,551]],'#a4c5b8');
 for(let row=0;row<4;row++){const y=600+row*20;line(514,y,650,y+28,'#345c6e',2);line(651,y+28,954,y+14,'#345c6e',2);for(let i=0;i<6;i++)line(665+i*50+(row%2)*22,y+8,665+i*50+(row%2)*22,y+27,'#345c6e',1)}
 for(const [x,y] of [[495,552],[642,581],[945,567],[1015,539]]){rect(x-12,y,33,100,'#719d9f',3);path([[x-16,y],[x+25,y],[x+25,y-17],[x+15,y-17],[x+15,y-8],[x+4,y-8],[x+4,y-17],[x-6,y-17],[x-6,y-8],[x-16,y-8]],'#a9c9ba');ellipse(x+4,y+33,4,8,'#304f65');}
 for(let i=0;i<7;i++){const x=681+i*36,y=588-(x-650)*.046;rect(x,y-12,18,19,'#9bbdaf',2)}
 // Central guardian emblem.
 path([[781,616],[799,609],[817,616],[813,637],[799,649],[785,637]],'#b6dec6','#e0eed3',2);star(799,628,9,'#427d84');
 ctx.restore();
 if(shield){ctx.save();ctx.globalAlpha=shield*(.75+.12*Math.sin(t*2));const g=ctx.createRadialGradient(764,440,60,764,440,310);g.addColorStop(0,'#83ffe600');g.addColorStop(.8,'#83ffe607');g.addColorStop(1,'#98ffe631');ctx.beginPath();ctx.ellipse(764,434,285,301,0,Math.PI,Math.PI*2);ctx.lineTo(1049,639);ctx.quadraticCurveTo(764,734,479,639);ctx.closePath();ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#a0f3d8aa';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([6,12]);ctx.beginPath();ctx.ellipse(764,434,274,291,0,Math.PI,Math.PI*2);ctx.strokeStyle='#a3ffe53d';ctx.stroke();ctx.setLineDash([]);for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI;star(764+285*Math.cos(a),434+301*Math.sin(a),i%2?3:5,'#c1ffe3')}ctx.restore();}
}
function tower(t){
 const rebuilding=t>=60;
 if(rebuilding){
  const state=constructionAt(t),lift=towerLiftAt(t);
  if(state.debris>0){ctx.save();ctx.globalAlpha=state.debris;tower(59);ctx.restore();}
  for(let i=0;i<lift.completed;i++){const [top,bottom]=towerSections[i];ctx.save();ctx.beginPath();ctx.rect(650,top,230,bottom-top);ctx.clip();intactTower(t);ctx.restore();}
  if(lift.payload){const {top,bottom,x,y}=lift.payload;ctx.save();ctx.translate(x-764,y-top);ctx.beginPath();ctx.rect(650,top,230,bottom-top);ctx.clip();intactTower(t);ctx.restore();}
  return;
 }
 if(t<44){
  ctx.save();if(t>41)ctx.translate(Math.sin(t*28)*(t-41)*.7,0);intactTower(t);ctx.restore();
  if(t>41)for(let i=0;i<3;i++)crack(744+i*16,300+i*95,(t-41)/3);
  return;
 }
 // Separate sections retain the tower's recognizable spheres as they tumble.
 const bands=[[40,175,-125],[175,250,150],[250,345,-55],[345,480,55],[480,600,-175],[600,655,0]];
 bands.forEach(([top,bottom,dx],i)=>{
  const p=ease((t-44-i*.32)/5.8),cy=(top+bottom)/2;
  ctx.save();ctx.translate(764+dx*p,cy+(651-cy)*p);ctx.rotate((i%2?1:-1)*p*(.7+i*.16));ctx.scale(1-p*.3,1-p*.3);ctx.translate(-764,-cy);
  ctx.beginPath();ctx.rect(650,top,230,bottom-top);ctx.clip();intactTower(t);ctx.restore();
 });
 if(!rebuilding)dust(764,655,t-45,210);
}
function crack(x,y,p){ctx.save();ctx.globalAlpha=clamp(p);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y+15);ctx.lineTo(x+5,y+26);ctx.lineTo(x-6,y+43);ctx.strokeStyle='#233b49';ctx.lineWidth=3;ctx.stroke();line(x+5,y+26,x+18,y+21,'#233b49',2);ctx.restore()}
function wall(t){
 const rebuilding=t>=60;
 if(rebuilding){
  const state=constructionAt(t);
  if(state.debris>0){ctx.save();ctx.globalAlpha=state.debris;wall(59);ctx.restore();}
  if(state.wall>0){ctx.save();ctx.beginPath();ctx.rect(470,705-state.wall*195,610,state.wall*195);ctx.clip();intactWall(34);ctx.restore();}
  if(t>=80){ctx.save();ctx.globalAlpha=ease((t-80)/4);intactWall(24);ctx.restore();}
  return;
 }
 if(t<34){intactWall(t);if(t>29)for(let i=0;i<5;i++)crack(545+i*98,601,(t-29)/5);}
 else {
  // Each wall panel topples independently; fallen masonry stays in the scene.
  for(let i=0;i<8;i++){
   const x=478+i*73,p=ease((t-34-i*.32)/4.6);
   ctx.save();ctx.translate(x+36+(i%2?22:-22)*p,665);ctx.rotate((i%2?1:-1)*p*.7);ctx.scale(1,1-p*.73);ctx.translate(-x-36,-665);
   ctx.beginPath();ctx.rect(x,510,73,195);ctx.clip();intactWall(34);crack(x+30,590,1);ctx.restore();
  }
  if(!rebuilding)dust(760,668,t-35,280);
 }
 // Faceted light fragments drift out when the shield breaks.
 if(!rebuilding&&t>31&&t<35){const p=(t-31)/4;ctx.save();ctx.globalAlpha=1-p;for(let i=0;i<13;i++){const a=Math.PI+i/12*Math.PI,x=764+Math.cos(a)*(285+p*65),y=434+Math.sin(a)*301+p*p*95;path([[x-9,y],[x+3,y-18],[x+12,y+7]],'#a6f4e765','#c5ffea',1)}ctx.restore();}
}
function dust(x,y,age,width){
 if(age<0||age>13)return;
 const p=clamp(age/8),alpha=Math.sin(Math.min(1,age/13)*Math.PI)*.43;
 ctx.save();ctx.globalAlpha=alpha;
 for(let i=0;i<13;i++){const dx=Math.sin(i*8.7)*width*(.3+p*.7),dy=-p*(32+(i%4)*17);ellipse(x+dx,y+dy,24+p*30,18+p*25,['#c0b2a0','#a9a49d','#d1bc9f'][i%3])}ctx.restore();
}
function person(x,y,color,hat,t,i){ctx.save();ctx.translate(x,y+Math.sin(t*2+i)*1.6);
 ellipse(0,7,19,5,'#152d3c66');rect(-11,-7,9,14,'#24374b',3);rect(4,-7,9,14,'#24374b',3);
 path([[-10,-48],[10,-48],[21,-5],[-20,-5]],color,'#ffffff22',1);path([[-7,-46],[3,-29],[10,-46]],'#e7d6bb');line(0,-27,6,-8,'#fff0d666',2);path([[-9,-43],[-25,-22],[-16,-17],[-1,-33]],color);path([[10,-43],[27,-52],[31,-43],[16,-28]],color);ellipse(28,-50,5,5,'#efc1a0');
 ellipse(0,-60,13,15,'#edc5a8');path([[-13,-61],[-12,-71],[0,-78],[12,-70],[13,-59],[8,-65],[-7,-64]],'#26303f');ellipse(-4,-59,1.3,1.7,'#273547');ellipse(5,-59,1.3,1.7,'#273547');ctx.beginPath();ctx.arc(1,-54,4,0,Math.PI);ctx.strokeStyle='#ae6c68';ctx.lineWidth=1.5;ctx.stroke();
 if(hat===0){rect(-14,-80,28,10,'#34455b',3);rect(-5,-91,10,15,'#34455b',2);line(-13,-75,-25,-77,'#34455b',5);line(12,-75,25,-77,'#34455b',5)}else if(hat===1){ellipse(-11,-74,7,7,'#293644');ellipse(11,-74,7,7,'#293644');line(-14,-74,-5,-71,'#f5cc84',3);line(7,-73,15,-75,'#f5cc84',3)}else{ellipse(1,-78,7,8,'#283440');rect(-10,-73,22,4,'#cbb99b',1)}
 ctx.restore();}
function visitors(t){
 const arrive=ease(t/6),retreat=ease((t-16)/4);if(t>=20)return;
 ctx.save();ctx.globalAlpha=Math.max(1-ease((t-9)/4),ease((t-15)/2));
 glow(225,556,115,'#c497ff44');ellipse(225,548,42,83,'#7e6cac42','#d2b4f8',3);ellipse(225,548,32,69,null,'#f5d6e6',1);
 for(let i=0;i<8;i++){const a=i/8*Math.PI*2+t*.4;star(225+Math.cos(a)*52,548+Math.sin(a)*91,4,'#f8dab7')}ctx.restore();
 ctx.save();ctx.globalAlpha=1-retreat;const x=225+arrive*140-retreat*140;
 person(x-40,637-retreat*65,'#759d9d',0,t,0);person(x+4,660-retreat*65,'#d9a19c',1,t,1);person(x+51,645-retreat*65,'#c7ab78',2,t,2);ctx.restore();
 if(t<12&&t>4)bubble('此塔，直入云霄呀！',375,514,185);
 if(t>=16)bubble('快回时空门！',260,450,165);
}
function bubble(s,x,y,w){ctx.save();ctx.shadowColor='#0c213a33';ctx.shadowBlur=12;rect(x-w/2,y-34,w,43,'#f7e6c9',14);path([[x-9,y+8],[x-3,y+20],[x+7,y+8]],'#f7e6c9');text(s,x,y-7,14,'#48536a');ctx.restore();}
function robot(x,y,c,t,i,happy){ctx.save();ctx.translate(x,y+Math.sin(t*5+i)*2);ellipse(0,15,38,10,'#0d263855');
 for(const s of [-1,1]){line(s*28,7,s*43,13,'#627c88',4);line(s*39,12,s*47,8,'#86979c',2);line(s*39,12,s*44,20,'#86979c',2)}
 ellipse(0,3,33,18,'#496377');rect(-33,-8,66,13,'#8eafb5',6);ellipse(0,-9,33,18,c,'#dbe3c5',1.5);ellipse(0,-11,22,10,'#dde0c9');ellipse(0,-13,8,4,'#8eaaa5');rect(-18,0,36,12,'#284457',6);
 if(happy){for(const dx of [-8,8]){ctx.beginPath();ctx.arc(dx,8,3,Math.PI,Math.PI*2);ctx.strokeStyle='#a2ffe3';ctx.lineWidth=2;ctx.stroke()}}else{ellipse(-8,5,3,3,'#b6f3e8');ellipse(8,5,3,3,'#b6f3e8')}
 line(15,-24,20,-34,'#c5d1bb',2);ellipse(20,-35,4,4,happy?'#99f2bd':'#f5c17f');ctx.restore();}
// Cartoon missiles and impacts use story time, so pause and chapter jumps stay exact.
function missile(x,y,angle,t,i){
 ctx.save();ctx.translate(x,y);ctx.rotate(angle);
 const flicker=5*Math.sin(t*31+i);
 glow(-24,0,34,'#ff9b3b60');
 path([[-13,-6],[-37-flicker,-10],[-28,0],[-45-flicker,4],[-13,7]],'#ff793e');
 path([[-13,-4],[-33-flicker,0],[-13,4]],'#ffe29a');
 path([[-12,-5],[-19,-13],[-5,-9],[4,-4]],'#e88270','#ffbd8c',1);
 path([[-12,5],[-19,13],[-5,9],[4,4]],'#e88270','#ffbd8c',1);
 rect(-15,-7,28,14,'#e6e6d4',5);path([[10,-7],[23,0],[10,7]],'#f0846f');
 rect(2,-7,4,14,'#829db2',1);line(-11,-3,-1,-3,'#ffffff',2);
 ctx.restore();
}
function impact(x,y,age,i){
 const p=clamp(age/1.05),spread=ease(p),fade=1-ease((p-.45)/.55);
 ctx.save();ctx.translate(x,y);ctx.globalAlpha=fade;
 glow(0,-12,85,'#ff9a3d65');
 // Soft smoke puffs rise behind the orange fireball.
 for(let k=0;k<5;k++){const a=k*2.4+i;ellipse(Math.cos(a)*(15+spread*28),-12-spread*65+Math.sin(a)*12,12+spread*14,14+spread*18,'#9a8b8650')}
 const r=12+Math.sin(p*Math.PI)*35;
 ellipse(0,0,20+spread*70,(20+spread*70)*.68,null,`rgba(255,204,121,${(1-p)*.7})`,3);
 for(let k=0;k<7;k++){
  const a=k/7*Math.PI*2+i*.4,dx=Math.cos(a)*r*.5,dy=Math.sin(a)*r*.4;
  ellipse(dx,dy,r*.62,r*.65,'#f56c32');
 }
 // Pointed flame tongues, with a warm yellow core.
 for(let k=0;k<4;k++){
  const dx=(k-1.5)*15,tip=-r*(1.1+(.5+.5*Math.sin(age*18+k))*1.1);
  path([[dx-13,7],[dx-18,-r*.45],[dx-5,tip+12],[dx+3,tip],[dx+7,-r*.5],[dx+18,2]],'#ff9c38');
 }
 ellipse(0,-5,r*.65,r*.68,'#ffc65b');ellipse(-3,-10,r*.32,r*.42,'#fff0ad');
 for(let k=0;k<12;k++){
  const a=k/12*Math.PI*2+i,dist=25+spread*72,sx=Math.cos(a)*dist,sy=Math.sin(a)*dist-p*23;
  line(sx,sy,sx+Math.cos(a)*8,sy+Math.sin(a)*8,k%2?'#ffbb57':'#ffe4a2',2.5);
 }
 ctx.restore();
}
function robots(t,back){
 if(t<12)return;
 const hazard=disasterAt(time);if(hazard.evacuation>=1)return;
 for(const unit of armyAt(t).filter(r=>(t>=126?false:r.back)===back).sort((a,b)=>a.y-b.y)){
  const rider=catRobotAt(meteorRobotAt(boardingRobot(unit,t),time),time);if(rider.boarded)continue;
  const {y,id:i}=rider,x=rider.x+(rider.x<764?-1:1)*hazard.evacuation*1000,size=back?.72:.87;
  ctx.save();ctx.globalAlpha=rider.alpha;ctx.translate(x,y);ctx.rotate(rider.rotation??0);ctx.scale(size,size);robot(0,0,t>=60?'#a5dc99':['#c4d8c3','#e1b7a7','#b2bed5'][i%3],t,i,t>=60);
  const direction=Math.atan2(450-y,764-x);
  ctx.save();ctx.translate(0,-22);ctx.rotate(direction);rect(-10,-6,29,12,t>=60?'#629e6d':'#8299a6',4);rect(13,-7,7,14,t>=60?'#bcf6a8':'#c8d2cd',2);ctx.restore();ctx.restore();
 }
}
function targetAt(launch,i,angle){
 if(launch<32)return {x:764+Math.cos(angle)*285,y:460+Math.sin(angle)*90};
 if(launch<40)return {x:764+Math.cos(angle)*255,y:610+Math.sin(angle)*32};
 return {x:764+Math.cos(angle)*(launch<48?32:95),y:launch<44?340+(i%4)*65:Math.min(645,370+(launch-44)*48+(i%3)*48)};
}
function bombardment(t){
 if(t<21||t>=60)return;
 const cycle=3.7,flight=1.15;
 for(const {x,y,id:i,angle} of armyAt(t)){
  const elapsed=t-21-i*.13;if(elapsed<0)continue;
  const phase=elapsed%cycle,launch=t-phase;if(launch>=50)continue;
  const {x:tx,y:ty}=targetAt(launch,i,angle);
  if(phase<flight){
   const p=phase/flight,sx=x,sy=y-24,px=sx+(tx-sx)*p,py=sy+(ty-sy)*p-Math.sin(p*Math.PI)*48;
   const heading=Math.atan2(ty-sy-Math.cos(p*Math.PI)*Math.PI*48,tx-sx);
   for(let k=1;k<=4;k++){const q=Math.max(0,p-k*.026);ctx.save();ctx.globalAlpha=(1-k/5)*.3;ellipse(sx+(tx-sx)*q,sy+(ty-sy)*q-Math.sin(q*Math.PI)*48,3+k,3+k,'#ffe2b0');ctx.restore()}
   ctx.save();ctx.translate(px,py);ctx.scale(.72,.72);missile(0,0,heading,t,i);ctx.restore();
  }else if(phase<flight+1.05){ctx.save();ctx.translate(tx,ty);ctx.scale(.73,.73);impact(0,0,phase-flight,i);ctx.restore();}
 }
 if(t>=44&&t<52)for(let i=0;i<3;i++){const age=(t-44+i*.31)%1.4;if(age<1.05)impact(710+i*57,Math.min(645,460+(t-44)*30),age,i);}
}
function grassTuft(x,y,size,t){
 ctx.save();ctx.translate(x,y);ctx.scale(size,size);
 const sway=Math.sin(t*3+x*.03)*2;
 path([[-12,2],[-19,-19],[-7,-8],[-5,-29],[2,-13],[12+sway,-26],[8,-7],[21,-15],[12,3]],'#70c674','#b6ef8c',1);
 line(0,2,1+sway,-18,'#c9ef95',1.5);ctx.restore();
}
function garden(t){
 if(t<61)return;const growth=ease((t-61)/14);
 ctx.save();ctx.globalAlpha=growth*.7;
 ellipse(764,661,405,68,'#426e57');ctx.restore();
 for(let i=0;i<68;i++){
  const a=i*2.399,r=145+(i%7)*35,x=764+Math.cos(a)*r,y=653+Math.sin(a)*r*.17;
  const size=ease((t-61-(i%12)*.7)/3)*(.35+(i%4)*.12);
  if(size>0)grassTuft(x,y,size,t);
 }
}
function grassVolley(t){
 if(t<60)return;
 for(const {x,y,id:i,angle} of armyAt(t)){
  const shot=grassShotAt(t,i);if(!shot||i%3!==0)continue;
  const tx=764+Math.cos(angle)*347,ty=645+Math.sin(angle)*83;
  if(!shot.landing){
   const p=shot.age/shot.flight,px=x+(tx-x)*p,py=y-25+(ty-y+25)*p-Math.sin(p*Math.PI)*110;
   glow(px,py,25,'#a7ff8b30');
   for(let k=1;k<5;k++){const q=Math.max(0,p-k*.04);ctx.save();ctx.globalAlpha=(1-k/5)*.65;ellipse(x+(tx-x)*q,y-25+(ty-y+25)*q-Math.sin(q*Math.PI)*110,3,3,'#b5f88d');ctx.restore();}
   ctx.save();ctx.translate(px,py);ctx.rotate(Math.sin(p*5+i)*.35);ellipse(0,3,12,6,'#5f9464');grassTuft(0,0,.95,t);ctx.restore();
  }else{
   const age=shot.age-shot.flight;
   ctx.save();ctx.globalAlpha=1-clamp(age/1.5);ellipse(tx,ty,10+age*35,4+age*12,null,'#b0ee87',2);
   for(let k=0;k<5;k++){const a=k/5*Math.PI*2;star(tx+Math.cos(a)*(10+age*30),ty-10+Math.sin(a)*(10+age*22)-age*15,3,'#ccf798');}ctx.restore();
   grassTuft(tx,ty,.9,t);
  }
 }

}
function lantern(x,y,t){line(x,y,x,y-62,'#a2aa97',3);path([[x-12,y-62],[x+14,y-62],[x+9,y-69],[x-7,y-69]],'#c9b68f');glow(x,y-49,30,'#ffd78c22');rect(x-8,y-61,16,24,'#ecc58c',4);line(x,y-61,x,y-37,'#aa855c',1);line(x,y-37,x,y-29,'#edc185',2)}
function chime(){storyAudio.chime();}
let fxTime=0;
function burst(x=250+Math.random()*960,y=100+Math.random()*240){bursts.push({x,y,born:fxTime,color:palette[Math.floor(Math.random()*palette.length)],seed:Math.random()*7});bursts=bursts.slice(-24);chime();}
function fireworks(){bursts=bursts.filter(b=>fxTime-b.born<2.8);for(const b of bursts){const age=fxTime-b.born;if(age<.35){const p=age/.35;line(b.x,b.y+200*(1-p),b.x,b.y+200*(1-p)+24,'#f7daa1',2);continue}const a=age-.35;ctx.save();ctx.globalCompositeOperation='screen';for(let i=0;i<36;i++){const theta=i/36*Math.PI*2+b.seed,r=(1-Math.exp(-a*1.8))*(i%2?90:65),x=b.x+Math.cos(theta)*r,y=b.y+Math.sin(theta)*r+a*a*15;ctx.globalAlpha=clamp(1-a/2.3);line(x-Math.cos(theta)*6,y-Math.sin(theta)*6,x,y,b.color,2);ellipse(x,y,1.8,1.8,'#ffebc9');}glow(b.x,b.y,60,'#ffc99c09');ctx.restore()}}
function ui(){
 const onMoon=time>=MOON_START;
 $('.protection').hidden=onMoon;
 const s=storyAt(time),battle=battleAt(time),t=sceneTime(time),hazard=disasterAt(time),geology=geologyAt(time);
 $('#tower-health').textContent=Math.round(battle.tower*100);$('#wall-health').textContent=Math.round(battle.wall*100);$('.health i').style.width=`${battle.tower*100}%`;
 $('#loop-count').textContent=`第 ${loopCount} 轮 · 自动循环`;
 $('#battle-status').textContent=onMoon?moonStatus(time):catAt(time).active?'小猫来访 · 高塔完好':geology.active?(geology.meteorActive?(geology.impact?'陨石大坑 · 火山猛烈喷发':'陨石接近地球 · 防护罩就绪'):geology.eruption>0?'火山喷发 · 高塔与外墙完好':'板块挤压 · 东方明珠屹立不倒'):hazard.active?(time<78?'大地震 · 施工人员撤离':time<82?'地震摧毁施工中的高塔':time<94?'海啸冲毁工地 · 再次成为废墟':'海水退去 · 准备再次重建'):t>=160?'机器人军团已进入太空 · 24 / 24':t>=146?'航天飞机与火箭升空':t>=120?`登舱 ${voyageAt(t).boarded} / 24 · 向宇宙出发`:t>=113?'火龙停火 · 东方明珠屹立不倒':t>=92?'火焰被挡住 · 高塔完好':t>=86?'巨型火龙登场 · 高塔已加固':battle.restored?'重建完成 · 东方明珠屹立不倒':t>=80?'防护罩正在恢复':t>=68?'吊车吊装 · 工人安装':t>=64?'运送材料 · 工人砌墙':battle.rebuilding?'工程队进场 · 清理废墟':battle.ruined?'高塔与外墙已倒塌':t>=44?'高塔正在倒塌':t>=34?'外墙正在坍塌':t>=31?'防护罩破裂':t>=20?'军团正在围攻':'等待军团到来';
 $('#time').textContent=`${String(Math.floor(time/60)).padStart(2,'0')}:${String(Math.floor(time%60)).padStart(2,'0')}`;
 $('#progress-fill').style.width=`${time/DURATION*100}%`;
 $('#caption').textContent=s.caption;$('#speaker').textContent=s.speaker;
 if(chapter!==s.index){chapter=s.index;$('#chapter-label').textContent=s.title;document.querySelectorAll('[data-time]').forEach((b,i)=>{b.classList.toggle('active',i===chapter);b.setAttribute('aria-current',i===chapter?'step':'false')})}
 $('#play').textContent=playing?'Ⅱ':'▶';$('#play').setAttribute('aria-label',playing?'暂停动画':'播放动画');
}
function seek(t){time=t;lastAuto=-1;bursts=[];playing=true;storyAudio.resumeFromGesture();ui()}
$('#play').onclick=()=>{playing=!playing;if(playing)storyAudio.resumeFromGesture();ui()};$('#replay').onclick=()=>{loopCount=1;seek(0)};
$('#firework').onclick=()=>{burst();burst(300+Math.random()*850,120+Math.random()*160)};
$('#sound').onclick=async()=>{
 const button=$('#sound');button.disabled=true;
 try{if(sound){storyAudio.disable();sound=false;}else{await storyAudio.enable();sound=true;}
 }catch(error){sound=false;$('#audio-status').textContent=error.message;}
 finally{button.disabled=false;button.setAttribute('aria-pressed',String(sound));button.setAttribute('aria-label',sound?'关闭音乐与解说':'开启音乐与解说');button.textContent=sound?'♫ 声音已开':'♫ 开启声音';}
};
for(const kind of ['music','voice'])$('#'+kind+'-volume').addEventListener('input',event=>{const value=Number(event.target.value);storyAudio.setMix(kind,value/100);$('#'+kind+'-value').textContent=value+'%';});
$('#fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#fullscreen').title='当前浏览器不支持全屏，可使用浏览器的全屏菜单'}};
for(const b of document.querySelectorAll('[data-time]'))b.onclick=()=>seek(Number(b.dataset.time));
canvas.addEventListener('pointerdown',e=>{const r=canvas.getBoundingClientRect();const camera=dragonAt(sceneTime(time)).camera,zoom=1-camera*.18;const x=clamp(((e.clientX-r.left-offsetX)/scale-120*camera)/zoom,-70,1370),y=clamp(((e.clientY-r.top-offsetY)/scale-140*camera)/zoom,-100,420);burst(x,y)});
document.addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('#play').click()}});
document.addEventListener('visibilitychange',()=>{last=0;storyAudio.sync(time,playing,!document.hidden);});
function constructionLayer(t,layer){
 const hazard=disasterAt(time);if(time>=124||hazard.evacuation>=1)return;ctx.save();ctx.translate(-hazard.evacuation*1400,0);ctx.globalAlpha=(1-ease((t-84)/4))*(1-hazard.evacuation);drawConstruction(t,ctx,{rect,line,path,ellipse,text},layer);ctx.restore();
}
function damagedConstruction(t){
 const hazard=disasterAt(t);
 // Only the three sections actually installed before the earthquake can collapse.
 for(let i=0;i<3;i++){
  const [top,bottom]=towerSections[i],p=ease((t-77-i*.5)/7),cy=(top+bottom)/2;
  ctx.save();ctx.translate(764+(i%2?170:-100)*p,cy+(660-cy)*p);ctx.rotate((i%2?1:-1)*p*(.55+i*.25));ctx.scale(1-p*.25,1-p*.25);ctx.translate(-764,-cy);
  ctx.beginPath();ctx.rect(650,top,230,bottom-top);ctx.clip();intactTower(t);ctx.restore();
 }
 wall(34+hazard.collapse*10);dust(764,660,t-77,250);
}
function frame(now){const dt=last?Math.min((now-last)/1000,.06):0;last=now;fxTime+=dt;const next=advanceStory(time,dt,playing);time=next.time;if(next.loops){loopCount+=next.loops;bursts=[];lastAuto=-1;}const auto=Math.floor(time/3.5);if(playing&&time<12&&auto!==lastAuto){lastAuto=auto;burst([480,1030,240][auto%3],100+Math.random()*200)}
 const d=Math.min(devicePixelRatio||1,2);ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,viewW,viewH);const bg=ctx.createLinearGradient(0,0,0,viewH);bg.addColorStop(0,'#101e3c');bg.addColorStop(1,'#172e45');ctx.fillStyle=bg;ctx.fillRect(0,0,viewW,viewH);ctx.translate(offsetX,offsetY);ctx.scale(scale,scale);
 if(time>=MOON_START){
  drawMoon(time,ctx,{path,ellipse,line,rect,text,glow,star});
  fireworks();
 }else{
 const t=sceneTime(time),hazard=disasterAt(time),dragon=dragonAt(t),camera=dragon.camera,shake=dragon.shake+hazard.shake;
 ctx.save();ctx.translate(Math.sin(time*37)*shake,Math.cos(time*31)*shake*.55);ctx.translate(120*camera,140*camera);ctx.scale(1-camera*.18,1-camera*.18);
 background(t);garden(t);fireworks();drawGeology(time,ctx,{path,ellipse,line,rect,text,glow,star},'back');drawDisaster(time,ctx,{path,ellipse,line,text,glow},'back');drawDragon(t,ctx,{path,ellipse,line,glow,text});robots(t,true);constructionLayer(t,'back');
 if(hazard.active)damagedConstruction(time);else{tower(t);wall(t);}
 visitors(t);constructionLayer(t,'front');if(!catAt(time).active)drawVoyage(t,ctx,{path,ellipse,line,glow,text,rect});robots(t,false);drawCat(time,ctx,{ellipse,line,path,star});bombardment(t);if(!hazard.active)grassVolley(t);dragonFire(t,ctx,{ellipse,line,glow,star});drawGeology(time,ctx,{path,ellipse,line,rect,text,glow,star},'front');drawDisaster(time,ctx,{path,ellipse,line,text,glow},'front');ctx.restore();drawSpace(t,ctx,{path,ellipse,line,glow,text,rect,star});if(voyageAt(t).space>0)fireworks();
 }
 storyAudio.sync(time,playing,!document.hidden);ui();requestAnimationFrame(frame);}
resize();ui();requestAnimationFrame(frame);
