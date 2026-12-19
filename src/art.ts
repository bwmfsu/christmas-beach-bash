import { beachRoadEnd, beachRoadY, roadLimits } from './roads';
type Context = CanvasRenderingContext2D;
type Shop = { name: string; x: number; y: number };
const ink = '#182634';
const gold = '#ffd37d';
const districts = ['#9e4a58', '#247d7d', '#8a633b', '#63598a'];
const lights = ['#ff8376', '#ffdc7c', '#8ef1ba', '#a6dfff'];

function box(c: Context, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}

function shape(c: Context, color: string, points: number[]) {
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let p = 2; p < points.length; p += 2) c.lineTo(points[p], points[p + 1]);
  c.closePath();
  c.fill();
}

function oval(c: Context, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}

function text(c: Context, value: string, x: number, y: number, size: number, color: string, width: number) {
  c.font = `bold ${size}px monospace`;
  c.fillStyle = color;
  c.textAlign = 'center';
  c.fillText(value, x, y, width);
}

function garland(c: Context, x: number, y: number, width: number, phase = 0) {
  c.strokeStyle = '#194a41';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(x, y);
  c.quadraticCurveTo(x + width / 2, y + 13, x + width, y);
  c.stroke();
  for (let j = 1; j < 12; j++) {
    const fraction = j / 12;
    const height = y + 26 * fraction * (1 - fraction);
    oval(c, x + width * fraction, height, 2, 2.5, lights[(j + phase) % lights.length]);
  }
}

function pine(c: Context, x: number, y: number, size: number, festive = false) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  oval(c, 5, 1, 15, 5, '#192e39');
  box(c, -2, -10, 4, 12, '#845942');
  for (let tier = 0; tier < 3; tier++) {
    const top = -42 + tier * 10;
    const w = 7 + tier * 4;
    shape(c, '#245841', [0, top, -w, top + 18, w, top + 18]);
    shape(c, '#4a9971', [0, top, -w, top + 18, 2, top + 16]);
    if (festive) oval(c, tier % 2 ? 4 : -4, top + 13, 2, 2, lights[tier]);
  }
  if (festive) oval(c, 0, -42, 3, 3, gold);
  c.restore();
}

function holidayLamp(c: Context, x: number, y: number) {
  oval(c, x + 3, y + 1, 7, 3, '#36574a');
  box(c, x - 1, y - 20, 3, 21, '#293f47');
  box(c, x - 4, y - 1, 9, 3, '#293f47');
  oval(c, x, y - 21, 8, 8, '#ad9d64');
  box(c, x - 4, y - 26, 8, 9, '#314750');
  box(c, x - 2, y - 24, 4, 5, '#ffe1a2');
  oval(c, x, y - 13, 5, 5, '#265843');
  oval(c, x, y - 13, 2, 2, '#293f47');
  box(c, x - 2, y - 10, 5, 2, '#bd5960');
}

function drawRoadBarrier(c: Context, x: number, y: number, vertical: boolean) {
  c.save();
  c.translate(x, y);
  if (vertical) c.rotate(Math.PI / 2);
  box(c, -38, -4, 76, 9, '#2a243e');
  for (let stripe = -35; stripe < 35; stripe += 10) {
    box(c, stripe, -2, 10, 5, (stripe + 35) % 20 ? '#e65b6c' : '#ffe7b2');
  }
  box(c, -34, -7, 5, 13, '#2a243e');
  box(c, 29, -7, 5, 13, '#2a243e');
  box(c, -33, -6, 3, 3, '#ffbd69');
  box(c, 30, -6, 3, 3, '#ffbd69');
  c.restore();
}

export function drawTown(c: Context, width: number, height: number, xs: number[], ys: number[], shops: Shop[], partySeed = 0) {
  box(c, 0, 0, width, height, '#50876b');
  for (let y = 0; y < height; y += 13) {
    for (let x = 0; x < 1640; x += 17) {
      const a = (x * 13 + y * 31) % 61;
      box(c, x + a % 9, y, 2 + a % 4, 2, a % 2 ? '#70a578' : '#3d6d60');
      if (a % 6 === 0) box(c, x + 7, y + 2, 2, 3, '#9bb780');
    }
  }
  for (let y = 0; y < height; y += 3) {
    const coast = 1848 + Math.round((Math.sin(y / 95) * 19 + Math.sin(y / 37) * 5) / 3) * 3;
    box(c, 1620 + Math.sin(y / 68) * 12, y, 400, 3, '#dfb77c');
    box(c, coast - 18, y, 20, 3, '#edcf98');
    box(c, coast, y, width - coast, 3, '#57c3bd');
    box(c, coast + 10, y, width - coast - 10, 3, '#328f9e');
    if (Math.floor(y / 3) % 13 < 7) box(c, coast + 2, y, 3, 3, '#d1f1d6');
    if (y % 33 === 0) {
      box(c, 1910 + Math.sin(y) * 23, y, 24, 2, '#76cdc6');
      box(c, 1660 + (y * 11) % 160, y, 4, 2, '#b58e60');
    }
  }
  const roadRows = [...ys, beachRoadY];
  const { left, right, top, bottom } = roadLimits(xs, ys);
  function road(x: number, y: number, w: number, h: number) {
    box(c, x - 6, y - 6, w + 12, h + 12, '#253f45');
    box(c, x - 4, y - 4, w + 8, h + 8, '#d6b38c');
    box(c, x, y, w, h, '#414663');
  }
  for (const x of xs) road(x - 44, top, 88, bottom - top);
  for (const y of roadRows) road(left, y - 44, (y === beachRoadY ? beachRoadEnd : right) - left, 88);
  road(1651, 1220, 98, beachRoadY - 1220);

  for (const x of xs) {
    for (let y = top; y < bottom - 10; y += 12) {
      if (roadRows.some(crossing => Math.abs(y - crossing) < 54)) continue;
      for (const edge of [x - 44, x + 40]) {
        box(c, edge - 1, y, 5, 3, '#f7ded1');
        box(c, edge + 1, y + 6, 2, 6, '#292f4c');
      }
      box(c, x + (y % 36) - 19, y + 4, 2, 2, '#586080');
      if ((y - top) % 36 === 0) box(c, x - 2, y, 4, 15, '#ffd277');
    }
  }
  for (const y of roadRows) {
    const end = y === beachRoadY ? beachRoadEnd : right;
    for (let x = left; x < end - 10; x += 12) {
      if (xs.some(crossing => Math.abs(x - crossing) < 55) || (y === beachRoadY && x >= 1644 && x < 1756)) continue;
      for (const edge of [y - 44, y + 40]) {
        box(c, x, edge - 1, 3, 5, '#f7ded1');
        box(c, x + 6, edge + 1, 6, 2, '#292f4c');
      }
      box(c, x + 5, y + (x % 36) - 19, 2, 2, '#586080');
      if ((x - left) % 36 === 0) box(c, x, y - 2, 15, 4, '#ffd277');
    }
    for (const x of xs) {
      for (let stripe = -28; stripe <= 28; stripe += 8) {
        box(c, x + stripe, y + 35, 5, 10, '#f7ded1');
        box(c, x + stripe, y - 45, 5, 10, '#f7ded1');
      }
    }
  }
  for (const x of xs) {
    drawRoadBarrier(c, x, top + 3, false);
    drawRoadBarrier(c, x, bottom - 3, false);
  }
  for (const y of roadRows) {
    drawRoadBarrier(c, left + 3, y, true);
    drawRoadBarrier(c, (y === beachRoadY ? beachRoadEnd : right) - 3, y, true);
  }
  shops.forEach((shop, i) => {
    const { x, y } = shop;
    const color = districts[Math.floor(i / 10)];
    const roofStyle = i % 3;
    const trim = lights[i % lights.length];
    const side = i % 2 ? 1 : -1;
    box(c, x - 47, y - 38, 94, 98, '#c59c84');
    for (let tile = -42; tile < 43; tile += 12) {
      box(c, x + tile, y + 51, 10, 2, '#edc7a5');
    }
    box(c, x - 42, y - 39, 90, 91, '#3a4f53');
    box(c, x + 37, y - 29, 12, 78, '#30374e');
    box(c, x - 45, y - 44, 90, 90, ink);
    box(c, x - 41, y - 42, 82, 77, color);
    const crown = roofStyle === 0 ? 39 : roofStyle === 1 ? 28 : 44;
    shape(c, '#232842', [x - 50,y - 15,x - crown,y - 49,x + crown,y - 49,x + 50,y - 15]);
    shape(c, color, [x - 46,y - 20,x - crown + 2,y - 45,x + crown - 2,y - 45,x + 46,y - 20]);
    for (let row = -42; row < -21; row += 6) {
      const span = crown - 5 + Math.floor((row + 42) / 2);
      box(c, x - span, y + row, span * 2, 2, '#24294281');
      for (let tile = -span + 4; tile < span - 4; tile += 8) {
        box(c, x + tile, y + row + 2, 3, 1, '#ffe5bd62');
      }
    }
    box(c, x - 42, y - 18, 84, 17, trim);
    box(c, x - 40, y - 16, 80, 13, '#292440');
    text(c, shop.name.toUpperCase(), x, y - 6, 9, '#fff0c8', 74);
    for (let j = 0; j < 10; j++) box(c, x - 40 + j * 8, y + 1, 8, 9, j % 2 ? trim : '#f3e3bc');
    box(c, x - 38, y + 11, 76, 3, '#263747');
    for (const windowX of [x - 35, x + 17]) {
      box(c, windowX, y + 17, 18, 17, '#203743');
      box(c, windowX + 2, y + 19, 14, 12, '#ffc986');
      shape(c, '#fff1c2', [windowX + 3, y + 30, windowX + 10, y + 19, windowX + 14, y + 19, windowX + 7, y + 31]);
    }
    box(c, x - 9, y + 16, 18, 29, ink);
    box(c, x - 6, y + 20, 12, 9, '#88e2cb');
    box(c, x - 6, y + 20, 3, 8, '#d8f6db');
    box(c, x - 9, y + 43, 18, 3, trim);
    box(c, x + 3, y + 32, 2, 2, gold);
    garland(c, x - 40, y - 44, 80);
    pine(c, x + side * 35, y + 84, .9, i % 3 === 0);
  });
  // Use the grassy corners above intersections so decorations move with the layout.
  ys.forEach((y, row) => {
    const x = xs[(row * 2 + 1) % xs.length];
    holidayLamp(c, x - 64, y - 59);
    if (row % 2 === 0) {
      holidayLamp(c, x + 64, y - 59);
      pine(c, x + 91, y - 60, .74, true);
    }
  });
  for (const { x, y, style } of grassDecorations(xs, ys, partySeed)) grassDecoration(c, x, y, style);
  drawSandcastle(c);
  drawEdgeParties(c, xs, ys, partySeed);
}

