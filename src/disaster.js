import {disasterAt} from './disaster-state.js';
export function drawDisaster(t,ctx,d,layer){
 const s=disasterAt(t);if(!s.active)return;
 const {path,ellipse,line,text,glow}=d;
 ctx.save();
 if(layer==='back'){
  ctx.globalAlpha=.6*(1-Math.max(0,(t-94)/6));
  const sky=ctx.createLinearGradient(0,0,0,800);sky.addColorStop(0,'#273245');sky.addColorStop(1,'#527c86');ctx.fillStyle=sky;ctx.fillRect(-2000,-2000,5500,5000);
  for(let i=0;i<7;i++){ellipse(i*260-80,130+(i%2)*40,220,65,'#223946');ellipse(i*250,175,190,45,'#36535e');}
  ctx.globalAlpha=1;
  // Visible ground fissures radiate across the empty construction site.
  if(s.quake>0)for(let i=0;i<6;i++){
   const x=365+i*150,y=665+(i%3)*32;
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+19,y+16);ctx.lineTo(x-7,y+36);ctx.lineTo(x+27,y+57);ctx.lineTo(x+5,y+78);ctx.strokeStyle='#162b3c';ctx.lineWidth=3+s.quake*3;ctx.stroke();
   line(x-7,y+36,x-44,y+42,'#1b3545',3);
  }
 }else{
  // Water first builds into a high curling wall, then sweeps over the damaged site.
  if(s.wave>0){
   const x=1510-s.waveTravel*1890,crest=248+Math.sin(t*1.7)*14;
   const water=ctx.createLinearGradient(x,220,x+250,800);water.addColorStop(0,'#a1e6e6');water.addColorStop(.2,'#4eb6c7');water.addColorStop(.65,'#267d9e');water.addColorStop(1,'#1a567a');
   ctx.beginPath();ctx.moveTo(x-145,760);ctx.bezierCurveTo(x-100,620,x+120,570,x+58,crest+98);ctx.bezierCurveTo(x+44,crest+12,x-90,crest+41,x-97,crest+100);ctx.bezierCurveTo(x-168,crest+20,x-51,crest-79,x+95,crest-31);ctx.bezierCurveTo(x+291,crest+35,x+308,520,x+515,580);ctx.lineTo(1900,570);ctx.lineTo(1900,1000);ctx.lineTo(x-180,1000);ctx.closePath();ctx.fillStyle=water;ctx.fill();
   ctx.beginPath();ctx.moveTo(x-97,crest+100);ctx.bezierCurveTo(x-168,crest+20,x-51,crest-79,x+95,crest-31);ctx.bezierCurveTo(x+291,crest+35,x+308,520,x+515,580);ctx.strokeStyle='#def9ee';ctx.lineWidth=12;ctx.stroke();
   for(let i=0;i<32;i++){const p=(t*.7+i*.071)%1,px=x-93+i*14+p*30,py=crest+Math.sin(i*.3)*55-p*96;ellipse(px,py,3+(i%4)*2,3+(i%3)*3,'#d5f6ee');}
   for(let i=0;i<6;i++){ctx.beginPath();ctx.moveTo(x+124+i*17,crest+110+i*42);ctx.bezierCurveTo(x+183+i*15,crest+166+i*35,x+200+i*25,579+i*19,x+445+i*29,651+i*12);ctx.strokeStyle='#a2e7df65';ctx.lineWidth=4;ctx.stroke();}
  }
  if(s.flood>0){
   const top=785-s.flood*250;
   const flood=ctx.createLinearGradient(0,top,0,850);flood.addColorStop(0,'#74cdd5b0');flood.addColorStop(1,'#225e86e8');ctx.beginPath();ctx.moveTo(-100,900);ctx.lineTo(-100,top);
   for(let x=-100;x<=1550;x+=20)ctx.lineTo(x,top+Math.sin(x*.018+t*3)*9);ctx.lineTo(1550,1000);ctx.closePath();ctx.fillStyle=flood;ctx.fill();
   for(let i=0;i<27;i++){const x=((i*97-t*90)%1550+1550)%1550,y=top+30+(i%4)*43;line(x,y,x+32+(i%3)*13,y-3,'#c6f4ed99',3);}
  }
  if(t>=87&&t<96){ctx.globalAlpha=Math.min(1,(t-87)/2);text('施工中的高塔与外墙再次被摧毁',760,190,27,'#f4e1c1');}
  if(t>=96){text('海水正在退去 · 工程队准备返场',760,200,25,'#e2f1df');}
 }
 ctx.restore();
}
