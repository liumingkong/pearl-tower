import {clamp, ease} from './story.js';

export const CAT_START = 214;
export const CAT_END = 238;
const SWAT_TIME = 225;
const LANDING = 227;
const ROBOT_ID = 10;
const CONTACT = {x: 427, y: 657};
const GRASS = {x: 585, y: 714};

export function catAt(time) {
  const elapsed = time - CAT_START;
  const active = time >= CAT_START && time < CAT_END;
  const leaving = time >= 232;
  const moving = elapsed < 4 || leaving;
  const travel = leaving ? 1 - ease((time - 232) / 5) : ease(elapsed / 4);
  const swipe = ease((time - 224.55) / .45) * (1 - ease((time - SWAT_TIME) / .55));
  return {
    active, leaving, moving, swipe,
    x: -174 + travel * 483,
    y: 672 - (moving ? Math.abs(Math.sin(elapsed * 8)) * 7 : 0),
  };
}

export function catRobotAt(unit, time) {
  if (unit.id !== ROBOT_ID || time < 222 || time >= CAT_END) return unit;

  if (time < SWAT_TIME) {
    const p = ease((time - 222) / 3);
    return {...unit, x: unit.x + (CONTACT.x - unit.x) * p, y: unit.y + (CONTACT.y - unit.y) * p};
  }
  if (time < LANDING) {
    const p = (time - SWAT_TIME) / (LANDING - SWAT_TIME);
    return {...unit, x: CONTACT.x + (GRASS.x - CONTACT.x) * p,
      y: CONTACT.y + (GRASS.y - CONTACT.y) * p - 630 * p * (1 - p),
      rotation: 2 * Math.PI * p};
  }

  const returnToGroup = ease((time - 229) / 4);
  const bounce = 1 - clamp((time - LANDING) / .65);
  return {...unit, x: GRASS.x + (unit.x - GRASS.x) * returnToGroup,
    y: GRASS.y + (unit.y - GRASS.y) * returnToGroup - 22 * Math.sin(Math.PI * bounce) * bounce};
}

export function drawCat(time, ctx, {ellipse, line, path, star}) {
  const pose = catAt(time);
  if (!pose.active) return;
  const elapsed = time - CAT_START;
  const orange = '#e9a365';
  const outline = '#654054';
  const cream = '#ffdfb3';

  ellipse(pose.x - 28, 680, 138, 17, '#10192a64');
  ctx.save();
  ctx.translate(pose.x, pose.y);
  ctx.scale(pose.leaving ? -1 : 1, 1);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-84, -54);
  ctx.bezierCurveTo(-142, -39, -187, -73, -156, -122 + 10 * Math.sin(elapsed * 3));
  ctx.strokeStyle = outline;
  ctx.lineWidth = 24;
  ctx.stroke();
  ctx.strokeStyle = '#cb7954';
  ctx.lineWidth = 17;
  ctx.stroke();
  ctx.restore();

  const stride = pose.moving ? 24 * Math.sin(elapsed * 8) : 0;
  ellipse(-84 - stride, -5, 30, 13, '#bd7252', outline, 3);
  ellipse(31 + stride, -5, 31, 13, '#bd7252', outline, 3);
  ellipse(-37, -52, 97, 55, orange, outline, 4);
  ellipse(-23, -26, 67, 28, '#fbc286');
  ellipse(-80 + stride, 0, 31, 15, cream, outline, 3);
  ellipse(26 - stride, 0, 28, 15, cream, outline, 3);

  const headY = -104 + Math.sin(elapsed * 2) * 3;
  ctx.save();
  ctx.translate(34, headY);
  path([[-58,-30],[-65,-98],[-19,-61],[21,-61],[62,-98],[66,-24]], orange, outline, 4);
  path([[-54,-45],[-57,-80],[-33,-58]], '#eb9a9c');
  path([[39,-57],[57,-80],[59,-43]], '#eb9a9c');
  ellipse(0, -10, 73, 56, orange, outline, 4);
  for (const x of [-14, 3, 20]) line(x,-60,x+4,-47,'#b7654f',5);
  for (const sign of [-1, 1]) {
    const x = sign * 26;
    if (Math.cos(elapsed * 1.7) > .985) line(x-11,-15,x+10,-15,outline,4);
    else {
      ellipse(x,-17,17,21,'#fff4ce',outline,2);
      ellipse(x+6,-22+8*pose.swipe,8,13,'#356154');
      ellipse(x+8,-27+8*pose.swipe,3,4,'#fff8df');
    }
    ellipse(sign*49,9,17,10,'#f29e96');
    for (const n of [-1, 1]) line(sign*52,11+n*4,sign*86,11+n*10,'#ffe6c5',2);
  }
  ellipse(0,18,29,18,cream);
  path([[-8,10],[8,10],[0,19]], '#9c5068');
  line(0,18,0,24,outline,2);
  line(-9,27,0,24,outline,2);
  line(0,24,9,27,outline,2);
  ctx.restore();

  const pawX = 54 + pose.swipe * 64;
  const pawY = -6 - pose.swipe * 21;
  line(34,-40,pawX,pawY,'#654054',30);
  line(34,-40,pawX,pawY,orange,24);
  ellipse(pawX,pawY,21,16,cream,outline,3);
  ctx.restore();

  const impact = time - SWAT_TIME;
  if (impact >= 0 && impact < .55) {
    ctx.save();
    ctx.globalAlpha = 1 - impact / .55;
    star(CONTACT.x + 17, CONTACT.y - 28, 28 + impact * 55, '#ffe59c');
    star(CONTACT.x + 70, CONTACT.y - 62, 11, '#ffc4a7');
    ctx.restore();
  }
  const landed = time - LANDING;
  if (landed >= 0 && landed < .8) {
    ctx.save();
    ctx.globalAlpha = (1 - landed / .8) * .55;
    for (const offset of [-1, 1]) ellipse(GRASS.x + offset * landed * 60, GRASS.y, 12 + landed * 23, 6, '#edce9c');
    ctx.restore();
  }
}