export function grassDecorations(xs: number[], ys: number[], seed: number) {
  const next = (count: number) => {
    seed = (Math.imul(seed, 214013) + 2531011) >>> 0;
    return Math.floor(seed / 2 ** 32 * count);
  };
  const decorations = [0, 1, 2, 3];
  for (let index = decorations.length - 1; index > 0; index--) {
    const swap = next(index + 1);
    [decorations[index], decorations[swap]] = [decorations[swap], decorations[index]];
  }
  const snowmanRow = next(ys.length);
  return ys.flatMap((road, row) => {
    const nextRoad = ys[row + 1] ?? beachRoadY;
    const column = next(xs.length - 1);
    const alternate = (column + 1 + next(xs.length - 2)) % (xs.length - 1);
    const y = Math.round((road + nextRoad) / 2) + 18;
    return [[column, decorations[row]], [alternate, row === snowmanRow ? 4 : next(4)]].map(([slot, style]) => ({
      x: Math.round((xs[slot] + xs[slot + 1]) / 2),
      y,
      style,
    }));
  });
}

function grassDecoration(c: Context, x: number, y: number, style: number) {
  shape(c, '#c3e3d5', [x-27,y-5,x-17,y-12,x+19,y-12,x+29,y-5,x+26,y+8,x-23,y+10]);
  box(c, x - 19, y + 4, 42, 3, '#edf3d9');
  if (style === 0 || style === 4) {
    oval(c, x, y - 4, 12, 10, '#fff5dd');
    oval(c, x, y - 17, 9, 8, '#fff5dd');
    oval(c, x, y - 29, 7, 7, '#fff5dd');
    box(c, x - 9, y - 35, 18, 3, '#3d3952');
    box(c, x - 5, y - 41, 10, 7, '#3d3952');
    box(c, x - 8, y - 23, 16, 3, '#d54764');
    box(c, x + 4, y - 22, 4, 8, '#d54764');
    box(c, x + 1, y - 28, 7, 2, '#f2a455');
    box(c, x - 3, y - 31, 2, 2, '#3d3952');
    box(c, x + 2, y - 31, 2, 2, '#3d3952');
    if (style === 4) {
      partyGuest(c, x - 19, y + 6, 0, true);
      partyGuest(c, x + 19, y + 6, 1, true);
      box(c, x - 14, y - 12, 7, 2, '#855345');
      oval(c, x + 12, y - 14, 4, 4, '#fff9e8');
      oval(c, x + 11, y - 15, 2, 2, '#fffdf3');
    }
  } else if (style === 1) {
    oval(c, x - 4, y - 11, 14, 8, '#aa6e52');
    box(c, x + 6, y - 21, 8, 14, '#aa6e52');
    box(c, x + 9, y - 26, 12, 8, '#d79a69');
    box(c, x + 20, y - 23, 3, 3, '#e95765');
    box(c, x + 15, y - 24, 2, 2, '#302942');
    for (const side of [-1, 1]) {
      box(c, x + side * 11 - 1, y - 7, 3, 10, '#78504a');
      box(c, x + 10 + side * 3, y - 33, 2, 9, '#78504a');
      box(c, x + 10 + side * 5, y - 32, 4, 2, '#78504a');
    }
    box(c, x + 7, y - 16, 7, 3, '#4f9977');
  } else if (style === 2) {
    for (const offset of [-10, 9]) {
      box(c, x + offset, y - 27, 6, 31, '#fff3d1');
      box(c, x + offset, y - 31, 14, 6, '#fff3d1');
      box(c, x + offset + 9, y - 26, 5, 6, '#fff3d1');
      for (let stripe = -26; stripe < 1; stripe += 7) {
        shape(c, '#d94e69', [x+offset,y+stripe,x+offset+6,y+stripe-3,x+offset+6,y+stripe,x+offset,y+stripe+3]);
      }
      box(c, x + offset + 4, y - 31, 3, 5, '#d94e69');
    }
    pixelSpark(c, x, y - 16, 3, '#ffda75');
  } else {
    partyGuest(c, x - 15, y + 1, 1, true);
    partyGuest(c, x + 15, y + 3, 2, true);
    box(c, x - 3, y - 18, 4, 4, '#fff7db');
    box(c, x + 2, y - 13, 3, 3, '#fff7db');
    oval(c, x - 4, y + 1, 6, 3, '#fff7db');
  }
}

function drawEdgeParties(c: Context, xs: number[], ys: number[], seed: number) {
  const { left, right, top, bottom } = roadLimits(xs, ys);
  const rows = ys.slice(0, -1);
  const edges = [
    xs.map(x => [x, top - 17]),
    xs.map(x => [x, bottom + 50]),
    rows.map(y => [left - 45, y + 5]),
    rows.map(y => [right + 45, y + 5]),
  ];
  // Keep the layout stable if the cached map needs to be redrawn.
  const next = (count: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor(seed / 2 ** 32 * count);
  };
  const activities = [0, 1, 2, 3];
  for (const edge of edges) {
    const first = next(edge.length);
    const second = (first + 1 + next(edge.length - 1)) % edge.length;
    for (const index of [first, second]) {
      const [x, y] = edge[index];
      const activity = activities.length ? activities.splice(next(activities.length), 1)[0] : next(4);
      holidayParty(c, x, y, activity, next(4));
    }
  }
}

