import {ease} from './story.js';
// The close-up head alone is taller than the tower; its body stays below frame.
export const DRAGON_BOUNDS={top:-128,bottom:900};
export const TOWER_BOUNDS={top:54,bottom:653};
export function dragonAt(t){
 const arrival=ease((t-86)/6),exit=ease((t-114)/6),phase=(t-92)%5;
 const breathing=t>=92&&t<111&&phase<3.9;
 const flame=breathing?ease(phase/.65)*(1-ease((phase-3)/.9)):0;
 return {visible:t>=86&&t<120,arrival,exit,breathing,flame,camera:0,calm:t>=111,
  rise:(1-arrival+exit)*1080,pressure:arrival*(1-exit),shake:flame*4+(t>=86&&t<92?Math.sin(arrival*Math.PI)*3:0)};
}
export function dragonPose(t){
 const s=dragonAt(t),bob=Math.sin(t*1.6)*4;
 return {bob,mouth:{x:414,y:432+bob+s.rise},inhale:s.visible&&!s.calm&&!s.breathing?(1+Math.sin(t*3))*.5:0,blink:Math.sin(t*1.31)>.994};
}
export function drawDragon(t,ctx,d){
 const s=dragonAt(t);if(!s.visible)return;
 const {path,ellipse,line,glow,text}=d,p=dragonPose(t),ink='#64323b';
 // A dark red sky and a rising silhouette announce the giant before its eyes appear.
 ctx.save();ctx.globalAlpha=s.pressure*.38;
 const sky=ctx.createLinearGradient(0,800,0,0);sky.addColorStop(0,'#de4c28');sky.addColorStop(1,'#552846');ctx.fillStyle=sky;ctx.fillRect(-2000,-2000,5500,5000);ctx.restore();
 ctx.save();ctx.translate(0,s.rise+p.bob);ctx.lineJoin='round';ctx.lineCap='round';
 const shape=(draw,fill,stroke=ink,width=7)=>{ctx.beginPath();draw();ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}};
 // Cropped horns and cheeks intentionally extend outside the frame. No body is shown.
 const skin=ctx.createLinearGradient(-120,150,450,660);skin.addColorStop(0,'#ad472c');skin.addColorStop(.55,'#eb8437');skin.addColorStop(1,'#ffb05b');
 shape(()=>{ctx.moveTo(-220,810);ctx.bezierCurveTo(-330,500,-240,148,-30,89);ctx.lineTo(-52,-128);ctx.quadraticCurveTo(70,-99,108,79);ctx.quadraticCurveTo(197,38,250,100);ctx.lineTo(300,-108);ctx.quadraticCurveTo(374,-22,308,169);ctx.quadraticCurveTo(347,223,350,282);ctx.quadraticCurveTo(367,329,428,345);ctx.quadraticCurveTo(497,362,470,405);ctx.lineTo(411,439);ctx.bezierCurveTo(412,613,291,777,170,912);ctx.lineTo(-220,950);},skin);
 path([[-140,230],[-263,171],[-197,357],[-76,414]],'#c05b32',ink,7);
 path([[-37,-84],[44,87],[15,61]],'#ffd091');path([[301,-65],[302,122],[270,128]],'#ffd091');
 // Heavy brows, a bright iris, nostril smoke, and swelling cheeks build anticipation.
 ellipse(154,482,135+p.inhale*8,133,'#f4a153');
 const eyeGlow=s.flame*.2;
 glow(264,259,135,`rgba(255,168,60,${.10+eyeGlow})`);
 if(p.blink)line(177,263,325,249,ink,10);
 else{
  shape(()=>{ctx.moveTo(167,230);ctx.quadraticCurveTo(242,199,323,224);ctx.quadraticCurveTo(337,321,270,335);ctx.quadraticCurveTo(188,328,167,230);},'#fff3c7',ink,5);
  ellipse(284,277,31,54,'#2b9b99',ink,3);ellipse(296,279,12,43,'#233340');ellipse(301,251,9,15,'#fff9df');ellipse(274,302,5,7,'#a4eee0');
 }
 ctx.beginPath();ctx.moveTo(153,210);ctx.quadraticCurveTo(228,175,329,207);ctx.strokeStyle=ink;ctx.lineWidth=16;ctx.stroke();
 line(47,148,118,186,'#ffb85e',7);ellipse(433,366,13,8,ink);
 for(let i=0;i<3;i++){const q=(t*.5+i/3)%1;ctx.globalAlpha=(1-q)*.25;ellipse(431+q*25,350-q*85,8+q*20,6+q*15,'#d4b0a0');}ctx.globalAlpha=1;
 const open=s.flame;
 shape(()=>{ctx.moveTo(290,435);ctx.quadraticCurveTo(357,473,459,400);ctx.lineTo(446,440+open*129);ctx.quadraticCurveTo(346,552+open*40,281,453);},'#512e3b');
 ctx.save();ctx.translate(280,457);ctx.rotate(open*.34);
 shape(()=>{ctx.moveTo(-8,-8);ctx.quadraticCurveTo(71,66,170,-26);ctx.quadraticCurveTo(193,30,101,80);ctx.quadraticCurveTo(13,111,-8,-8);},'#ffca78');ctx.restore();
 for(const [x,y] of [[370,441],[414,421]])path([[x-11,y-6],[x,y+26],[x+14,y-13]],'#fff0c7',ink,2);
 if(open>.2){ellipse(353,494+open*22,37,12,'#df7a70');glow(409,443,96,'#ffbc5366');}
 if(s.calm){text('这座塔，竟然这么坚固！',225,648,24,'#fff2cb');}
 ctx.restore();
}
export function dragonFire(t,ctx,d){
 const s=dragonAt(t);if(!s.visible||s.flame<=0)return;
 const {ellipse,glow,star}=d,start=dragonPose(t).mouth,end={x:525,y:326},power=s.flame;
 ctx.save();ctx.globalAlpha=power;
 // A wide turbulent cone collides with the dome; the tower remains behind it.
 for(let layer=0;layer<4;layer++){
  const width=[134,98,61,26][layer];ctx.beginPath();ctx.moveTo(start.x,start.y);
  for(let i=0;i<=32;i++){const p=i/32,x=start.x+(end.x-start.x)*p,y=start.y+(end.y-start.y)*p,w=12+width*p+Math.sin(t*20-i*.65)*(5+12*p);ctx.lineTo(x+w*.55,y+w);}
  for(let i=32;i>=0;i--){const p=i/32,x=start.x+(end.x-start.x)*p,y=start.y+(end.y-start.y)*p,w=12+width*p+Math.cos(t*17-i*.8)*(5+12*p);ctx.lineTo(x-w*.55,y-w);}
  ctx.closePath();ctx.fillStyle=['#e44829','#ff7d24','#ffc04c','#fff4bd'][layer];ctx.fill();
 }
 glow(end.x,end.y,220,'#ff9b475e');glow(start.x,start.y,105,'#ffc26370');
 for(let i=0;i<45;i++){
  const p=(t*1.6+i*.071)%1,x=end.x+Math.sin(i*4.1)*p*100,y=end.y+(i%2?-1:1)*p*190;
  ellipse(x,y,2+(1-p)*7,3+(1-p)*13,i%3?'#ffd277':'#fa8b37');
 }
 for(let i=0;i<4;i++){const p=(t*.85+i/4)%1;ctx.globalAlpha=power*(1-p);ellipse(end.x+8,end.y,28+p*96,62+p*160,null,'#cefff3',4);}
 ctx.globalAlpha=power*.8;for(let i=0;i<10;i++)star(end.x+Math.cos(i)*59,end.y+Math.sin(i)*118,6,'#e3fff2');ctx.restore();
}
