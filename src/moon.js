import {clamp, ease, MOON_START} from './story.js';

const BUILD_START = 309;
const FLOORS = 8;
const FLOOR_SECONDS = 3;
const LAUNCH = 326;
const IMPACT = 328;
const LAUNCH_X = 430;
const ARMOR_X = 1208;
const ARMOR_Y = 592;

export function moonAt(time) {
  const work = clamp((time - BUILD_START) / FLOOR_SECONDS, 0, FLOORS);
  return {
    landed: ease((time - MOON_START) / 6),
    floors: Math.floor(work),
    lift: work % 1,
    intruder: time >= 319 && time < 334,
    missile: time >= LAUNCH && time < IMPACT,
    impact: time >= IMPACT ? time - IMPACT : null,
  };
}

export function moonStatus(time) {
  const scene = moonAt(time);
  if (scene.floors === FLOORS) return '月球工程队 · 八层大楼完工';
  if (scene.impact !== null) return '捣蛋机器人翻了个跟头';
  if (scene.missile) return '飞船发射卡通导弹';
  if (scene.intruder) return '捣蛋机器人闯进工地';
  if (time < 309) return scene.landed < 1 ? '飞船正在登陆月球' : '飞船货舱 · 工程队准备开工';
  return `月球工程队 · 已建 ${scene.floors} / 8 层`;
}

function drawLandscape(time, ctx, {path, ellipse, glow, rect, star}) {
  const sky = ctx.createLinearGradient(0, 0, 0, 800);
  sky.addColorStop(0, '#080d27');
  sky.addColorStop(.55, '#1e2552');
  sky.addColorStop(1, '#343256');
  rect(-2000, -2000, 5500, 5000, sky);
  for (let i = 0; i < 100; i++) {
    const x = (i * 179.13 + 52) % 1440;
    const y = (i * 73.26 + 21) % 485;
    if (i % 14 === 0) star(x, y, 3.4 + Math.sin(time * 2 + i), '#e5e2ff');
    else ellipse(x, y, 1.3, 1.3, '#9eafdc');
  }
  glow(200, 165, 122, '#65b5ff45');
  ellipse(200, 165, 60, 60, '#61aaff', '#b7defb', 3);
  path([[153,134],[176,111],[198,118],[209,136],[188,141],[180,162],[160,156]], '#92dfc3');
  path([[209,159],[244,145],[260,159],[251,181],[229,186],[213,213],[198,195]], '#a2e9c5');
  path([[-60,556],[123,483],[240,510],[391,464],[501,469],[648,536],[799,509],
    [985,450],[1195,490],[1439,447],[1510,620],[-60,620]], '#534c77');
  path([[-60,598],[192,550],[402,583],[599,553],[853,585],[1060,532],
    [1260,560],[1510,532],[1510,880],[-60,880]], '#817e9f');
  path([[-20,718],[227,667],[521,718],[774,697],[1030,734],[1440,673],
    [1460,830],[-20,830]], '#6c6888');
  for (const [x, y, r] of [[113,638,44],[471,742,76],[878,729,50],[1354,679,61],[1080,612,24]]) {
    ellipse(x, y, r, r * .24, '#a09bb5');
    ellipse(x - 2, y - 3, r * .78, r * .17, '#5a5579');
  }
  for (let i = 0; i < 30; i++) {
    const x = (i * 173 + 30) % 1440, y = 601 + i * 67 % 187;
    ellipse(x, y, 2 + i % 6, 2, '#aaa6c4');
  }
}