function partyGuest(c: Context, x: number, y: number, look: number, dancing: boolean) {
  const coat = ['#db4d73', '#39be91', '#6e75c6', '#dd9a55'][look % 4];
  const skin = ['#ffca9f', '#a56751', '#df9170', '#f4ba8c'][look % 4];
  oval(c, x + 1, y + 1, 8, 3, '#24243c65');
  box(c, x - 5, y - 13, 10, 11, '#28243d');
  box(c, x - 4, y - 12, 8, 7, coat);
  box(c, x - 4, y - 3, 3, 4, '#242139');
  box(c, x + 2, y - 3, 3, 4, '#242139');
  box(c, x - 4, y - 21, 8, 8, '#30263c');
  box(c, x - 3, y - 19, 6, 5, skin);
  box(c, x - 3, y - 23, 7, 4, '#e55468');
  box(c, x - 5, y - 21, 10, 2, '#fff0c4');
  box(c, x + 3, y - 25, 3, 3, '#fff0c4');
  box(c, x - 7, y - (dancing ? 16 : 10), 3, 4, skin);
  box(c, x + 5, y - (dancing ? 16 : 10), 3, 4, skin);
}

function holidayParty(c: Context, x: number, y: number, activity: number, look: number) {
  oval(c, x, y + 1, 28, 14, '#294c4a');
  oval(c, x, y - 1, 25, 11, '#426a63');
  if (activity === 0) {
    // A choir around a small lantern.
    box(c, x - 4, y - 29, 8, 8, '#433044');
    box(c, x - 2, y - 27, 4, 4, '#ffd57d');
    box(c, x - 1, y - 22, 2, 18, '#623b48');
    pixelSpark(c, x + 20, y - 25, 3, '#ffdf88');
  } else if (activity === 1) {
    box(c, x - 11, y - 18, 22, 14, '#86564c');
    box(c, x - 12, y - 19, 24, 4, '#ffe2a7');
    for (const cup of [-7, 1, 7]) {
      box(c, x + cup, y - 22, 3, 4, '#fff6d4');
      box(c, x + cup, y - 25, 2, 2, '#dbf4e4');
    }
  } else if (activity === 2) {
    pine(c, x, y - 5, .83, true);
    present(c, x - 9, y - 6, '#ee6382', .68);
    present(c, x + 3, y - 4, '#6bcab3', .7);
  } else {
    box(c, x - 10, y - 11, 20, 9, '#28243d');
    box(c, x - 8, y - 9, 16, 2, '#e87091');
    for (const side of [-1, 1]) {
      oval(c, x + side * 5, y - 5, 2, 2, '#8ee3c5');
      pixelSpark(c, x + side * 11, y - 23, 3, '#ffe789');
    }
  }
  partyGuest(c, x - 18, y + 3, look, activity === 3);
  partyGuest(c, x + 18, y + 4, look + 1, activity === 3);
  partyGuest(c, x + 2, y + 11, look + 2, activity === 3);
}

function drawSandcastle(c: Context) {
  oval(c, 1730, 1215, 116, 11, '#ae8158');
  box(c, 1642, 1135, 176, 86, '#91653e');
  box(c, 1648, 1140, 164, 75, '#d89f5f');
  for (let x = 1674; x < 1790; x += 17) box(c, x, 1128, 11, 11, '#efc684');

  for (const x of [1659, 1801]) {
    box(c, x - 16, 1107, 32, 108, '#a56d49');
    box(c, x - 14, 1107, 23, 103, '#efc684');
    for (let y = 1124; y < 1208; y += 12) {
      box(c, x - 14, y, 23, 1, '#cf9860');
      box(c, x + (y % 24 ? 2 : -8), y, 1, 11, '#cf9860');
    }
    for (let t = -18; t < 18; t += 12) box(c, x + t, 1099, 10, 12, '#efc684');
    box(c, x - 20, 1110, 40, 4, '#f5d69b');
    box(c, x - 1, 1076, 2, 24, '#76503e');
    shape(c, '#b93753', [x + 1, 1077, x + 24, 1085, x + 1, 1093]);
    shape(c, '#f8e8b9', [x + 1, 1082, x + 15, 1085, x + 1, 1088]);
    garland(c, x - 17, 1114, 34, x === 1659 ? 0 : 2);
    oval(c, x, 1144, 10, 11, '#2b604b');
    oval(c, x, 1144, 5, 6, '#d09a60');
    shape(c, '#c74860', [x - 8,1150,x,1153,x + 8,1150,x + 7,1157,x,1154,x - 7,1157]);
  }

  // Candy-cane posts flank the illuminated theater marquee.
  for (const x of [1674, 1780]) {
    box(c, x, 1155, 6, 59, '#fff0c9');
    box(c, x, 1153, 12, 5, '#fff0c9');
    box(c, x + 8, 1157, 4, 5, '#fff0c9');
    for (let y = 1163; y < 1211; y += 9) {
      shape(c, '#c94b60', [x,y,x+6,y-3,x+6,y+1,x,y+4]);
    }
  }
  box(c, 1681, 1160, 98, 54, '#4a293b');
  box(c, 1684, 1163, 92, 48, '#233840');
  for (let x = 1685; x < 1777; x += 7) {
    box(c, x, 1163, 2, 2, lights[(x - 1685) / 7 % 4]);
    box(c, x, 1209, 2, 2, lights[((x - 1685) / 7 + 2) % 4]);
  }
  for (const [label, y] of [['CHRISTMAS', 1173], ['SANDCASTLE', 1190]] as const) {
    const scale = 1.3;
    c.save();
    c.translate(1730 - (label.length * 6 - 1) * scale / 2, y);
    c.scale(scale, scale);
    c.translate(1, 1);
    drawPixelText(c, label, '#b54476');
    c.translate(-1, -1);
    drawPixelText(c, label, '#ffe6a4');
    c.restore();
  }

  garland(c, 1679, 1142, 102);
  shape(c, '#996741', [1704,1135,1729,1103,1756,1135]);
  shape(c, '#be5261', [1707,1132,1729,1107,1752,1132]);
  shape(c, '#ffe38e', [1730,1099,1733,1106,1741,1107,1735,1112,1737,1120,1730,1116,1723,1120,1725,1112,1719,1107,1727,1106]);
  oval(c, 1730, 1109, 2, 2, '#fff9d9');

  pine(c, 1628, 1212, 1.08, true);
  pine(c, 1833, 1213, 1.2, true);
  present(c, 1621, 1212, '#b95761', .85);
  present(c, 1636, 1214, '#70b8a0', .65);
  present(c, 1819, 1209, '#468f79', .85);
  present(c, 1836, 1214, '#c94b60', .9);

}

export function drawVan(c: Context, elapsed: number, cargo: Set<number>, options = { clear: true }) {
  if (options.clear) c.clearRect(0, 0, 52, 76);
  oval(c, 28, 43, 22, 31, '#263b48');
  for (const x of [4, 42]) for (const y of [19, 51]) {
    box(c, x, y, 6, 12, '#172334');
    box(c, x + 2, y + 2, 3, 7, '#465565');
  }
  shape(c, ink, [11, 7, 41, 7, 46, 17, 46, 64, 39, 70, 13, 70, 6, 64, 6, 17]);
  shape(c, '#b83750', [12, 9, 40, 9, 43, 18, 43, 63, 38, 67, 14, 67, 9, 63, 9, 18]);
  box(c, 11, 19, 3, 44, '#f27978');
  box(c, 38, 20, 4, 43, '#862844');
  box(c, 14, 12, 24, 5, '#ec6a71');
  box(c, 11, 10, 6, 3, '#fff4b5');
  box(c, 35, 10, 6, 3, '#fff4b5');
  shape(c, '#243c53', [13, 20, 39, 20, 36, 30, 16, 30]);
  shape(c, '#78c4c8', [15, 22, 37, 22, 34, 28, 18, 28]);
  shape(c, '#d7f3d8', [17, 23, 29, 23, 24, 27, 19, 27]);
  box(c, 11, 32, 30, 29, '#275a50');
  for (let row = 0; row < 4; row++) for (let col = 0; col < 4; col++) {
    box(c, 14 + col * 6, 34 + row * 6, 6, 6, (row + col) % 2 ? '#ede1ba' : '#203e46');
  }
  shape(c, '#e6ac66', [26, 34, 21, 49, 27, 47, 24, 57, 34, 43, 28, 44, 32, 34]);
  for (const x of [11, 39]) for (let b = 0; b < 6; b++) {
    const phase = Math.floor(elapsed / 170);
    const active = (phase + b + x) % 4 !== 0;
    box(c, x, 31 + b * 5, 3, 3, active ? lights[b % 4] : '#864c58');
  }
  box(c, 17, 63, 18, 4, '#e9c792');
  box(c, 10, 62, 5, 4, '#ff957e');
  box(c, 37, 62, 5, 4, '#ff957e');
  cargo.forEach(i => present(c, 15 + i % 3 * 8, 48 + Math.floor(i / 3) * 5, lights[i % 4], .55));
}

