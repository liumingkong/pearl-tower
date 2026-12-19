import {clamp,ease} from './story.js';
export const GEOLOGY_START=126,GEOLOGY_END=180;
export function geologyAt(t){
 const active=t>=GEOLOGY_START&&t<GEOLOGY_END;
 const visibility=active?ease((t-126)/1.5)*(1-ease((t-176)/4)):0;
 const impact=active&&t>=161;
 const surge=impact?ease((t-161)/2)*(1-ease((t-174)/6)):0;
 return {active,visibility,compression:active?ease((t-126)/8):0,
  eruption:active?Math.max(ease((t-136)/2)*(1-ease((t-148)/4)),surge):0,
  surge,meteorActive:active&&t>=156,meteorFlight:clamp((t-156)/5),impact,
  crater:impact?ease((t-161)/.8):0,shock:impact?1-ease((t-161)/2.5):0,
  cooling:active&&((t>=148&&t<156)||t>=174)};
}
export function meteorRobotAt(unit,t){
 const retreat=ease((t-156)/3)*(1-ease((t-176)/4));
 if(unit.x<=1030||unit.y>=650)return unit;
 return {...unit,y:unit.y+(745-unit.y)*retreat,x:unit.x+(1120+(unit.y-450)*1.1-unit.x)*retreat};
}
export function drawGeology(t,ctx,d,layer){
 const s=geologyAt(t);if(!s.active)return;
 const {path,ellipse,line,rect,text,glow}=d;
 ctx.save();ctx.globalAlpha=s.visibility;
 if(layer==='back'){
  // The volcano rises on the far side of the river; the tower keeps its own foundation.
  const x=270,base=641,top=490-s.compression*207;
  glow(x,top,260,`rgba(242,105,45,${.09+s.eruption*.24})`);
  for(let i=0;i<18+Math.floor(s.surge*22);i++){
   const p=((t-134)*.16+i*.071)%1;if(t<134)break;
   const sx=x+Math.sin(i*2.4)*p*(140+s.surge*70),sy=top-p*(300+s.surge*180);
   ctx.save();ctx.globalAlpha=s.visibility*s.eruption*(1-p)*.57;ellipse(sx,sy,28+p*50,24+p*33,['#755f6b','#9d7c79','#5d5b70'][i%3]);ctx.restore();
  }
  path([[x-249,base],[x-130,base-120],[x-48,top],[x+46,top],[x+142,base-138],[x+258,base]],'#7d6262','#b09a80',4);
  path([[x-48,top],[x-130,base-120],[x-249,base],[x-58,base],[x+7,top]],'#5f5963');
  path([[x+46,top],[x+142,base-138],[x+258,base],[x+112,base],[x+8,top]],'#a37968');
  ellipse(x,top,49,15,'#502f39','#f6bd79',5);
  if(s.eruption>0){
   ellipse(x,top,39,10,'#ffc45d');glow(x,top,96,'#ffba584d');
   // Thick molten streams run down the cone, away from the tower.
   for(let j=0;j<3;j++){
    const sx=x+(j-1)*25,endX=x+(j-1)*105,y=top+(base-top)*s.eruption;
    ctx.beginPath();ctx.moveTo(sx,top+8);ctx.bezierCurveTo(sx-15,top+80,endX+36,y-78,endX,y);ctx.strokeStyle='#f98439';ctx.lineWidth=17;ctx.stroke();ctx.strokeStyle='#ffd170';ctx.lineWidth=6;ctx.stroke();
   }
   // After impact, a bright lava fountain joins the denser, taller ejecta.
   if(s.surge>0){
    for(let i=0;i<7;i++){
     const dx=(i-3)*12,tip=top-(150+Math.sin(t*5+i)*20)*s.surge;
     line(x+dx*.2,top,x+dx,tip,'#f77d33',14*s.surge);
     line(x+dx*.2,top,x+dx,tip,'#ffe992',5*s.surge);
    }
   }
   for(let i=0;i<37+Math.floor(s.surge*55);i++){
    const p=((t-134)*(.56+s.surge*.22)+i*.081)%1,spread=Math.sin(i*8.1)*(155+s.surge*95);
    const px=x+spread*p,py=top-p*(270+i%5*20+s.surge*400)+p*p*265;
    ctx.save();ctx.globalAlpha=s.visibility*s.eruption*(1-p*.55);line(px-spread*.04,py+9,px,py,i%3?'#ffab46':'#fff1a7',4);ellipse(px,py,3+i%4,4+i%3,'#ffcd6a');ctx.restore();
   }
  }
  text(s.surge>.1?'撞击之后 · 火山猛烈喷发':s.cooling?'火山渐渐安静下来':'板块挤压 · 童话火山升起',270,680,20,'#f5d4a4');
  if(s.meteorActive){
   const cx=1220,cy=565;
   if(s.impact){
    // A broad rim, shaded inner bowl and buried rock make the impact crater readable.
    ctx.save();ctx.translate(cx,cy);ctx.scale(s.crater,s.crater);
    for(let i=0;i<10;i++){
     const a=i*Math.PI*2/10,rx=Math.cos(a),ry=Math.sin(a);
     path([[rx*170,ry*48],[rx*213,ry*67],[rx*228+Math.sin(i*3)*15,ry*78]],null,'#5c4543',4);
    }
    ellipse(0,7,205,73,'#96634d','#d09a70',8);
    ellipse(0,-1,174,54,'#342735','#bb7550',7);
    ellipse(0,13,132,30,'#201f30');
    ellipse(0,22,70,20,'#e96d36');ellipse(-8,18,48,24,'#67545c','#ffaa63',3);
    for(let i=0;i<9;i++){const a=i*.71;ellipse(Math.cos(a)*185,Math.sin(a)*58,10+i%3*4,7,'#b1846b');}
    ctx.restore();
    if(s.shock>0){
     const r=(1-s.shock)*460;
     ctx.save();ctx.globalAlpha=s.visibility*s.shock;
     glow(cx,cy,160+s.shock*100,'#ffda8ac0');
     ellipse(cx,cy,30+r,12+r*.28,null,'#ffd5a0',10*s.shock);
     ctx.restore();
    }
    for(let i=0;i<26;i++){
     const age=t-161,p=clamp(age/(1.3+i%5*.3));if(p>=1)continue;
     const dx=Math.sin(i*7.3)*(120+i%7*26),dy=-Math.sin(p*Math.PI)*(100+i%6*20);
     ellipse(cx+dx*p,cy+dy+p*30,5+i%4,4+i%3,i%2?'#ffb568':'#9f7966');
    }
    const smoke=1-ease((t-164)/10);
    for(let i=0;i<10&&smoke>0;i++){
     const p=((t-161)*.19+i/10)%1;
     ctx.save();ctx.globalAlpha=s.visibility*smoke*(1-p)*.35;
     ellipse(cx+Math.sin(i*2)*p*110,cy-35-p*165,25+p*35,21+p*27,'#b18b79');ctx.restore();
    }
    text('巨大的陨石坑',cx,cy+111,23,'#ffd9ab');
   }else{
    const p=s.meteorFlight,mx=1000+220*p,my=-90+655*p;
    glow(mx,my,100,'#ffb54e66');
    path([[mx+24,my-12],[mx-120,my-300],[mx-32,my+20]],'#ed704096');
    path([[mx+17,my-12],[mx-75,my-210],[mx-21,my+15]],'#ffc86c');
    path([[mx+13,my-4],[mx-35,my-110],[mx-12,my+13]],'#fff1ba');
    ellipse(mx,my,34,39,'#76606a','#ffa65a',6);
    ellipse(mx-10,my-9,10,12,'#4b424e');ellipse(mx+12,my+14,7,8,'#b88a72');
    for(let i=0;i<12;i++){const q=(t*1.6+i/12)%1;ellipse(mx-80*q+Math.sin(i)*22,my-220*q,3,5,'#ffce80');}
    text('陨石飞向地球！',1140,130,27,'#ffe3af');
   }
  }
 }else{
  // A cutaway makes two moving plates visible without shaking or deforming the tower.
  const panelY=718,shift=s.compression*65,center=751;
  rect(349,panelY-10,745,80,'#192b42d9',12);
  path([[372+shift,panelY],[center,panelY-22*s.compression],[center+30,panelY+57],[372+shift,panelY+57]],'#b3846c','#f0c79a',2);
  path([[center,panelY-22*s.compression],[1070-shift,panelY],[1070-shift,panelY+57],[center+30,panelY+57]],'#6c8c99','#b9d5d3',2);
  for(let j=0;j<3;j++){line(380+shift,panelY+14+j*14,center+9+j*7,panelY+14+j*14,'#e2b48d',2);line(center+10+j*7,panelY+14+j*14,1065-shift,panelY+14+j*14,'#a4c6c8',2);}
  const pulse=Math.sin(t*3)*7;
  for(const [x,dir] of [[527+pulse,1],[936-pulse,-1]]){line(x-dir*34,panelY+28,x+dir*32,panelY+28,'#fff0b5',6);path([[x+dir*40,panelY+28],[x+dir*21,panelY+16],[x+dir*21,panelY+40]],'#fff0b5');}
  text('板块 →',475,706,17,'#ffe7ba');text('← 板块',984,706,17,'#c5eef2');
  // Sparks stop at the shield's exterior. The high tower always remains at 100%.
  if(s.eruption>.02){
   for(let i=0;i<9;i++){
    const p=((t-136)*.38+i/9+9)%1;
    const px=270+(502-270)*p,py=283+(420-283)*p-Math.sin(p*Math.PI)*180;
    ellipse(px,py,5,6,'#ffcb6e');
   }
   glow(502,420,82,'#9affe434');
   for(let i=0;i<3;i++){const p=(t*.7+i/3)%1;ctx.save();ctx.globalAlpha=s.visibility*s.eruption*(1-p);ellipse(507,420,20+p*33,45+p*53,null,'#b1ffea',3);ctx.restore();}
  }
  text(s.meteorActive?'陨石撞击 · 防护罩守护东方明珠':s.cooling?'经受考验 · 东方明珠屹立不倒':'板块挤压、火山喷发 · 高塔稳稳站立',780,114,25,'#d5fff0');
 }
 ctx.restore();
}
