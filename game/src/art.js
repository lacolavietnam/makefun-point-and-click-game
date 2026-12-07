const TAU = Math.PI * 2;

function seeded(index) {
  const value = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
  ctx.fill();
}

function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width = 3) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function drawSky(ctx, state, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 560);
  if (state.lampLit) {
    sky.addColorStop(0, "#18345f");
    sky.addColorStop(0.52, "#38648a");
    sky.addColorStop(0.82, "#d98b62");
    sky.addColorStop(1, "#f4bd78");
  } else {
    sky.addColorStop(0, "#07162e");
    sky.addColorStop(0.48, "#12345c");
    sky.addColorStop(0.8, "#275d7d");
    sky.addColorStop(1, "#4b8291");
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 800);

  for (let i = 0; i < 115; i += 1) {
    const x = seeded(i + 3) * 1280;
    const y = 18 + seeded(i + 80) * 330;
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.001 + i));
    ctx.globalAlpha = state.lampLit ? twinkle * 0.35 : twinkle;
    ellipse(ctx, x, y, seeded(i + 20) * 1.8 + 0.7, seeded(i + 20) * 1.8 + 0.7, "#fff8d6");
  }
  ctx.globalAlpha = 1;

  const moonGlow = ctx.createRadialGradient(1128, 104, 8, 1128, 104, 128);
  moonGlow.addColorStop(0, "rgba(255,244,190,0.72)");
  moonGlow.addColorStop(0.35, "rgba(255,244,190,0.2)");
  moonGlow.addColorStop(1, "rgba(255,244,190,0)");
  ctx.fillStyle = moonGlow;
  ctx.fillRect(970, 0, 310, 270);
  ellipse(ctx, 1128, 104, 48, 48, "#fff0b8");
  ellipse(ctx, 1108, 92, 42, 42, state.lampLit ? "#315d86" : "#12345c");
  ellipse(ctx, 1144, 122, 7, 5, "rgba(190,150,80,0.35)");
  ellipse(ctx, 1158, 92, 5, 4, "rgba(190,150,80,0.3)");

  ctx.fillStyle = "rgba(220,235,248,0.16)";
  for (let i = 0; i < 7; i += 1) {
    const drift = ((time * 0.006 * (i % 3 + 1)) % 1500) - 180;
    const x = (i * 213 + drift) % 1450 - 90;
    const y = 74 + (i % 4) * 48;
    ellipse(ctx, x, y, 92, 20, "rgba(220,235,248,0.13)");
    ellipse(ctx, x + 58, y - 13, 66, 24, "rgba(220,235,248,0.12)");
    ellipse(ctx, x + 112, y + 2, 78, 17, "rgba(220,235,248,0.1)");
  }
}

function drawSeaAndCliffs(ctx, state, time) {
  polygon(ctx, [[0, 438], [150, 352], [302, 414], [430, 372], [560, 452], [0, 520]], "#17344d");
  polygon(ctx, [[850, 452], [1010, 366], [1148, 420], [1280, 372], [1280, 530], [850, 530]], "#14304a");
  polygon(ctx, [[0, 462], [210, 402], [420, 466], [610, 430], [1280, 470], [1280, 640], [0, 640]], "#0d2b46");

  const sea = ctx.createLinearGradient(0, 455, 0, 650);
  sea.addColorStop(0, state.lampLit ? "#2d6d86" : "#174d6d");
  sea.addColorStop(1, "#08243e");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 462, 1280, 210);

  for (let row = 0; row < 9; row += 1) {
    const y = 486 + row * 19;
    ctx.strokeStyle = row % 2 ? "rgba(174,226,235,0.28)" : "rgba(255,235,180,0.2)";
    ctx.lineWidth = row % 3 === 0 ? 3 : 2;
    ctx.beginPath();
    for (let x = -30; x <= 1310; x += 42) {
      const waveY = y + Math.sin(x * 0.025 + time * 0.0016 + row) * 4;
      if (x === -30) ctx.moveTo(x, waveY);
      else ctx.quadraticCurveTo(x - 18, waveY - 7, x, waveY);
    }
    ctx.stroke();
  }

  const boatY = 468 + Math.sin(time * 0.0012) * 3;
  drawBoat(ctx, state.lampLit ? 792 : 742, boatY, 0.82, "#071a2c", "#f2c879");
  drawBoat(ctx, state.lampLit ? 912 : 946, 492 + Math.cos(time * 0.001) * 3, 0.62, "#0a2238", "#ffe3a1");
  drawBoat(ctx, 118, 494 + Math.sin(time * 0.0014 + 2) * 2, 0.55, "#0a2238", "#ffd166");
}