const menuGlyphs: Record<string, readonly number[]> = {
  A: [14,17,17,31,17,17,17],
  B: [30,17,17,30,17,17,30],
  C: [15,16,16,16,16,16,15],
  D: [30,17,17,17,17,17,30],
  E: [31,16,16,30,16,16,31],
  G: [14,17,16,23,17,17,14],
  H: [17,17,17,31,17,17,17],
  I: [31,4,4,4,4,4,31],
  K: [17,18,20,24,20,18,17],
  L: [16,16,16,16,16,16,31],
  M: [17,27,21,21,17,17,17],
  N: [17,25,21,19,17,17,17],
  O: [14,17,17,17,17,17,14],
  P: [30,17,17,30,16,16,16],
  R: [30,17,17,30,20,18,17],
  S: [15,16,16,14,1,1,30],
  T: [31,4,4,4,4,4,4],
  U: [17,17,17,17,17,17,14],
};

export function drawPixelText(c: Context, name: string, color = '#ffe0a0') {
  for (const [index, letter] of [...name.toUpperCase()].entries()) {
    menuGlyphs[letter]?.forEach((row, y) => {
      for (let x = 0; x < 5; x++) {
        if (row & (16 >> x)) box(c, index * 6 + x, y, 1, 1, color);
      }
    });
  }
}

export function drawTitleArt(c: Context) {
  box(c, 0, 0, 176, 100, '#31284f');
  box(c, 0, 21, 176, 22, '#613b70');
  box(c, 0, 43, 176, 20, '#a44c76');
  oval(c, 119, 43, 26, 25, '#ffe194');
  box(c, 95, 43, 48, 3, '#ffae7c');
  box(c, 99, 51, 41, 3, '#ffae7c');
  box(c, 0, 57, 176, 27, '#347c91');
  for (let wave = 0; wave < 12; wave++) {
    box(c, wave * 29 % 155, 59 + wave * 2, 14 + wave % 3 * 5, 1, '#8be3cb');
  }
  shape(c, '#f8cd92', [0,70,38,74,65,82,118,83,176,73,176,100,0,100]);
  shape(c, '#23233d', [0,84,46,86,125,100,0,100]);
  box(c, 4, 90, 33, 2, '#ffd283');
  box(c, 46, 94, 27, 2, '#ffd283');
  pine(c, 155, 88, 1.16, true);
  present(c, 141, 88, '#e85c7e', .85);
  present(c, 157, 91, '#52cdb0', .8);
  for (const [x, y, size] of [[19, 21, 3], [43, 14, 2], [69, 37, 3], [152, 20, 2]]) {
    pixelSpark(c, x, y, size, '#fff0b9');
  }
  c.save();
  c.translate(64, 70);
  c.rotate(1.78);
  c.scale(.8, .8);
  c.translate(-26, -38);
  drawVan(c, 0, new Set(), { clear: false });
  c.restore();
}

export function drawTitleHunt(c: Context) {
  c.save();
  c.scale(2, 2);
  box(c, 0, 0, 192, 88, '#252345');
  box(c, 0, 14, 192, 10, '#524368');
  box(c, 0, 24, 192, 12, '#a15276');
  box(c, 0, 36, 192, 26, '#3c8797');
  box(c, 0, 37, 192, 2, '#93d9bd');
  for (let wave = 0; wave < 13; wave++) {
    box(c, wave * 29 % 178, 41 + wave % 5 * 3, 7 + wave % 3 * 4, 1, '#93d9bd');
  }
  for (let y = 56; y < 88; y += 8) {
    for (let x = 0; x < 192; x += 8) {
      box(c, x, y, 8, 8, (x + y) % 16 === 0 ? '#72526a' : '#8f6778');
      box(c, x + 2, y + 1, 3, 1, '#ac7b83');
    }
  }
  box(c, 13, 23, 82, 48, '#211c36');
  box(c, 17, 29, 73, 37, '#963e68');
  box(c, 20, 31, 65, 30, '#db647e');
  box(c, 11, 25, 86, 8, '#e58278');
  box(c, 16, 19, 77, 7, '#c44e70');
  box(c, 24, 16, 61, 4, '#f79d88');
  for (let x = 14; x < 96; x += 6) box(c, x, 30, 3, 3, lights[Math.floor(x / 6) % 4]);
  box(c, 28, 34, 53, 11, '#29213d');
  text(c, 'MUSIC SHOP', 54, 42, 7, '#ffe0a0', 46);
  for (const x of [22, 70]) {
    box(c, x, 49, 13, 11, '#38233f');
    box(c, x + 2, 51, 9, 7, '#7dd9b8');
    box(c, x + 3, 51, 2, 4, '#edf2c7');
  }
  box(c, 47, 48, 15, 18, '#38233f');
  box(c, 49, 50, 10, 7, '#efc07a');
  box(c, 57, 60, 2, 2, '#efc07a');

  // Stepped neon framing around the guitar, like an arcade item pickup.
  for (let ring = 0; ring < 3; ring++) {
    const x = 111 + ring * 4;
    const y = 19 + ring * 4;
    const w = 65 - ring * 8;
    const h = 57 - ring * 8;
    const tone = ['#36294f', '#684371', '#d96187'][ring];
    box(c, x + 6, y, w - 12, h, tone);
    box(c, x, y + 6, w, h - 12, tone);
  }
  box(c, 126, 62, 33, 12, '#a84068');
  box(c, 140, 62, 5, 12, '#ffdb83');
  box(c, 124, 60, 37, 3, '#f4788b');
  display(c, 'guitar', 144, 49, '#ff9b76');
  pixelSpark(c, 120, 31, 4, '#ffe495');
  pixelSpark(c, 164, 38, 5, '#a6f5c7');
  pixelSpark(c, 168, 57, 3, '#ffb797');
  present(c, 99, 68, '#67c9aa', .75);
  present(c, 176, 70, '#e95779', .75);
  c.restore();
}

function present(c: Context, x: number, y: number, color: string, scale = 1) {
  box(c, x, y, 13 * scale, 10 * scale, color);
  box(c, x + 5 * scale, y - 2 * scale, 3 * scale, 12 * scale, '#fff0bc');
  box(c, x - scale, y, 15 * scale, 2 * scale, '#fff0bc');
}

const roomStyles = [
  ['#bb8190', '#986577', '#cb9a72'], // downtown
  ['#63a9a7', '#487f83', '#d7a776'], // beachfront
  ['#b9a471', '#938052', '#c6966b'], // neighborhood
  ['#8494b8', '#657898', '#c09578'], // marina
];

const roomDisplays = [
  'record','cup','pizza','mirror','book','shirt','letter','present','guitar','bread',
  'board','cone','arcade','club','fish','shell','float','jukebox','chair','snack',
  'dog','float','slide','produce','washer','tool','pump','truck','desk','flower',
  'bed','boat','boat','fish','beacon','board','present','screen','flower','toy',
];

