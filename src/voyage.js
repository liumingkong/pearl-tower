import {ease,clamp} from './story.js';
export const VEHICLES=[{x:385,y:692,kind:'shuttle',name:'星际航天飞机'},{x:1160,y:663,kind:'rocket',name:'远航号火箭'}];
export function boardingAt(t,id){
 const ship=id>=7&&id<=18?0:1,index=ship===0?id-7:id<=6?id:id-12;
 const progress=ease((t-126-index*.55)/5);
 return {ship,progress,boarded:progress>=1};
}
export function voyageAt(t){
 const boarded=Array.from({length:24},(_,i)=>boardingAt(t,i)).filter(r=>r.boarded).length;
 return {visible:t>=120,landing:ease((t-120)/5),boarded,launch:ease((t-146)/12),space:ease((t-156)/6),countdown:t>=143&&t<146?Math.ceil(146-t):null};
}
export function boardingRobot(unit,t){
 const b=boardingAt(t,unit.id),v=VEHICLES[b.ship];
 return {...unit,x:unit.x+(v.x-unit.x)*b.progress,y:unit.y+(v.y-88-unit.y)*b.progress,alpha:1-ease((b.progress-.82)/.18),boarded:b.boarded};
}
function craft(t,ctx,d,kind,boarded,boost){
 const {path,ellipse,line,rect,text,glow}=d;
 // Coordinates are centered on the engines; 12 lit portholes per vehicle = 24 passengers.
 if(boost){
  const len=(110+Math.sin(t*24)*21)*boost;glow(0,60,110,'#65d9ff48');
  for(const x of kind==='shuttle'?[-32,32]:[-24,24]){
   path([[x-18,-9],[x+18,-9],[x+13,55],[x,len],[x-14,55]],'#ff9950');
   path([[x-11,-8],[x+11,-8],[x+7,46],[x,len*.77],[x-8,46]],'#fff1bb');
  }
 }
 if(kind==='shuttle'){
  path([[-35,-256],[-144,-37],[-140,-9],[-37,-43],[37,-43],[140,-9],[144,-37],[35,-256]],'#cad8e0','#60788b',4);
  path([[-34,-174],[-113,-39],[-61,-50]],'#5a91a5');path([[34,-174],[113,-39],[61,-50]],'#5a91a5');
  path([[-42,0],[-53,-207],[-35,-289],[0,-344],[35,-289],[53,-207],[42,0]],'#edf1df','#627c91',4);
  path([[-35,-264],[0,-296],[35,-264],[29,-235],[-29,-235]],'#294c6a','#87c9d9',3);
  line(0,-294,0,-236,'#8bc4d5',4);rect(-42,-20,84,24,'#596d86',6);
  path([[0,-98],[-13,-18],[0,8],[13,-18]],'#57899d','#3e5a79',3);
 }else{
  path([[-53,-11],[-87,18],[-88,-79],[-44,-138],[44,-138],[88,-79],[87,18],[53,-11]],'#e8ac6a','#79535c',4);
  rect(-49,-284,98,280,'#f3e9cd',17);
  path([[-49,-275],[-36,-321],[0,-373],[36,-321],[49,-275]],'#f0a560','#79535c',4);
  rect(-49,-260,98,19,'#df8d5b');rect(-49,-42,98,21,'#df8d5b');rect(-38,-8,76,17,'#596b85',6);
 }
 // Passengers remain visible through the cabin windows during the space flight.
 for(let i=0;i<12;i++){
  const x=-27+(i%3)*27,y=-210+Math.floor(i/3)*34;
  ellipse(x,y,10,12,'#294b68','#86bacb',2);
  if(i<boarded){ellipse(x,y+2,7,5,'#b7e0a0');ellipse(x-3,y,1.5,2,'#244656');ellipse(x+3,y,1.5,2,'#244656');line(x-4,y+6,x+4,y+6,'#e8ffb6',1);}
 }
 text(kind==='shuttle'?'01':'02',0,-62,18,'#597e91');
}
export function drawVoyage(t,ctx,d){
 const s=voyageAt(t);if(!s.visible||s.space>=1)return;
 const {path,ellipse,line,rect,text,glow}=d;
 for(let ship=0;ship<2;ship++){
  const v=VEHICLES[ship];
  ellipse(v.x,v.y+13,155,23,'#152b4155');
  if(t<146){path([[v.x-43,v.y-86],[v.x+43,v.y-86],[v.x+65,v.y+6],[v.x-65,v.y+6]],'#7996a4','#cadcce',2);for(let k=0;k<6;k++)line(v.x-45-k*3,v.y-72+k*14,v.x+45+k*3,v.y-72+k*14,'#c3d3ce',2);}
  const rise=(1-s.landing)*1100+s.launch*1440;
  ctx.save();ctx.translate(v.x,v.y-rise);
  const boarded=Array.from({length:24},(_,i)=>boardingAt(t,i)).filter(b=>b.ship===ship&&b.boarded).length;
  craft(t,ctx,d,v.kind,boarded,t<125?.7:t>=146?1:0);
  if(t>=125&&t<143){rect(-24,-102,48,74,'#2b4659',8);line(-17,-98,-17,-36,'#c7ffcc',3);text(`${boarded} / 12`,0,43,19,'#deecd8');}
  ctx.restore();
  if(t>=146&&t<155){const spread=clamp((t-146)/3);for(let i=0;i<9;i++){const x=v.x+Math.sin(i*8)*spread*200,y=v.y+Math.cos(i*3)*18;ellipse(x,y,22+spread*35,14+spread*16,'#d0d8d66b');}}
 }
 if(s.countdown){glow(760,280,120,'#fff0a62b');text(String(s.countdown),760,306,88,'#fff2be');text('全员登舱 · 准备发射',760,354,23,'#e9f5db');}
 else if(t>=126&&t<143)text(`机器人登舱 ${s.boarded} / 24`,760,729,24,'#ddf3d1');
 else if(t>=146&&t<151)text('点火！向宇宙出发！',760,280,38,'#fff0b5');
}
export function drawSpace(t,ctx,d){
 const s=voyageAt(t);if(!s.space)return;
 const {path,ellipse,line,rect,text,glow,star}=d;
 ctx.save();ctx.globalAlpha=s.space;
 const bg=ctx.createLinearGradient(0,0,1440,800);bg.addColorStop(0,'#080f29');bg.addColorStop(.5,'#192044');bg.addColorStop(1,'#352653');rect(-2000,-2000,5500,5000,bg);
 glow(1050,240,430,'#927cd626');glow(700,540,340,'#4277cc29');
 const scatter=n=>{const v=Math.sin(n)*43758.5453;return v-Math.floor(v);};
 for(let i=0;i<130;i++){const x=(scatter(i*127.1+2)*1440-(t-156)*(4+i%3)+2880)%1440,y=scatter(i*311.7+5)*800;ellipse(x,y,i%4?1.3:2,i%4?1.3:2,i%3?'#cbdbf2':'#ffe5b0');if(i%11===0)star(x,y,4,'#edf0ff');}
 // Earth below the fleet makes the destination unambiguous.
 glow(164,810,365,'#4b9ee044');ellipse(164,810,304,304,'#4b9ce0','#a4ecf1',8);
 ctx.save();ctx.beginPath();ctx.ellipse(164,810,300,300,0,0,Math.PI*2);ctx.clip();
 path([[-35,541],[67,530],[135,580],[117,625],[190,670],[160,730],[92,725],[60,809],[-15,779],[-65,654]],'#7ec6ad');
 path([[265,568],[339,614],[324,650],[383,701],[351,777],[284,761],[244,681],[215,633]],'#8ed0b0');
 for(let i=0;i<5;i++){ctx.save();ctx.translate(145,650+i*50);ctx.rotate(-.21);ellipse(0,0,210-i*12,9,'#e4f9f16b');ctx.restore();}ctx.restore();
 text('地球',219,549,21,'#d7f6eb');
 // Flight continues diagonally into the star field; all 24 riders stay aboard.
 const travel=clamp((t-160)/20),drift=Math.sin(t*.8)*9;
 for(let ship=0;ship<2;ship++){
  ctx.save();ctx.translate(660+ship*330+travel*110,527-ship*75-travel*45+drift);ctx.rotate(.42);ctx.scale(.73,.73);craft(t,ctx,d,VEHICLES[ship].kind,12,1);ctx.restore();
 }
 text('机器人军团 · 走向宇宙',900,131,40,'#fff0c6');
 text('24 / 24 位小小宇航员，全员到齐！',900,174,21,'#b6dbe1');
 if(t>171){text('下一站：星辰大海',902,670,28,'#d9dbff');for(let i=0;i<5;i++)star(1065+i*39,238-i*22,7,'#ffe4a0');}
 ctx.restore();
}