function drawBoat(ctx, x, y, scale, hull, light) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  polygon(ctx, [[-58, 18], [58, 18], [38, 42], [-38, 42]], hull);
  line(ctx, 0, 18, 0, -58, hull, 6);
  polygon(ctx, [[4, -54], [4, 12], [48, 12]], "rgba(238,244,248,0.88)");
  polygon(ctx, [[-5, -42], [-5, 12], [-38, 12]], "rgba(203,222,235,0.78)");
  ellipse(ctx, 0, -62, 6, 6, light);
  ctx.restore();
}

function drawPier(ctx) {
  polygon(ctx, [[0, 604], [1280, 566], [1280, 800], [0, 800]], "#3b2a22");
  polygon(ctx, [[0, 604], [1280, 566], [1280, 626], [0, 680]], "#6b4930");

  for (let i = 0; i < 17; i += 1) {
    const x = i * 82 - 30;
    line(ctx, x, 676 - i * 2.2, x + 118, 604 - i * 1.2, "rgba(35,20,14,0.55)", 4);
  }
  for (let i = 0; i < 6; i += 1) {
    const y = 624 + i * 24;
    line(ctx, 0, y + 34, 1280, y - 34, "rgba(255,214,150,0.13)", 3);
  }

  for (const x of [64, 356, 610, 884, 1196]) {
    ctx.fillStyle = "#2b1d17";
    roundedRect(ctx, x, 548, 24, 112, 8);
    ctx.fill();
    ellipse(ctx, x + 12, 548, 17, 8, "#7a5638");
  }

  ctx.strokeStyle = "rgba(238,205,150,0.72)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(76, 560);
  ctx.quadraticCurveTo(220, 596, 368, 558);
  ctx.quadraticCurveTo(500, 590, 622, 552);
  ctx.quadraticCurveTo(760, 584, 896, 546);
  ctx.quadraticCurveTo(1050, 576, 1208, 540);
  ctx.stroke();
}

function drawWorkshop(ctx, state, time) {
  polygon(ctx, [[28, 590], [28, 382], [202, 300], [382, 382], [382, 590]], "#27435d");
  polygon(ctx, [[8, 392], [204, 286], [404, 392], [366, 410], [204, 326], [46, 410]], "#10263e");
  polygon(ctx, [[48, 590], [48, 402], [204, 330], [362, 402], [362, 590]], "#31536e");

  for (let x = 70; x < 350; x += 42) line(ctx, x, 398, x - 12, 590, "rgba(9,25,42,0.28)", 5);

  const windowGlow = ctx.createRadialGradient(142, 438, 8, 142, 438, 92);
  windowGlow.addColorStop(0, "rgba(255,196,86,0.62)");
  windowGlow.addColorStop(1, "rgba(255,196,86,0)");
  ctx.fillStyle = windowGlow;
  ctx.fillRect(42, 338, 210, 210);
  ctx.fillStyle = "#ffd166";
  roundedRect(ctx, 92, 394, 104, 92, 14);
  ctx.fill();
  ctx.strokeStyle = "#10263e";
  ctx.lineWidth = 9;
  ctx.stroke();
  line(ctx, 144, 394, 144, 486, "#10263e", 8);
  line(ctx, 92, 440, 196, 440, "#10263e", 8);
  ellipse(ctx, 126, 426, 17, 22, "#7a4a2b");
  polygon(ctx, [[104, 486], [126, 444], [150, 486]], "#174d6d");

  ctx.fillStyle = "#173650";
  roundedRect(ctx, 250, 414, 82, 176, 12);
  ctx.fill();
  ctx.strokeStyle = "#0b1e33";
  ctx.lineWidth = 6;
  ctx.stroke();
  ellipse(ctx, 316, 504, 6, 6, "#ffd166");

  ctx.fillStyle = "#f4d58a";
  roundedRect(ctx, 58, 350, 196, 38, 12);
  ctx.fill();
  ctx.fillStyle = "#173650";
  ctx.font = "800 20px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("KEEPER'S SHED", 156, 376);

  const flagWave = Math.sin(time * 0.004) * 5;
  line(ctx, 204, 292, 204, 226, "#d9c39a", 5);
  polygon(ctx, [[204, 228], [272, 240 + flagWave], [204, 260]], "#e4572e");
  ellipse(ctx, 232, 244 + flagWave * 0.4, 10, 10, "#ffd166");

  if (state.cabinetOpen) {
    ctx.fillStyle = "rgba(255,209,102,0.16)";
    ctx.beginPath();
    ctx.moveTo(646, 430);
    ctx.lineTo(760, 590);
    ctx.lineTo(590, 590);
    ctx.closePath();
    ctx.fill();
  }
}