function display(c: Context, kind: string, x: number, y: number, color: string) {
  c.save();
  c.translate(x, y);
  switch (kind) {
    case 'record':
      box(c, -13, -13, 26, 26, color);
      oval(c, 0, 0, 10, 10, '#29263e');
      oval(c, 0, 0, 4, 4, '#735679');
      oval(c, 0, 0, 1.5, 1.5, gold);
      break;
    case 'guitar':
      c.rotate(.45);
      box(c, -2, -21, 4, 24, '#daa96f');
      box(c, -4, -22, 8, 6, '#eed8aa');
      oval(c, 0, 8, 9, 10, color);
      oval(c, 0, 5, 4, 5, '#633f56');
      box(c, -1, -16, 2, 26, '#fff0bc');
      box(c, -4, 10, 8, 2, ink);
      break;
    case 'pizza':
      oval(c, 0, 3, 14, 11, '#e1a158');
      oval(c, 0, 2, 11, 8, '#ffcf72');
      for (const [px, py] of [[-5, 2], [1, -2], [5, 5]]) oval(c, px, py, 2, 2, '#be4b56');
      break;
    case 'arcade':
    case 'jukebox':
      oval(c, 0, -7, 12, 11, color);
      box(c, -12, -7, 24, 24, color);
      box(c, -8, -10, 16, 12, ink);
      box(c, -6, -8, 12, 7, '#88dcd0');
      box(c, -7, 7, 14, 7, '#473755');
      for (let slot = -5; slot <= 5; slot += 4) box(c, slot, 8, 2, 5, gold);
      break;
    case 'book':
      for (let j = 0; j < 4; j++) {
        box(c, -13 + 7 * j, -14 + j % 2 * 5, 6, 27 - j % 2 * 5, lights[j]);
        box(c, -12 + j * 7, 7, 4, 2, '#463546');
      }
      break;
    case 'board':
      c.rotate(.24);
      oval(c, 0, 0, 6, 20, color);
      box(c, -1, -17, 2, 34, '#fff0bc');
      break;
    case 'present':
    case 'toy':
      present(c, -11, -7, color, 1.6);
      break;
    case 'boat':
    case 'fish':
      shape(c, color, [-16, 3, 16, 3, 9, 12, -9, 12]);
      shape(c, '#f9e4b0', [0, -17, 0, 1, 12, 1]);
      box(c, -2, -17, 2, 20, '#6f4d48');
      if (kind === 'fish') {
        box(c, -17, -19, 34, 34, '#335263');
        oval(c, 1, 0, 10, 6, color);
        shape(c, color, [-6, 0, -13, -6, -13, 6]);
        box(c, 6, -2, 2, 2, ink);
      }
      break;
    case 'cup':
    case 'cone':
      shape(c, '#c08c67', [-9, -3, 9, -3, kind === 'cone' ? 0 : 6, 14, kind === 'cone' ? 0 : -6, 14]);
      oval(c, 0, -6, 10, 7, color);
      break;
    case 'flower':
    case 'produce':
      box(c, -1, -8, 2, 17, '#86ae70');
      oval(c, 0, -10, 7, 7, color);
      oval(c, 0, -10, 3, 3, gold);
      shape(c, '#c48069', [-9, 3, 9, 3, 6, 14, -6, 14]);
      break;
    case 'mirror':
    case 'float':
    case 'shell':
    case 'washer':
      oval(c, 0, 0, 13, 13, color);
      oval(c, 0, 0, 8, 8, '#496075');
      shape(c, '#a6d9d4', [-5, 3, 1, -6, 5, -5, -1, 4]);
      break;
    case 'shirt':
      shape(c, color, [-7,-13,7,-13,15,-7,10,1,7,-1,7,14,-7,14,-7,-1,-10,1,-15,-7]);
      break;
    case 'letter':
      box(c, -14, -9, 28, 20, '#f5deb4');
      shape(c, '#c69b78', [-14,-9,14,-9,0,3]);
      oval(c, 0, 2, 3, 3, '#b74859');
      break;
    default:
      box(c, -13, -10, 26, 22, '#333147');
      box(c, -11, -8, 22, 17, color);
      text(c, kind.toUpperCase(), 0, 3, 6, ink, 19);
  }
  c.restore();
}

const portrait = [
  '.....hhhhhh.....',
  '...hhhhhhhhhh...',
  '..hHHhhhhhhhhh..',
  '..hhhhhhhhsShh..',
  '..hhhSSSSSSShh..',
  '..hhSSSSSSSSsh..',
  '.sSSSeSSeSSSss..',
  '.sSSSSSSSSSSss..',
  '..hsSSmSSSSsh...',
  '...hssSSSssh....',
  '....hhsssSh.....',
  '...oooSSooGo....',
  '..oJJJoJJDooo...',
  '.oJjJJoJJDDJoo..',
  'oJJJJJoJJJDDJoo.',
  'oJDDJJoJJDDJJDo.',
  'oJDDJJoJJDDJJDo.',
  'oooooooooooooooo',
];

function person(c: Context, x: number, y: number, i: number, elapsed = 0, talking = false) {
  const skins = [
    ['#ffca9f', '#cc8064'], ['#c68966', '#87513f'], ['#e3a780', '#a45b51'],
    ['#ffddbb', '#d68c76'], ['#ac755c', '#714737'],
  ];
  const coats = [
    ['#f75c7a', '#a22d60'], ['#36cfa7', '#237775'],
    ['#799ef4', '#4f579d'], ['#ffc063', '#ab634c'],
  ];
  const [skin, skinShade] = skins[i % skins.length];
  const [coat, coatShade] = coats[Math.floor(i / 2) % coats.length];
  const hair = ['#422c42', '#25243a', '#893d49', '#553d65'][i % 4];
  const palette: Record<string, string> = {
    h: hair, H: '#d58577', S: skin, s: skinShade, e: '#222037', m: '#85394d',
    o: '#211f36', J: coat, j: '#fff0c4', D: coatShade, G: '#ffc967',
  };

  c.save();
  c.translate(x, y);
  oval(c, 2, 24, 30, 6, '#27244060');
  portrait.forEach((row, rowIndex) => {
    for (let col = 0; col < row.length; col++) {
      const color = palette[row[col]];
      if (color) box(c, -28 + col * 3.5, -32 + rowIndex * 3, 4, 3, color);
    }
  });
  // Readable facial features and large expressions at the cutscene scale.
  const blink = elapsed % 3200 > 3060;
  for (const eye of [-12, 2]) {
    box(c, eye, -15, 9, 7, skin);
    box(c, eye - 1, -18, 9, 2, hair);
    if (blink) {
      box(c, eye + 1, -11, 7, 2, hair);
    } else {
      box(c, eye, -14, 8, 5, '#ffead0');
      box(c, eye + 3, -14, 3, 5, '#27213a');
      box(c, eye + 5, -14, 1, 1, '#fff9e8');
    }
  }
  box(c, -2, -13, 3, 7, skinShade);
  box(c, -5, -7, 7, 2, skinShade);
  box(c, -16, -7, 5, 2, '#e78e83');
  box(c, 11, -7, 5, 2, '#e78e83');
  box(c, -8, -5, 17, 6, skin);
  const mouth = talking ? Math.floor(elapsed / 85) % 4 : 0;
  box(c, -5, -3, 11, mouth === 0 ? 2 : 4 + mouth % 2, '#763647');
  box(c, -3, -3, 7, mouth === 0 ? 1 : 2, '#ffe5bd');
  if (i % 4 === 2) {
    box(c, -17, -16, 13, 2, '#503a47');
    box(c, 1, -16, 13, 2, '#503a47');
    box(c, -4, -14, 5, 1, '#503a47');
  }
  if (i % 3 === 0) {
    box(c, -20, -39, 33, 10, '#261e38');
    box(c, -14, -46, 26, 12, '#d43354');
    box(c, -10, -48, 17, 6, '#ff6176');
    box(c, 10, -41, 12, 8, '#a62754');
    box(c, 18, -37, 7, 7, '#fff0ce');
    box(c, -19, -35, 35, 5, '#fff0ce');
    box(c, -15, -31, 29, 3, '#d2a6a3');
  } else if (i % 3 === 1) {
    for (const side of [-1, 1]) {
      box(c, side * 16 - 2, -44, 4, 15, '#a6684b');
      box(c, side * 20 - 2, -43, 4, 6, '#e4ac67');
      box(c, side * 18 - 2, -40, 4, 4, '#e4ac67');
    }
  } else {
    box(c, -18, -37, 35, 9, coatShade);
    box(c, -15, -38, 29, 5, coat);
    box(c, 7, -37, 4, 4, gold);
  }
  c.restore();
}

