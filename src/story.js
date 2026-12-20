import {sceneTime,disasterAt} from './disaster-state.js';
export const MOON_START = 298;
export const DURATION = 338;
export const chapters=[
 {start:0,title:'第一幕 · 远方的客人',speaker:'时空小导游',lines:[[0,'一扇时空门打开了，古代的朋友来到黄浦江边……'],[5,'“哇！这座高塔，好像把珍珠串到了天上！”']]},
 {start:12,title:'第二幕 · 机器人军团',speaker:'时空小导游',lines:[[12,'滴滴！24 台扫地机器人从四面八方赶来，围住了高塔。'],[16,'古代的朋友先穿过时空门，离开广场，回到安全的地方。'],[20,'机器人军团开始齐射！高墙和防护罩挡住第一轮导弹。']]},
 {start:24,title:'第三幕 · 突破防线',speaker:'战场播报',lines:[[24,'导弹从四周不断飞来，防护罩的能量正在下降……'],[31,'防护罩出现裂纹，在一阵星光中碎裂了！'],[35,'轰隆！外墙被连续击中，一块接一块地倒下。'],[41,'外墙已被炸塌，机器人军团转向东方明珠塔。']]},
 {start:44,title:'第四幕 · 高塔倒塌',speaker:'战场播报',lines:[[44,'导弹击中塔身！高塔摇晃，球体与塔柱开始断裂。'],[49,'东方明珠塔分成几段，在火焰和烟尘中倒塌。'],[55,'烟尘慢慢散去，东方明珠和外墙都变成了废墟。'],[58,'机器人切换绿色模式，准备发射草团，迎接工程队！']]}
 ,{start:60,title:'第五幕 · 工程队重建',speaker:'工程队小队长',lines:[[60,'工程队进场！挖掘机清理废墟，机器人在外围看施工、发射草团。'],[64,'运料车送来砖块，搅拌车准备混凝土，建筑工人一起砌起外墙。'],[69,'吊车把塔柱和大珍珠吊到空中，工人指挥安装，东方明珠重新升起！']]}
 ,{start:74,title:'第六幕 · 地震与海啸',speaker:'时空小导游',lines:[[74,'轰隆隆，大地开始摇晃！施工暂停，工程队和机器人赶紧撤离。'],[78,'强烈的地震震裂了外墙，刚吊好的塔柱和大珍珠开始倒塌！'],[82,'远处涌来一面巨大的海浪！海啸冲向施工中的广场。'],[87,'海水冲过工地，没建完的东方明珠和外墙又被摧毁了。'],[94,'地震停止，海水慢慢退去，广场上留下碎石和泥沙。']]}
 ,{start:100,title:'第七幕 · 再次重建',speaker:'工程队小队长',lines:[[100,'工程队回来了！挖掘机清走碎石和泥沙，大家重新开始。'],[104,'运料车、搅拌车送来新材料，工人重新砌起外墙。'],[109,'吊车再次吊起塔柱和大珍珠，机器人在外围继续种草。'],[120,'这一次，东方明珠终于完整地建起来了！防护罩也恢复了。']]}
 ,{start:126,title:'第八幕 · 板块与火山',speaker:'时空小导游',lines:[[126,'看地层下面！两块巨大的板块正在向中间挤压。'],[132,'地层隆起来，远处升起了一座童话火山！东方明珠依然稳稳站着。'],[136,'轰！火山喷发了，熔岩和火山灰冲向天空！'],[142,'防护罩挡住飞来的火星，塔和外墙都保持完好，一点也没有倒塌！'],[149,'火山慢慢安静下来，东方明珠经受住了新的考验！']]}
 ,{start:156,title:'第九幕 · 陨石撞击',speaker:'时空小导游',lines:[[156,'快看天空！一颗拖着火尾的陨石，正飞向地球！'],[161,'轰！陨石砸中远处的地面，撞出了一个巨大的陨石坑！'],[166,'撞击之后，童话火山喷得更猛烈了！熔岩像喷泉一样冲向天空！'],[173,'碎石与火星被防护罩挡住，东方明珠和外墙依然屹立不倒！']]}
 ,{start:180,title:'第十幕 · 巨龙喷火',speaker:'时空小导游',lines:[[180,'大地开始震动……一张巨大的火龙脸，从画面下方缓缓升起！'],[186,'呼——！大火龙张开嘴，向东方明珠喷出熊熊火焰！'],[193,'火焰被防护罩挡住，高塔纹丝不动，东方明珠屹立不倒！'],[201,'火龙又喷出一大团火，可高塔和外墙依然完好无损。'],[207,'大火龙停了下来：这座重新建好的塔，真坚固呀！'],[211,'东方明珠守住了！火龙转身回家了。']]}
 ,{start:214,title:'第十一幕 · 小猫来访',speaker:'时空小导游',lines:[[214,'火龙买了一只小猫。喷完火后，小猫迈着轻轻的步子来到了广场。'],[220,'小猫坐在草地边，仰头看东方明珠闪闪发光。'],[225,'啪！小猫一挥爪，小机器人在空中翻了个跟头，落进软软的草地。'],[232,'小机器人站稳啦！小猫看够了东方明珠，摇着尾巴走了。']]}
 ,{start:238,title:'第十二幕 · 向宇宙出发',speaker:'星际领航员',lines:[[238,'航天飞机和火箭来了！它们要带机器人军团去外太空！'],[244,'24 台机器人排好队，分别走进航天飞机和火箭。'],[256,'全员到齐！舱门即将关闭，准备发射！'],[261,'三、二、一……点火！'],[264,'火箭和航天飞机同时起飞，带着机器人越飞越高！'],[276,'穿过云层，飞离地球，机器人军团来到外太空！'],[284,'看，那是蓝色的地球！24 位机器人宇航员，一起向星辰出发！'],[293,'再见，地球！宇宙冒险才刚刚开始。']] }
 ,{start:MOON_START,title:'第十三幕 · 月球工地',speaker:'星际领航员',lines:[
  [298,'月球到啦！透过货舱窗户，可以看到飞船带了好多卡通炸弹。'],
  [305,'飞船稳稳落地。工程机器人把材料运出来，准备盖大楼！'],
  [311,'吊车把一层又一层的楼板吊上去。大楼越盖越高啦！'],
  [320,'哎呀，捣蛋机器人来了！它想用大钳子抢走楼板。'],
  [326,'飞船发射了卡通导弹！啪！正好打中捣蛋机器人胸前的护甲！'],
  [332,'捣蛋机器人翻了个跟头，灰溜溜地跑了。看，月球的大楼完工啦！']
 ]}
];
export function storyAt(time){let index=chapters.findLastIndex(c=>time>=c.start);index=Math.max(0,index);const c=chapters[index];return {...c,index,caption:c.lines.findLast(l=>time>=l[0])?.[1]??c.lines[0][1]};}
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const ease=n=>{n=clamp(n);return n*n*(3-2*n);};
export function battleAt(time){const t=sceneTime(time),disaster=disasterAt(time),rebuilding=t>=60;
 if(disaster.active)return {shield:0,wall:disaster.integrity,tower:.5*disaster.integrity,wallFall:disaster.collapse,towerFall:disaster.collapse,evacuated:true,ruined:disaster.ruined,rebuilding:false,restored:false};
 return {
 shield:rebuilding?ease((t-80)/4):1-clamp((t-24)/10),
 wall:rebuilding?ease((t-64)/4):1-clamp((t-31)/10),
 tower:rebuilding?ease((t-68)/12):1-clamp((t-41)/11),
 wallFall:rebuilding?1-ease((t-64)/4):ease((t-34)/7),
 towerFall:rebuilding?1-ease((t-68)/12):ease((t-44)/8),
 evacuated:t>=20,ruined:t>=55&&t<60,rebuilding,restored:time>=124
 };}
export function advanceStory(time,dt,playing){
 if(!playing)return {time,loops:0};
 const next=time+dt;return {time:next%DURATION,loops:Math.floor(next/DURATION)};
}
export function grassShotAt(t,i){
 const elapsed=t-60-i*.09;if(elapsed<0||t>=82)return null;
 const age=elapsed%2.8;return {age,flight:1.3,landing:age>=1.3};
}
export function armyAt(t){return Array.from({length:24},(_,i)=>{
 const retreat=ease((t-59)/3),angle=i/24*Math.PI*2,arrival=ease((t-12-(i%4)*.35)/7);
 return {id:i,angle,x:764+Math.cos(angle)*(455+retreat*68+(1-arrival)*500),y:619+Math.sin(angle)*(133+retreat*28+(1-arrival)*210),back:Math.sin(angle)<-.12};
});}