function drawOilCask(ctx, state) {
  ellipse(ctx, 524, 596, 66, 14, "rgba(0,0,0,0.35)");
  const barrel = ctx.createLinearGradient(468, 0, 580, 0);
  barrel.addColorStop(0, "#5d3822");
  barrel.addColorStop(0.48, "#96603a");
  barrel.addColorStop(1, "#4b2b1b");
  ctx.fillStyle = barrel;
  roundedRect(ctx, 470, 494, 108, 104, 24);
  ctx.fill();
  ellipse(ctx, 524, 496, 54, 17, "#b67a49");
  ellipse(ctx, 524, 496, 38, 11, "#6d4327");
  for (const y of [522, 556, 586]) {
    ctx.strokeStyle = "#26313d";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(524, y, 55, 13, 0, 0, Math.PI);
    ctx.stroke();
  }
  for (const x of [496, 524, 552]) line(ctx, x, 500, x, 594, "rgba(55,30,18,0.42)", 4);
  polygon(ctx, [[524, 526], [544, 556], [524, 574], [504, 556]], "#ffb703");
  ellipse(ctx, 524, 558, 10, 13, "#ffd166");
  if (state.inventory.includes("fullFlask")) {
    ctx.fillStyle = "#fff3c4";
    ctx.font = "800 15px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("FILLED", 524, 486);
  }
}

function drawCabinet(ctx, state) {
  ellipse(ctx, 694, 598, 82, 14, "rgba(0,0,0,0.36)");
  ctx.fillStyle = "#173650";
  roundedRect(ctx, 622, 390, 144, 206, 16);
  ctx.fill();
  ctx.strokeStyle = "#0a1d31";
  ctx.lineWidth = 7;
  ctx.stroke();

  ctx.fillStyle = state.cabinetOpen ? "#07182b" : "#24507f";
  roundedRect(ctx, 640, 410, 108, 158, 12);
  ctx.fill();

  if (state.cabinetOpen) {
    for (const y of [466, 518]) line(ctx, 646, y, 742, y, "#8a5a35", 9);
    if (!state.tookCabinetItems) {
      line(ctx, 674, 442, 700, 424, "#d7dee8", 8);
      polygon(ctx, [[704, 414], [724, 438], [696, 448]], "#202b36");
      ctx.strokeStyle = "#fff4d6";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(716, 498, 20, 0.2, Math.PI * 1.75);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(716, 498, 11, Math.PI, Math.PI * 2.5);
      ctx.stroke();
    }
    polygon(ctx, [[748, 410], [812, 438], [812, 590], [748, 568]], "#2d628f");
    ctx.strokeStyle = "#0a1d31";
    ctx.lineWidth = 6;
    ctx.stroke();
    ellipse(ctx, 790, 506, 7, 7, "#ffd166");
  } else {
    line(ctx, 694, 410, 694, 568, "#0a1d31", 7);
    ctx.fillStyle = "#ffd166";
    roundedRect(ctx, 674, 478, 40, 48, 9);
    ctx.fill();
    ctx.strokeStyle = "#8a5a12";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(694, 478, 17, Math.PI, 0);
    ctx.stroke();
    ellipse(ctx, 694, 500, 7, 9, "#5d3a08");
    line(ctx, 694, 504, 694, 516, "#5d3a08", 5);
  }

  ctx.fillStyle = "#f4d58a";
  roundedRect(ctx, 646, 356, 96, 30, 10);
  ctx.fill();
  ctx.fillStyle = "#173650";
  ctx.font = "800 16px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SPARK", 694, 377);
}