function pixelSpark(c: Context, x: number, y: number, size: number, color: string) {
  const left = Math.round(x);
  const top = Math.round(y);
  box(c, left - size, top, size * 2 + 1, 1, color);
  box(c, left, top - size, 1, size * 2 + 1, color);
  box(c, left - 1, top - 1, 3, 3, color);
}

function drawMagicJukebox(c: Context, elapsed: number, playing: boolean) {
  const x = 78;
  const pulse = Math.floor(elapsed / (playing ? 140 : 330));
  const glow = playing ? '#ff9db533' : '#82dbdd24';
  oval(c, x, 145, 66, 15, '#23223b');
  oval(c, x, 88, 64, 64, glow);
  oval(c, x, 87, 56, 57, '#81ebcd22');
  oval(c, x, 75, 49, 49, '#211e35');
  box(c, x - 49, 75, 98, 72, '#211e35');
  oval(c, x, 73, 44, 43, '#a65160');
  box(c, x - 44, 73, 88, 68, '#864661');
  oval(c, x, 73, 39, 38, '#ffc789');
  box(c, x - 39, 73, 78, 64, '#ffc789');
  oval(c, x, 73, 35, 34, '#f27db2');
  box(c, x - 35, 73, 70, 59, '#f27db2');
  oval(c, x, 73, 30, 28, '#87efdb');
  box(c, x - 30, 73, 60, 21, '#87efdb');
  oval(c, x, 73, 26, 24, '#243b64');
  box(c, x - 26, 73, 52, 17, '#243b64');

  // A floating record behind the glass, suspended over a small beam of light.
  const float = Math.sin(elapsed / (playing ? 170 : 310)) * 3;
  shape(c, '#a6f3de50', [x - 8, 86, x - 20, 61, x + 20, 61, x + 8, 86]);
  oval(c, x, 84, 19, 4, '#8eddd0');
  c.save();
  c.translate(x, 70 + float);
  c.rotate(-.18 + Math.sin(elapsed / 375) * .13);
  oval(c, 0, 0, 19, 11, '#14223a');
  oval(c, 0, 0, 16, 8, '#5162a0');
  oval(c, 0, 0, 13, 6, '#27385e');
  oval(c, 0, 0, 6, 3.5, '#f2a0bd');
  oval(c, playing ? 2 : 0, 0, 1.3, 1.3, '#fff5c5');
  c.restore();

  box(c, x - 35, 95, 70, 38, '#493054');
  box(c, x - 32, 97, 64, 12, '#213953');
  text(c, 'ISLAND MAGIC', x, 105, 6, '#fff0c5', 59);
  box(c, x - 30, 112, 60, 17, '#2b2642');
  for (let j = 0; j < 13; j++) {
    const height = playing ? 3 + (j * 11 + pulse * 7) % 13 : 5 + (j * 5) % 7;
    box(c, x - 28 + j * 4.5, 128 - height, 2, height, lights[(j + pulse) % 4]);
  }
  for (const side of [-1, 1]) {
    for (let y = 77; y < 133; y += 7) {
      const color = lights[(Math.floor(y / 7) + pulse) % 4];
      box(c, x + side * 38 - 1, y, 3, 4, color);
    }
  }
  box(c, x - 50, 135, 100, 7, '#f9ba85');
  box(c, x - 55, 142, 110, 6, '#503555');
  for (let j = 0; j < 8; j++) {
    const angle = j * Math.PI / 4 + elapsed / (playing ? 1600 : 3500);
    const px = x + Math.cos(angle) * (48 + j % 2 * 9);
    const py = 76 + Math.sin(angle) * (32 + j % 2 * 13);
    const size = 2 + (j + pulse) % 3;
    shape(c, lights[(j + pulse) % 4], [px,py-size,px+size*.6,py,px,py+size,px-size*.6,py]);
  }
}

function drawBeachWindow(c: Context, elapsed: number) {
  box(c, 253, 26, 115, 82, '#88674c');
  box(c, 258, 30, 105, 73, '#e4ad6f');
  box(c, 263, 35, 95, 60, '#a2e1de');
  oval(c, 288, 49, 12, 12, '#ffe67e');
  for (let ray = 0; ray < 8; ray++) {
    const angle = ray * Math.PI / 4;
    box(c, 287 + Math.cos(angle) * 14, 48 + Math.sin(angle) * 14, 2, 2, '#fff3b0');
  }
  oval(c, 327, 48, 17, 3, '#f9f3cb');
  oval(c, 332, 45, 9, 4, '#f9f3cb');
  box(c, 263, 64, 95, 20, '#329caa');
  box(c, 263, 66, 95, 2, '#b6f0dd');
  for (let wave = 0; wave < 7; wave++) {
    const drift = Math.floor(elapsed / 190 + wave * 13) % 70;
    box(c, 265 + drift, 69 + wave * 2, 8 + wave % 3 * 4, 1, '#9ae6da');
  }
  shape(c, '#f3ca84', [263,83,281,85,320,77,343,78,358,72,358,95,263,95]);
  shape(c, '#fff1ba', [263,83,281,85,320,77,343,78,358,72,358,74,343,80,320,79,281,87,263,85]);
  shape(c, '#a77450', [337,91,343,90,336,52,332,51,332,72]);
  shape(c, '#367f5b', [334,54,325,49,310,54,318,54,310,62,325,57,334,55]);
  shape(c, '#2c6b55', [333,53,335,44,343,46,350,54,341,52,354,61,340,56]);
  shape(c, '#519f67', [333,53,327,47,315,46,319,44,331,44,337,51]);
  shape(c, '#46855c', [335,53,343,53,355,66,344,62]);
  oval(c, 334, 55, 3, 3, '#875a47');
  box(c, 253, 95, 115, 5, '#f8cf91');
  box(c, 250, 100, 121, 5, '#b38256');
}