function drawLander(time, ctx, {path, ellipse, line, rect, glow}, landed) {
  const x = 280 - (1 - landed) * 145;
  const y = 605 - (1 - landed) * 470;
  ellipse(280, 645, 158, 26, '#3a345b88');
  ctx.save();
  ctx.translate(x, y);
  if (landed < 1) {
    glow(14, 70, 86, '#ffbd6655');
    const flame = 94 - 67 * landed + 11 * Math.sin(time * 27);
    path([[-49,19],[58,19],[12,flame]], '#fa8d63');
    path([[-17,19],[27,19],[6,flame * .79]], '#ffeea3');
  }
  for (const side of [-1, 1]) {
    line(side * 64, -25, side * 121, 39, '#a8bce0', 15);
    rect(side * 121 - 25, 34, 50, 10, '#e5effe', 4);
  }
  path([[-160,-104],[-67,-139],[69,-139],[166,-92],[134,-21],
    [62,2],[-69,2],[-133,-24]], '#ecedf9', '#4a567a', 6);
  path([[-159,-104],[-128,-82],[155,-82],[166,-92],[134,-21],
    [62,2],[-69,2],[-133,-24]], '#a9b9d7');
  rect(-114, -115, 224, 67, '#26274f', 18);
  rect(-108, -109, 212, 55, '#49385d', 13);
  // The payload is drawn as brightly colored cartoon props in the cargo window.
  for (let i = 0; i < 12; i++) {
    const bx = -89 + i % 6 * 35, by = -93 + Math.floor(i / 6) * 23;
    line(bx, by - 7, bx + 6, by - 12, '#f9dd99', 2);
    ellipse(bx, by, 10, 9, ['#fa987d','#ffcb79','#c5a5ff'][i % 3], '#2b274e', 2);
    ellipse(bx - 3, by - 2, 2.6, 2.6, '#fff1ba');
  }
  rect(-34, -37, 68, 22, '#d6e3fa', 6);
  ellipse(-8, -26, 4, 4, '#7bf6cb');
  ellipse(8, -26, 4, 4, '#7bf6cb');
  ctx.restore();
}

function drawFloor(y, tools, isRoof = false) {
  const {path, rect, line} = tools;
  path([[698,y],[749,y-20],[1001,y-20],[954,y]], '#b9dcf4', '#35446b', 3);
  rect(698, y, 256, 39, '#5ca0c5');
  path([[954,y],[1001,y-20],[1001,y+19],[954,y+39]], '#3d5d91', '#35446b', 3);
  for (let i = 0; i < 6; i++) {
    rect(709 + i * 40, y + 8, 27, 20, isRoof ? '#fff0a6' : '#a9f4ea', 3);
  }
  line(699, y + 35, 955, y + 35, '#d7eff7', 4);
}

function drawConstruction(time, scene, {path, ellipse, rect, line, star}) {
  ellipse(840, 655, 205, 34, '#352d54a0');
  rect(672, 642, 355, 22, '#a6a9c8', 5);
  const deckY = floor => 606 - floor * 39;
  for (let floor = 0; floor < scene.floors; floor++) {
    drawFloor(deckY(floor), {path, rect, line}, floor === FLOORS - 1);
  }
  if (scene.floors === FLOORS) {
    const y = deckY(FLOORS - 1);
    line(791, y - 16, 791, y - 77, '#e3ecff', 6);
    path([[794,y-76],[864,y-73],[850,y-48],[794,y-53]], '#ffa18e');
    star(822, y - 64, 8, '#fff6b8');
  }
  if (time < 305) return;

  // The guide rails and trolley move the next module onto the stack.
  rect(543, 646, 115, 19, '#4a466d', 4);
  line(566, 647, 566, 223, '#ffcf77', 10);
  line(606, 647, 606, 223, '#ffcf77', 10);
  for (let y = 236; y < 630; y += 33) {
    line(566, y, 606, y + 27, '#bc8e60', 4);
    line(606, y, 566, y + 27, '#bc8e60', 4);
  }
  line(532, 218, 1000, 218, '#ffcf77', 11);
  line(600, 217, 830, 176, '#a89eb8', 4);
  line(829, 177, 988, 217, '#a89eb8', 4);
  const trolleyX = 659 + 161 * ease(scene.lift / .7);
  if (scene.floors < FLOORS && time >= BUILD_START) {
    const plankX = 538 + (698 - 538) * ease(scene.lift / .7);
    const lockedY = deckY(scene.floors);
    const liftY = lockedY - 70 * Math.sin(Math.PI * scene.lift);
    rect(trolleyX - 14, 210, 28, 18, '#d38562', 4);
    line(plankX + 125, 227, plankX + 125, liftY - 4, '#dce2f6', 3);
    rect(plankX, liftY, 245, 12, '#bad5ed', 4);
    line(plankX + 8, liftY + 4, plankX + 235, liftY + 4, '#ddf4ff', 2);
  }
  for (let i = 0; i < 6; i++) {
    const x = 405 + i * 118 + Math.sin(time * 1.6 + i) * 25;
    const y = 680 + i % 2 * 16;
    ellipse(x, y + 16, 28, 7, '#42395888');
    rect(x - 24, y - 6, 49, 21, '#4d688e', 8);
    ellipse(x, y - 8, 25, 13, '#a4e9c7', '#4b667b', 2);
    rect(x - 11, y - 4, 22, 10, '#293a57', 3);
    ellipse(x - 5, y, 2, 2, '#aaffdb');
    ellipse(x + 5, y, 2, 2, '#aaffdb');
    ellipse(x, y - 20, 15, 8, '#ffd17a');
    line(x - 18, y - 15, x + 18, y - 15, '#fbb869', 4);
  }
}