function drawTideClock(ctx, time) {
  ellipse(ctx, 862, 598, 58, 12, "rgba(0,0,0,0.34)");
  ctx.fillStyle = "#20384f";
  roundedRect(ctx, 850, 430, 24, 166, 9);
  ctx.fill();
  const glow = ctx.createRadialGradient(862, 382, 8, 862, 382, 96);
  glow.addColorStop(0, "rgba(255,225,160,0.42)");
  glow.addColorStop(1, "rgba(255,225,160,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(756, 282, 212, 212);
  ellipse(ctx, 862, 382, 62, 62, "#f7ead0");
  ctx.strokeStyle = "#8a5a2b";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(862, 382, 62, 0, TAU);
  ctx.stroke();
  for (let i = 0; i < 12; i += 1) {
    const a = i * TAU / 12;
    line(ctx, 862 + Math.cos(a) * 48, 382 + Math.sin(a) * 48, 862 + Math.cos(a) * 56, 382 + Math.sin(a) * 56, "#35506b", 4);
  }
  const minute = -Math.PI / 2 + Math.sin(time * 0.0007) * 0.08;
  line(ctx, 862, 382, 862 + Math.cos(minute) * 44, 382 + Math.sin(minute) * 44, "#173650", 6);
  line(ctx, 862, 382, 894, 406, "#b33a2b", 7);
  ellipse(ctx, 862, 382, 8, 8, "#b33a2b");
  ctx.fillStyle = "#173650";
  ctx.font = "800 15px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("TIDE", 862, 462);
}

function drawHarborLamp(ctx, state, time) {
  const x = 1102;
  if (state.lampLit) {
    const beam = ctx.createLinearGradient(x, 300, 250, 430);
    beam.addColorStop(0, "rgba(255,224,138,0.62)");
    beam.addColorStop(1, "rgba(255,224,138,0)");
    ctx.fillStyle = beam;
    polygon(ctx, [[x - 18, 282], [x - 18, 336], [210, 500], [210, 402]], beam);
    const glow = ctx.createRadialGradient(x, 308, 8, x, 308, 210);
    glow.addColorStop(0, "rgba(255,225,150,0.78)");
    glow.addColorStop(0.35, "rgba(255,190,80,0.3)");
    glow.addColorStop(1, "rgba(255,190,80,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - 230, 78, 460, 460);
  }

  ellipse(ctx, x, 600, 92, 16, "rgba(0,0,0,0.38)");
  polygon(ctx, [[x - 72, 598], [x + 72, 598], [x + 48, 526], [x - 48, 526]], "#263b50");
  polygon(ctx, [[x - 48, 526], [x + 48, 526], [x + 34, 470], [x - 34, 470]], "#35536e");
  ctx.fillStyle = "#142a42";
  roundedRect(ctx, x - 17, 350, 34, 132, 12);
  ctx.fill();
  line(ctx, x - 58, 470, x, 392, "#142a42", 13);
  line(ctx, x + 58, 470, x, 392, "#142a42", 13);

  ctx.fillStyle = state.lampLit ? "#ffe29a" : "#9fc7d8";
  roundedRect(ctx, x - 58, 238, 116, 126, 22);
  ctx.fill();
  ctx.strokeStyle = "#0d2136";
  ctx.lineWidth = 10;
  ctx.stroke();
  line(ctx, x, 238, x, 364, "#0d2136", 8);
  line(ctx, x - 58, 301, x + 58, 301, "#0d2136", 8);

  if (state.lampLit) {
    const flicker = Math.sin(time * 0.018) * 4;
    polygon(ctx, [[x, 258 + flicker], [x + 27, 318], [x + 10, 348], [x - 12, 348], [x - 29, 318]], "#ff9f1c");
    polygon(ctx, [[x, 286 + flicker], [x + 15, 322], [x, 344], [x - 15, 322]], "#fff3b0");
  } else {
    ellipse(ctx, x, 326, 25, 18, state.lampOiled ? "#d99a35" : "#476b7d");
    line(ctx, x, 326, x, 292, "#26313d", 7);
    if (state.lampOiled) {
      ctx.fillStyle = "#fff3c4";
      ctx.font = "800 15px Arial, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("OILED", x, 386);
    }
  }

  polygon(ctx, [[x - 78, 242], [x, 184], [x + 78, 242]], "#b33a2b");
  polygon(ctx, [[x - 58, 242], [x, 202], [x + 58, 242]], "#d95d39");
  ellipse(ctx, x, 184, 13, 13, "#ffd166");
  line(ctx, x, 184, x, 158, "#0d2136", 7);
}

function drawBram(ctx, state, time) {
  const x = 278;
  const bob = Math.sin(time * 0.002) * 2;
  ellipse(ctx, x, 596, 58, 12, "rgba(0,0,0,0.38)");
  line(ctx, x - 18, 516 + bob, x - 28, 590, "#26313d", 17);
  line(ctx, x + 20, 516 + bob, x + 34, 590, "#26313d", 17);
  polygon(ctx, [[x - 48, 596], [x - 4, 596], [x - 12, 578], [x - 42, 578]], "#171717");
  polygon(ctx, [[x + 18, 596], [x + 64, 596], [x + 48, 578], [x + 24, 578]], "#171717");

  const coat = ctx.createLinearGradient(x - 55, 0, x + 55, 0);
  coat.addColorStop(0, "#c47b16");
  coat.addColorStop(0.52, "#f4b942");
  coat.addColorStop(1, "#b96a12");
  ctx.fillStyle = coat;
  roundedRect(ctx, x - 54, 424 + bob, 108, 112, 34);
  ctx.fill();
  line(ctx, x, 438 + bob, x, 530 + bob, "#8a4f0d", 6);
  for (const y of [462, 492, 522]) ellipse(ctx, x, y + bob, 5, 5, "#5d3a08");

  line(ctx, x - 48, 452 + bob, x - 82, 516 + bob, "#d98e1d", 20);
  line(ctx, x + 48, 452 + bob, x + 78, 502 + bob, "#d98e1d", 20);
  ellipse(ctx, x - 84, 522 + bob, 13, 13, "#d99a6c");
  ellipse(ctx, x + 80, 508 + bob, 13, 13, "#d99a6c");

  const lanternGlow = ctx.createRadialGradient(x + 88, 538 + bob, 4, x + 88, 538 + bob, 66);
  lanternGlow.addColorStop(0, "rgba(255,214,120,0.72)");
  lanternGlow.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = lanternGlow;
  ctx.fillRect(x + 18, 468 + bob, 140, 140);
  ctx.fillStyle = "#26313d";
  roundedRect(ctx, x + 70, 514 + bob, 36, 48, 8);
  ctx.fill();
  ctx.fillStyle = "#ffd166";
  roundedRect(ctx, x + 77, 522 + bob, 22, 30, 6);
  ctx.fill();

  ellipse(ctx, x, 392 + bob, 39, 44, "#d99a6c");
  polygon(ctx, [[x - 34, 414 + bob], [x + 34, 414 + bob], [x + 20, 474 + bob], [x, 486 + bob], [x - 22, 474 + bob]], "#e8e2d4");
  ellipse(ctx, x - 14, 390 + bob, 4, 5, "#17202a");
  ellipse(ctx, x + 15, 390 + bob, 4, 5, "#17202a");
  ctx.strokeStyle = "#7a4a2b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, 408 + bob, 13, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ellipse(ctx, x, 350 + bob, 58, 15, "#173650");
  ctx.fillStyle = "#24507f";
  roundedRect(ctx, x - 38, 314 + bob, 76, 42, 18);
  ctx.fill();
  ellipse(ctx, x, 316 + bob, 38, 12, "#35d0ba");
}

function drawMina(ctx, state, time) {
  const x = state.playerX;
  const walking = Math.abs(state.targetX - state.playerX) > 4;
  const step = walking ? Math.sin(time * 0.018) * 18 : 0;
  const bob = walking ? Math.abs(Math.sin(time * 0.018)) * -5 : Math.sin(time * 0.0022) * 2;
  const face = state.facing >= 0 ? 1 : -1;

  ellipse(ctx, x, 600, 54, 12, "rgba(0,0,0,0.4)");
  line(ctx, x - 14, 512 + bob, x - 24 + step, 590, "#26313d", 16);
  line(ctx, x + 16, 512 + bob, x + 28 - step, 590, "#26313d", 16);
  polygon(ctx, [[x - 42 + step, 596], [x + 2 + step, 596], [x - 8 + step, 578], [x - 36 + step, 578]], "#5d2d1d");
  polygon(ctx, [[x + 14 - step, 596], [x + 58 - step, 596], [x + 42 - step, 578], [x + 20 - step, 578]], "#5d2d1d");

  const coat = ctx.createLinearGradient(x - 52, 0, x + 52, 0);
  coat.addColorStop(0, "#0f766e");
  coat.addColorStop(0.55, "#14b8a6");
  coat.addColorStop(1, "#0b5f59");
  ctx.fillStyle = coat;
  roundedRect(ctx, x - 50, 420 + bob, 100, 116, 34);
  ctx.fill();
  polygon(ctx, [[x - 50, 500 + bob], [x + 50, 500 + bob], [x + 62, 548 + bob], [x - 62, 548 + bob]], "#0f766e");
  line(ctx, x, 436 + bob, x, 532 + bob, "#064e4a", 6);
  for (const y of [462, 492, 522]) ellipse(ctx, x, y + bob, 5, 5, "#ffd166");

  const armSwing = walking ? Math.sin(time * 0.018) * 14 : 0;
  line(ctx, x - 46, 450 + bob, x - 76, 512 + bob + armSwing, "#0f766e", 19);
  line(ctx, x + 46, 450 + bob, x + 78, 512 + bob - armSwing, "#0f766e", 19);
  ellipse(ctx, x - 78, 518 + bob + armSwing, 12, 12, "#c97b4a");
  ellipse(ctx, x + 80, 518 + bob - armSwing, 12, 12, "#c97b4a");

  ctx.strokeStyle = "#e4572e";
  ctx.lineWidth = 17;
  ctx.beginPath();
  ctx.moveTo(x - 34, 428 + bob);
  ctx.quadraticCurveTo(x, 452 + bob, x + 36, 428 + bob);
  ctx.stroke();
  polygon(ctx, [[x + 28, 438 + bob], [x + 62, 470 + bob], [x + 34, 486 + bob]], "#e4572e");

  ellipse(ctx, x - face * 10, 392 + bob, 43, 52, "#2b1b16");
  ellipse(ctx, x, 388 + bob, 38, 44, "#c97b4a");
  ctx.fillStyle = "#2b1b16";
  ctx.beginPath();
  ctx.arc(x, 374 + bob, 40, Math.PI * 1.02, Math.PI * 1.98);
  ctx.quadraticCurveTo(x + 28, 356 + bob, x + 38, 386 + bob);
  ctx.quadraticCurveTo(x + 12, 366 + bob, x - 8, 374 + bob);
  ctx.quadraticCurveTo(x - 30, 382 + bob, x - 40, 392 + bob);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, x - face * 34, 338 + bob, 20, 20, "#2b1b16");
  ellipse(ctx, x - face * 34, 338 + bob, 9, 9, "#ffd166");
  ellipse(ctx, x + face * 13, 390 + bob, 4, 6, "#17202a");
  ellipse(ctx, x - face * 13, 390 + bob, 4, 6, "#17202a");
  ctx.strokeStyle = "#6d3420";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + face * 4, 406 + bob, 12, 0.12 * Math.PI, 0.82 * Math.PI);
  ctx.stroke();
  ellipse(ctx, x + face * 25, 404 + bob, 8, 5, "rgba(244,114,182,0.45)");
}