export function drawShop(c: Context, i: number, elapsed: number, discovery: number | null, jukeboxPlaying = false, talking = false) {
  const kind = roomDisplays[i];
  const tiki = kind === 'jukebox';
  const [wall, shadow, floor] = tiki ? ['#79b9a4', '#548e7c', '#e0af76'] : roomStyles[Math.floor(i / 10)];
  const accent = lights[i % 4];
  const floorSeam = tiki ? '#c08c63' : '#a77c68';
  box(c, 0, 0, 384, 176, wall);
  for (let y = 12; y < 119; y += 14) {
    box(c, 0, y, 384, 1, shadow);
    for (let x = y % 28; x < 384; x += 37) {
      box(c, x, y, 1, 13, shadow);
      box(c, x + 2, y + 2, 22, 1, '#fff2c742');
    }
  }
  box(c, 0, 108, 384, 12, tiki ? '#b38455' : '#342c42');
  box(c, 0, 120, 384, 56, floor);
  for (let y = 123; y < 176; y += 12) box(c, 0, y, 384, 1, floorSeam);
  for (let x = -180; x < 570; x += 32) shape(c, floorSeam, [x,176, x + 1,176, (x+192)/2+1,120, (x+192)/2,120]);
  shape(c, '#ffe7a13b', [292, 120, 340, 120, 372, 176, 298, 176]);
  oval(c, 210, 154, 106, 12, shadow);
  oval(c, 210, 152, 95, 8, wall);
  if (tiki) {
    drawMagicJukebox(c, elapsed, jukeboxPlaying);
  } else {
    box(c, 22, 39, 101, 72, shadow);
    box(c, 25, 42, 95, 66, '#50394a');
    box(c, 25, 76, 95, 4, '#cb9269');
    box(c, 25, 106, 95, 4, '#cb9269');
    for (let j = 0; j < 3; j++) {
      display(c, kind, 43 + j * 30, 61, lights[(i + j) % 4]);
      display(c, j === 1 ? 'present' : kind, 43 + j * 30, 92, accent);
    }
  }
  if (tiki) {
    drawBeachWindow(c, elapsed);
  } else {
    box(c, 266, 28, 91, 77, shadow);
    box(c, 272, 34, 79, 65, '#aae2df');
    oval(c, 329, 51, 10, 10, '#ffe177');
    for (let ray = 0; ray < 8; ray++) {
      const angle = ray * Math.PI / 4;
      box(c, 328 + Math.cos(angle) * 13, 50 + Math.sin(angle) * 13, 2, 2, '#fff0a0');
    }
    oval(c, 287, 49, 11, 3, '#fff4d9');
    oval(c, 291, 46, 7, 4, '#fff4d9');
    if ((i >= 10 && i < 20) || i >= 30) {
      box(c, 272, 70, 79, 27, '#55acae');
      box(c, 272, 70, 79, 2, '#d4efda');
      for (let wave = 0; wave < 4; wave++) {
        box(c, 275 + (wave * 19) % 59, 75 + wave * 3, 10, 1, '#a9dfd0');
      }
      shape(c, '#e5c588', [272,91,290,94,330,87,351,87,351,99,272,99]);
    } else {
      shape(c, '#83bb98', [272,87,292,69,312,83,338,71,351,84,351,99,272,99]);
      shape(c, '#659b76', [272,93,290,86,313,88,329,83,351,90,351,99,272,99]);
    }
    box(c, 310, 34, 3, 65, '#d49d71');
    box(c, 272, 67, 79, 3, '#d49d71');
    box(c, 264, 99, 95, 5, '#f2c191');
  }
  if (['record', 'guitar', 'arcade', 'jukebox', 'screen'].includes(kind)) {
    box(c, 137, 31, 108, 20, tiki ? '#986044' : '#302c42');
    box(c, 139, 33, 104, 16, tiki ? '#f0c17e' : '#533b59');
    text(c, tiki ? 'TIKI CAFE' : 'LIVE AT THE BEACH', 191, 44, tiki ? 10 : 7, tiki ? '#285750' : accent, 94);
  }
  if (['board', 'boat', 'float', 'fish'].includes(kind)) {
    display(c, kind, 252, 120, accent);
    box(c, 269, 111, 31, 3, '#b98866');
    box(c, 271, 114, 3, 18, '#6b504f');
    box(c, 294, 114, 3, 18, '#6b504f');
  }
  if (['cup', 'pizza', 'bread', 'cone', 'snack'].includes(kind)) {
    box(c, 42, 132, 51, 6, '#edc085');
    box(c, 50, 138, 4, 17, shadow);
    box(c, 82, 138, 4, 17, shadow);
    display(c, kind, 68, 116, accent);
  }
  box(c, 0, 0, 384, 8, '#293646');
  box(c, 0, 8, 384, 2, '#ffd47d');
  garland(c, 14, 15, 356, Math.floor(elapsed / 400));
  for (const x of [17, 247, 370]) {
    box(c, x, 11, 1, 13, '#437258');
    pixelSpark(c, x, 25, 4, '#fff2a4');
  }
  c.save();
  c.translate(188, 107);
  c.scale(1.3, 1.3);
  person(c, 0, 0, i, elapsed, talking);
  c.restore();
  shape(c, '#bc875f', [143,111,234,111,247,120,134,120]);
  box(c, 134, 120, 113, 18, '#794a4d');
  box(c, 139, 123, 103, 12, '#aa615b');
  box(c, 134, 119, 113, 3, '#ffe1a0');
  for (let slat = 141; slat < 241; slat += 9) {
    box(c, slat, 125, 1, 9, '#774857');
    box(c, slat + 1, 125, 1, 8, '#d9886c');
  }
  if (tiki) {
    display(c, 'board', 276, 130, '#e57f72');
    oval(c, 223, 113, 6, 5, '#9d634d');
    oval(c, 223, 110, 5, 2, '#fff1c2');
    shape(c, '#ef6f82', [219,105,227,105,224,101]);
    box(c, 223, 105, 1, 6, '#398a72');
  }
  pine(c, 322, 147, 1.2, true);
  present(c, 298, 145, '#df6776');
  present(c, 334, 147, '#75c5ab');

  if (discovery !== null) {
    const time = Math.min(1, elapsed / 480);
    const lift = Math.sin(time * Math.PI / 2);
    c.globalAlpha = .82 * lift;
    shape(c, '#27203d', [146,37,238,37,256,55,256,110,238,128,146,128,128,110,128,55]);
    c.globalAlpha = lift;
    shape(c, '#ffcf77', [151,42,233,42,249,58,249,107,233,123,151,123,135,107,135,58]);
    shape(c, '#9b3c69', [154,46,230,46,245,61,245,104,230,119,154,119,139,104,139,61]);
    shape(c, '#ef786f', [166,52,218,52,238,72,238,97,218,114,166,114,146,97,146,72]);
    for (let j = 0; j < 12; j++) {
      const angle = j * Math.PI / 6 + elapsed / 2600;
      const x = 192 + Math.cos(angle) * (40 + lift * 33);
      const y = 81 + Math.sin(angle) * (34 + lift * 25);
      pixelSpark(c, x, y, 2 + j % 3, lights[j % 4]);
    }
    c.save();
    c.translate(192, 86 - lift * 6);
    c.scale(1.65, 1.65);
    if (discovery < 3) person(c, 0, 13, discovery + 6);
    else if (discovery < 5) display(c, 'guitar', 0, 0, lights[discovery - 3]);
    else if (discovery === 5) {
      oval(c, 0, 5, 12, 11, '#943f59');
      oval(c, 0, 5, 9, 8, '#fff0bc');
      box(c, -13, -10, 10, 3, gold);
      box(c, 5, -12, 10, 3, gold);
      box(c, -10, -7, 2, 14, ink);
      box(c, 9, -9, 2, 14, ink);
    } else {
      c.rotate(.58);
      box(c, -2, -4, 4, 21, '#4d4b63');
      oval(c, 0, -8, 5, 7, '#4d4b63');
      box(c, -4, -11, 8, 2, '#a7bfd0');
      box(c, -4, -7, 8, 2, '#a7bfd0');
    }
    c.restore();
    c.globalAlpha = 1;
  }
}

function holidayPalm(c: Context, x: number, y: number, lean: number, beat: number) {
  const crownX = x + lean * 15;
  shape(c, '#392344', [x-5,y, x+3,y, crownX+3,y-63, crownX-3,y-64]);
  for (let tier = 1; tier <= 8; tier++) {
    const strandX = x + lean * (17 - tier * 2);
    box(c, strandX - 3, y - 65 + tier * 7, 7, 2, '#a25780');
    box(c, strandX, y - 66 + tier * 7, 3, 2, lights[(tier + beat) % 4]);
  }
  for (const side of [-1, 1]) {
    shape(c, '#214e5d', [crownX,y-64,crownX+side*13,y-74,crownX+side*25,y-64,crownX+side*17,y-66,crownX+side*25,y-53,crownX+side*11,y-59]);
    shape(c, '#5ce2bd', [crownX,y-64,crownX+side*13,y-74,crownX+side*20,y-68,crownX+side*12,y-70]);
    pixelSpark(c, crownX + side * 16, y - 62, 2, lights[(beat + side + 2) % 4]);
  }
}

