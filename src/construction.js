import {clamp,ease} from './story.js';
export const towerSections=[[600,655],[480,600],[345,480],[250,345],[175,250],[40,175]];
export function constructionAt(t){return {
 active:t>=60,arrival:ease((t-60)/2),clearing:t>=60&&t<64,
 debris:1-ease((t-61)/3),wall:ease((t-64)/4),tower:ease((t-68)/12),complete:t>=80
};}
export function towerLiftAt(t){
 const completed=clamp(Math.floor((t-68)/2),0,towerSections.length);
 if(t<68||completed>=towerSections.length)return {completed,payload:null};
 const [top,bottom]=towerSections[completed],p=clamp((t-68-completed*2)/2);
 // Hoist, slew over the tower, then gently lower into the final position.
 const hoist=ease(p/.42),slew=ease((p-.42)/.38),lower=ease((p-.8)/.2);
 return {completed,payload:{top,bottom,x:976+(764-976)*slew,y:625+(top-6-625)*hoist+6*lower}};
}
export function drawConstruction(t,ctx,d,layer){
 const state=constructionAt(t);if(!state.active)return;
 const {rect,line,path,ellipse,text}=d;
 function wheel(x,y,r=11){ellipse(x,y,r,r,'#263c4c','#b3bdad',2);ellipse(x,y,r*.4,r*.4,'#81938c');}
 function worker(x,y,i,task='build'){
  ctx.save();ctx.translate(x,y);const step=Math.sin(t*7+i),arm=task==='signal'?Math.sin(t*5)*14:step*5;
  line(-4,-15,-7-step*2,0,'#405b74',5);line(4,-15,8+step*2,0,'#405b74',5);
  rect(-9,-36,18,22,'#f4aa53',4);line(-4,-34,-4,-16,'#f8e8a8',2);line(5,-34,5,-16,'#f8e8a8',2);line(-9,-23,9,-23,'#f8e8a8',2);
  ellipse(0,-44,9,10,'#e8b995');ellipse(0,-51,11,6,'#ffe090');rect(-13,-50,26,4,'#e9b653',2);
  ellipse(-3,-44,1,1.3,'#34414c');ellipse(4,-44,1,1.3,'#34414c');
  line(-8,-31,-16,-22+arm,'#e7b48c',4);line(8,-31,17,-27-arm,'#e7b48c',4);
  if(task==='carry'){rect(-19,-29,38,12,'#9fc1b1',2);line(-4,-29,-4,-17,'#60878a',1);}
  else if(task==='signal'){line(17,-27-arm,17,-49-arm,'#d3dbcf',2);path([[17,-49-arm],[32,-43-arm],[17,-38-arm]],'#f58d66');}
  else{line(17,-27-arm,23,-43-arm,'#c1bfaa',3);rect(17,-46-arm,15,6,'#708792',2);}
  ctx.restore();
 }
 if(layer==='back'){
  // Tower crane: the cable is tied to the actual section being installed.
  const enter=(1-state.arrival)*470,baseX=1087+enter;
  line(baseX,651,baseX,20,'#e6b762',14);
  for(let y=70;y<640;y+=34){line(baseX-7,y,baseX+7,y+30,'#8b754f',2);line(baseX+7,y,baseX-7,y+30,'#8b754f',2);}
  line(702+enter,20,1180+enter,20,'#f4cb7b',12);
  for(let x=705;x<1170;x+=30)path([[x+enter,16],[x+15+enter,1],[x+30+enter,16]],null,'#e6b762',2);
  line(baseX,0,baseX,20,'#ebcc87',4);line(baseX,0,730+enter,17,'#a8b7ae',1.5);line(baseX,0,1170+enter,17,'#a8b7ae',1.5);
  rect(baseX-26,29,39,31,'#ebbb69',4);rect(baseX-21,33,25,18,'#6e9ba4',3);rect(1139+enter,20,42,32,'#657f88',2);
  const load=towerLiftAt(t).payload,hookX=(load?.x??910)+enter,hookY=load?load.y-4:370+Math.sin(t)*8;
  rect(hookX-12,13,24,15,'#fff0ba',3);line(hookX,28,hookX,hookY,'#d4ded1',2);
  ellipse(hookX,hookY+5,5,7,null,'#e9bd70',3);
  if(load){line(hookX,hookY+7,load.x-35+enter,load.y+10,'#e2d2ac',1.5);line(hookX,hookY+7,load.x+35+enter,load.y+10,'#e2d2ac',1.5);}
  rect(baseX-32,634,64,23,'#dfab5e',4);wheel(baseX-20,657);wheel(baseX+20,657);return;
 }
 // Excavator with animated articulated boom, bucket and tracks.
 const ex=403-(1-state.arrival)*480,ey=642,scoop=Math.sin((t-60)*2.3);
 ctx.save();ctx.translate(ex,ey);rect(-56,0,111,25,'#314653',12);
 for(let i=0;i<6;i++)wheel(-43+i*17,13,7);
 rect(-42,-26,80,27,'#edba58',5);rect(-28,-63,41,41,'#f6cc70',5);rect(-23,-57,30,23,'#6c9ba7',3);
 const elbow={x:65,y:-88+scoop*14},bucket={x:139,y:-16+scoop*27};
 line(17,-31,elbow.x,elbow.y,'#eab651',17);line(elbow.x,elbow.y,bucket.x,bucket.y,'#f6ce74',12);
 line(24,-43,elbow.x-6,elbow.y+11,'#d5ded1',4);ellipse(elbow.x,elbow.y,7,7,'#485f65');
 path([[bucket.x-10,bucket.y-8],[bucket.x+20,bucket.y],[bucket.x+18,bucket.y+18],[bucket.x-9,bucket.y+16]],'#ddaa51','#f4d28b',2);
 if(state.clearing){for(let i=0;i<4;i++)rect(bucket.x-2+i*6,bucket.y+7,8,6,'#a2b4ae',1);}
 text('挖掘机',-2,-33,12,'#544e3d');ctx.restore();
 // Dump truck delivering wall blocks; its bed tips for unloading.
 const truckX=565-(1-state.arrival)*700,truckY=706;
 ctx.save();ctx.translate(truckX,truckY);rect(-71,-9,147,13,'#42576b',3);wheel(-46,7,13);wheel(47,7,13);
 rect(30,-52,46,43,'#e29864',5);rect(38,-47,30,20,'#8cbbc1',3);
 ctx.save();ctx.translate(-60,-15);ctx.rotate(t<68?-Math.max(0,Math.sin(t*1.6))*.18:0);rect(0,-36,86,36,'#e7b46e',4);
 for(let i=0;i<6;i++)rect(5+i*12,-42-(i%2)*9,11,15,'#aecaba',2);ctx.restore();text('运料车',-13,-21,12,'#655238');ctx.restore();
 // Concrete mixer, including visibly rotating drum markings.
 const mx=962+(1-state.arrival)*600,my=706;
 ctx.save();ctx.translate(mx,my);rect(-59,-8,126,13,'#526c75',3);wheel(-37,8,13);wheel(43,8,13);
 rect(25,-48,40,40,'#72b7c2',4);rect(32,-42,24,18,'#c1e0da',3);
 ctx.save();ctx.translate(-18,-33);ctx.rotate(Math.sin(t*2)*.16);ellipse(0,0,38,23,'#d9dfcd','#aec7bd',2);
 for(let i=-1;i<=1;i++)line(i*14-9,-19,i*14+9,19,'#e1b963',5);ctx.restore();line(-51,-28,-65,-4,'#aebfb0',6);text('搅拌车',-15,-5,11,'#314c5a');ctx.restore();
 // Work-zone cones and builders remain inside the spectator ring.
 for(const x of [353,624,875,1136]){path([[x-9,724],[x,698],[x+9,724]],'#ec955a');line(x-5,715,x+5,715,'#fff0cf',3);rect(x-12,724,24,4,'#c2b59c',2);}
 for(let i=0;i<6;i++){const x=[620,690,834,901,487,1040][i]+(i===0?Math.sin(t*1.5)*20:0),y=[695,714,714,678,690,682][i];worker(x,y,i,i===3?'signal':i%2?'build':'carry');}
 if(t<80){text(state.clearing?'清理废墟':t<68?'砌筑外墙':'吊装塔身',760,739,14,'#f2d293');}
 else text('工程队 · 重建完成',760,739,14,'#d1e8b0');
}