function drawGull(ctx, time) {
  const x = 896;
  const y = 526 + Math.sin(time * 0.003) * 2;
  ellipse(ctx, x, y, 30, 17, "#eef6fb");
  polygon(ctx, [[x - 24, y - 4], [x - 62, y - 22], [x - 34, y + 10]], "#b9cbd8");
  ellipse(ctx, x + 30, y - 16, 15, 14, "#ffffff");
  polygon(ctx, [[x + 43, y - 16], [x + 66, y - 10], [x + 43, y - 5]], "#ffb703");
  ellipse(ctx, x + 34, y - 19, 3, 3, "#17202a");
  line(ctx, x - 4, y + 15, x - 4, y + 30, "#e4572e", 4);
  line(ctx, x + 10, y + 15, x + 10, y + 30, "#e4572e", 4);
}

function drawCratesAndRope(ctx) {
  for (const [x, y, size, color] of [[54, 528, 66, "#7a5638"], [112, 548, 52, "#96603a"], [922, 552, 48, "#6d4327"]]) {
    ctx.fillStyle = color;
    roundedRect(ctx, x, y, size, size * 0.82, 7);
    ctx.fill();
    ctx.strokeStyle = "rgba(43,29,23,0.72)";
    ctx.lineWidth = 5;
    ctx.stroke();
    line(ctx, x + 5, y + 5, x + size - 5, y + size * 0.82 - 5, "rgba(43,29,23,0.5)", 4);
    line(ctx, x + size - 5, y + 5, x + 5, y + size * 0.82 - 5, "rgba(43,29,23,0.5)", 4);
  }
  ctx.strokeStyle = "#d9c39a";
  ctx.lineWidth = 6;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.ellipse(986, 590 - i * 7, 42 - i * 7, 11, 0, 0, TAU);
    ctx.stroke();
  }
}