export function drawConcert(c: Context, elapsed: number) {
  const beat = Math.floor(elapsed / 190);
  box(c, 0, 0, 384, 176, '#2b2054');
  box(c, 0, 22, 384, 20, '#563470');
  box(c, 0, 42, 384, 18, '#8a3c78');
  box(c, 0, 60, 384, 14, '#bf4c85');
  box(c, 0, 74, 384, 17, '#ef7c87');
  for (let dy = -28; dy < 37; dy += 5) {
    const halfWidth = Math.round(Math.sqrt(39 * 39 - dy * dy));
    box(c, 336 - halfWidth, 41 + dy, halfWidth * 2, dy < -3 ? 5 : 3, dy < 9 ? '#ffd18b' : '#ffab8e');
  }
  box(c, 0, 86, 384, 15, '#357f8f');
  box(c, 0, 86, 384, 2, '#85f2d9');
  for (let wave = 0; wave < 14; wave++) {
    const x = (wave * 31 + Math.floor(elapsed / 160)) % 368;
    box(c, x, 89 + wave % 5 * 2, 10, 1, '#74bfb8');
  }
  for (const [x, y, offset] of [[39, 23, 0], [349, 44, 1100]]) {
    const phase = ((elapsed + offset + 500) % 2400) / 2400;
    for (let ray = 0; ray < 10; ray++) {
      const angle = ray * Math.PI / 5;
      const radius = 3 + phase * 21;
      pixelSpark(c, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * .7, 1 + ray % 2,
        lights[(ray + Math.floor(phase * 4)) % 4]);
    }
  }
  for (let i = 0; i < 32; i++) {
    box(c, 4 + (i * 71) % 378, 4 + (i * 17) % 61, i % 3 ? 1 : 2, 1, lights[(i + beat) % 4]);
  }
  box(c, 0, 101, 384, 75, '#b87c70');
  for (let grain = 0; grain < 28; grain++) {
    box(c, (grain * 23 + 6) % 381, 103 + (grain * 11) % 42, 3, 1, '#e7a486');
  }
  holidayPalm(c, 20, 140, 1, beat);
  holidayPalm(c, 364, 140, -1, beat + 1);
  box(c, 44, 60, 296, 76, '#c89660');
  for (const x of [47, 337]) {
    box(c, x - 13, 43, 26, 93, '#e2b97b');
    for (let i = -13; i < 13; i += 9) box(c, x + i, 38, 7, 9, '#e2b97b');
    for (let y = 73; y < 127; y += 8) {
      box(c, x - 12, y, 24, 1, '#aa735f');
      box(c, x + (y % 16 === 9 ? -4 : 4), y, 1, 8, '#aa735f');
      box(c, x - 12, y + 1, 14, 1, '#ffda9b');
    }
    oval(c, x, 63, 7, 7, '#33664c');
    oval(c, x, 63, 3, 3, '#e2b97b');
    box(c, x - 2, 67, 5, 2, '#dc6373');
    garland(c, x - 13, 48, 26, beat);
  }
  box(c, 69, 62, 246, 68, '#392a4e');
  for (let x = 72; x < 314; x += 11) box(c, x, 65, 1, 64, '#64405c');
  const sway = Math.sin(elapsed / 420) * 34;
  shape(c, '#fc6cb784', [83,63,64+sway,134,170+sway,134]);
  shape(c, '#56efd681', [301,63,215-sway,134,320-sway,134]);
  shape(c, '#a7c5ff45', [192,62,145-sway/2,132,239-sway/2,132]);

  // An uneven marquee recalls a hand-painted punk gig poster.
  shape(c, '#182032', [71,18,306,11,313,53,77,61]);
  shape(c, '#ee4f99', [74,16,303,9,308,50,79,57]);
  shape(c, '#79f2d5', [77,16,304,10,307,48,80,55]);
  shape(c, '#241d42', [80,19,299,13,304,47,84,53]);
  shape(c, '#482651', [86,21,294,15,299,40,89,47]);
  for (let x = 85; x < 300; x += 8) {
    box(c, x, 18 - (x - 85) / 33, 2, 2, lights[((x - 85) / 8 + beat) % 4]);
  }
  shape(c, '#ffdb6d', [81,28,95,25,90,33,98,32,86,46,88,36,80,37]);
  shape(c, '#ffdb6d', [303,25,289,24,295,32,286,31,300,45,297,36,304,35]);
  text(c, 'SANTA & THE SLEIGHERS', 194, 36, 15, '#b33a71', 197);
  text(c, 'SANTA & THE SLEIGHERS', 192, 34, 15, '#fff0c7', 197);
  const venue = 'CHRISTMAS SANDCASTLE';
  c.save();
  c.translate(192 - (venue.length * 6 - 1) / 2, 41);
  c.translate(1, 1);
  drawPixelText(c, venue, '#b44883');
  c.translate(-1, -1);
  drawPixelText(c, venue, '#a6f8d1');
  c.restore();
  garland(c, 69, 55, 246, beat);
  for (let x = 75; x <= 309; x += 39) {
    box(c, x - 3, 60, 6, 4, '#1c2334');
    box(c, x - 2, 63, 4, 2, lights[(Math.floor(x / 39) + beat) % 4]);
  }
  box(c, 55, 130, 274, 15, '#302b44');
  box(c, 55, 129, 274, 3, '#ffd48c');
  box(c, 55, 144, 274, 2, '#df5278');
  for (let x = 61; x < 329; x += 10) {
    box(c, x, 145, 3, 2, lights[(Math.floor(x / 10) + beat) % lights.length]);
  }
  for (let row = 0; row < 2; row++) for (let col = 0; col < 34; col++) {
    if ((row + col) % 2 === 0) box(c, 56 + col * 8, 133 + row * 5, 8, 5, '#dbc3a4');
  }
  for (const x of [72, 311]) {
    box(c, x - 14, 84, 28, 47, '#ea5979');
    box(c, x - 12, 86, 24, 44, '#1d2231');
    box(c, x - 11, 89, 22, 39, '#474158');
    oval(c, x, 99, 7, 7, '#1d2231');
    oval(c, x, 116, 9, 9, '#1d2231');
    oval(c, x, 116, 4, 4, '#746675');
    box(c, x - 10, 87, 20, 2, '#ca666e');
    box(c, x + 7, 90, 2, 2, lights[beat % 4]);
  }

  const band = [
    { x: 106, look: 6, gear: 'guitar' },
    { x: 164, look: 12, gear: 'mic' },
    { x: 221, look: 8, gear: 'drums' },
    { x: 277, look: 7, gear: 'guitar' },
  ];
  band.forEach(({ x, look, gear }, i) => {
    c.save();
    c.translate(x, 111 - ((beat + i) % 2) * 2);
    c.scale(.9, .9);
    person(c, 0, 0, look);
    if (gear === 'guitar') display(c, 'guitar', 8, 16, lights[i]);
    if (gear === 'drums') {
      oval(c, 0, 18, 14, 12, '#b44e62');
      oval(c, 0, 16, 11, 8, '#ffe8b5');
      oval(c, -13, 8, 7, 2, gold);
      oval(c, 13, 6, 7, 2, gold);
    }
    if (gear === 'mic') {
      shape(c, '#fff1d6', [-13,-13,-7,-9,0,-12,7,-9,13,-13,13,-5,9,-5,9,0,4,0,4,5,-5,5,-5,2,-10,2,-10,-3,-13,-3]);
      box(c, 12, -15, 2, 39, '#2e2b42');
      oval(c, 10, -16, 5, 3, '#aad0cd');
    }
    c.restore();
  });

  pine(c, 28, 148, .74, true);
  pine(c, 356, 148, .74, true);
  for (const x of [43, 340]) {
    box(c, x, 120, 3, 24, '#fff1d8');
    box(c, x, 118, 9, 3, '#fff1d8');
    box(c, x + 6, 120, 3, 4, '#fff1d8');
    for (let y = 122; y < 143; y += 5) box(c, x, y, 3, 2, '#e85883');
  }
  present(c, 15, 144, '#b64d63');
  present(c, 351, 144, '#5da48e');
  for (let i = 0; i < 16; i++) {
    const x = 12 + i * 24;
    const y = 159 + (i % 3) * 4;
    const bob = (beat + i) % 3;
    if (i % 2 === 0) {
      const handX = x + (i % 4 ? 8 : -8);
      const handY = y - 16 - bob * 2;
      shape(c, '#48324f', [x-3,y+7,handX-2,handY,handX+2,handY, x+4,y+7]);
      box(c, handX - 2, handY - 2, 5, 4, '#db9d82');
    }
    oval(c, x, y + 10 - bob, 13, 10, '#312a43');
    const outfit = ['#735288', '#a55373', '#35777d'][i % 3];
    box(c, x - 7, y + 4 - bob, 14, 13, outfit);
    box(c, x - 5, y - 4 - bob, 10, 10, '#25223b');
    box(c, x - 4, y - 6 - bob, 8, 2, outfit);
    if (i % 3 === 0) box(c, x - 2, y - 7, 4, 2, lights[(i + beat) % 4]);
  }
  for (let flake = 0; flake < 36; flake++) {
    const y = (flake * 37 + elapsed * (.023 + flake % 3 * .012)) % 176;
    const x = (flake * 61 + 10 + Math.sin(y / 22 + flake) * 8) % 384;
    const color = flake % 4 ? '#fff5d5ba' : lights[(flake + beat) % 4];
    box(c, x, y, flake % 6 === 0 ? 2 : 1, 1, color);
  }

}