function drawIntruder(time, ctx, {path, ellipse, rect, line, star}, scene) {
  if (!scene.intruder) return;
  const entry = ease((time - 319) / 4);
  const spin = scene.impact === null ? 0 : ease(scene.impact / 1.7);
  const exit = ease((time - 330) / 3);
  const x = ARMOR_X + (1 - entry) * 310 + spin * 85 + exit * 340;
  const y = ARMOR_Y - Math.sin(spin * Math.PI) * 146;
  ellipse(x, 649, 66, 14, '#3a2a4880');
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin * Math.PI * 2);
  line(-37, 36, -49, 58, '#493757', 16);
  line(38, 36, 50, 57, '#493757', 16);
  const clawAngle = Math.sin(time * 4) * 12;
  line(-38, -10, -94, -13 + clawAngle, '#80558c', 20);
  line(-100, -13 + clawAngle, -114, -28 + clawAngle, '#eea3ad', 8);
  line(-100, -13 + clawAngle, -118, 1 + clawAngle, '#eea3ad', 8);
  rect(-51, -35, 102, 78, '#a35b9d', 18);
  path([[-29,-23],[29,-23],[39,4],[26,26],[-24,26],[-38,4]], '#e9adbc', '#473758', 4);
  star(0, 0, 12, '#ffe39e');
  rect(-48, -81, 96, 50, '#9a619f', 13);
  rect(-32, -67, 64, 23, '#462851', 8);
  line(-23, -61, -8, -52, '#fff0a1', 6);
  line(8, -52, 23, -61, '#fff0a1', 6);
  ctx.restore();
}

function drawMissile(time, ctx, {path, ellipse, rect, glow, line, star}, scene) {
  if (scene.missile) {
    const p = clamp((time - LAUNCH) / (IMPACT - LAUNCH));
    const x = LAUNCH_X + (ARMOR_X - LAUNCH_X) * p;
    const y = 503 + (ARMOR_Y - 503) * p - 335 * Math.sin(Math.PI * p);
    const angle = Math.atan2((ARMOR_Y - 503) - 335 * Math.PI * Math.cos(Math.PI * p), ARMOR_X - LAUNCH_X);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    line(-92, 0, -19, 0, '#f7b77c9e', 14);
    path([[-29,-10],[-67,0],[-29,10]], '#ffa26d');
    rect(-38, -13, 73, 26, '#eae8fa', 12);
    path([[16,-13],[39,0],[16,13]], '#ff9784');
    ellipse(-9, 0, 6, 6, '#ad82db');
    ctx.restore();
  }
  if (scene.impact !== null && scene.impact < 1.4) {
    const p = scene.impact / 1.4;
    ctx.save();
    ctx.globalAlpha = 1 - p;
    glow(ARMOR_X, ARMOR_Y, 40 + 70 * p, '#ffb787');
    ellipse(ARMOR_X, ARMOR_Y, 10 + 72 * p, 10 + 72 * p, null, '#fff1aa', 5);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      star(ARMOR_X + Math.cos(a) * (25+110*p), ARMOR_Y + Math.sin(a) * (25+110*p),
        8 + i % 3 * 3, i % 2 ? '#ffe79c' : '#fba0c8');
    }
    ctx.restore();
  }
}

export function drawMoon(time, ctx, tools) {
  const scene = moonAt(time);
  drawLandscape(time, ctx, tools);
  drawLander(time, ctx, tools, scene.landed);
  drawConstruction(time, scene, tools);
  drawIntruder(time, ctx, tools, scene);
  drawMissile(time, ctx, tools, scene);
}