function drawHotspotLabels(ctx, hotspots, hoverId, state) {
  ctx.textAlign = "center";
  for (const spot of hotspots) {
    const active = spot.id === hoverId;
    const label = spot.id === "cabinet" && state.cabinetOpen ? "Open cabinet" : spot.shortLabel;
    ctx.font = `800 ${active ? 19 : 16}px Arial, sans-serif`;
    const width = ctx.measureText(label).width + 30;
    const x = spot.labelX - width / 2;
    const y = spot.labelY - 18;
    ctx.fillStyle = active ? "rgba(255,209,102,0.96)" : "rgba(5,18,34,0.82)";
    roundedRect(ctx, x, y, width, 36, 18);
    ctx.fill();
    ctx.strokeStyle = active ? "#ffffff" : "rgba(255,209,102,0.82)";
    ctx.lineWidth = active ? 3 : 2;
    ctx.stroke();
    ctx.fillStyle = active ? "#173650" : "#fff7df";
    ctx.fillText(label, spot.labelX, spot.labelY + 6);

    ctx.strokeStyle = active ? "rgba(255,209,102,0.95)" : "rgba(255,255,255,0.28)";
    ctx.lineWidth = active ? 4 : 2;
    ctx.setLineDash([8, 7]);
    roundedRect(ctx, spot.x, spot.y, spot.width, spot.height, 22);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

export function drawScene(ctx, state, hotspots, hoverId, time) {
  ctx.clearRect(0, 0, 1280, 800);
  drawSky(ctx, state, time);
  drawSeaAndCliffs(ctx, state, time);
  drawWorkshop(ctx, state, time);
  drawPier(ctx);
  drawOilCask(ctx, state);
  drawCabinet(ctx, state);
  drawTideClock(ctx, time);
  drawHarborLamp(ctx, state, time);
  drawGull(ctx, time);
  drawCratesAndRope(ctx);
  drawBram(ctx, state, time);
  drawMina(ctx, state, time);
  drawHotspotLabels(ctx, hotspots, hoverId, state);

  const vignette = ctx.createRadialGradient(640, 390, 280, 640, 420, 820);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.34)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1280, 800);
}
