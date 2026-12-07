import { MOODS, moodFor } from "./story.js";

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

  drawAurora(ctx, state, time);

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

// The harbor breathes: aurora ribbons ripple over the fog before dawn and
// fade as the lamp takes over, so the sky itself tells the night's arc —
// cold and waiting on the cover, golden and answered by the ending.
function drawAurora(ctx, state, time) {
  const strength = state.lampLit ? 0.16 : 1;
  const ribbons = [
    { baseY: 92, amp: 30, width: 66, color: "53,208,186", alpha: 0.11, speed: 0.00042, phase: 0 },
    { baseY: 134, amp: 36, width: 82, color: "94,234,212", alpha: 0.07, speed: 0.00031, phase: 2.1 },
    { baseY: 60, amp: 22, width: 46, color: "167,139,250", alpha: 0.07, speed: 0.00053, phase: 4.4 },
    { baseY: 172, amp: 26, width: 40, color: "255,209,102", alpha: 0.04, speed: 0.00026, phase: 1.2 },
  ];
  ctx.save();
  ctx.globalCompositeOperation = "lighter";
  for (const ribbon of ribbons) {
    for (let layer = 0; layer < 3; layer += 1) {
      ctx.beginPath();
      for (let x = -40; x <= 1320; x += 40) {
        const wave = Math.sin(x * 0.0042 + time * ribbon.speed + ribbon.phase) * ribbon.amp
          + Math.sin(x * 0.011 - time * ribbon.speed * 1.7 + ribbon.phase) * ribbon.amp * 0.32;
        const y = ribbon.baseY + wave + layer * ribbon.width * 0.22;
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (let x = 1320; x >= -40; x -= 40) {
        const wave = Math.sin(x * 0.0042 + time * ribbon.speed + ribbon.phase) * ribbon.amp
          + Math.sin(x * 0.011 - time * ribbon.speed * 1.7 + ribbon.phase) * ribbon.amp * 0.32;
        const taper = Math.sin((x + 40) / 1360 * Math.PI);
        ctx.lineTo(x, ribbon.baseY + wave + ribbon.width * (0.35 + taper * 0.85) + layer * ribbon.width * 0.22);
      }
      ctx.closePath();
      const fade = ctx.createLinearGradient(0, ribbon.baseY - ribbon.amp, 0, ribbon.baseY + ribbon.width * 1.7);
      fade.addColorStop(0, `rgba(${ribbon.color},${ribbon.alpha * strength * (1 - layer * 0.3)})`);
      fade.addColorStop(1, `rgba(${ribbon.color},0)`);
      ctx.fillStyle = fade;
      ctx.fill();
    }
    // Vertical rays shimmering down from the brightest ribbon edge.
    if (ribbon.alpha >= 0.1) {
      for (let i = 0; i < 26; i += 1) {
        const x = 30 + i * 50 + Math.sin(time * 0.0004 + i) * 12;
        const wave = Math.sin(x * 0.0042 + time * ribbon.speed + ribbon.phase) * ribbon.amp;
        const rayAlpha = (0.02 + 0.03 * Math.abs(Math.sin(time * 0.0011 + i * 1.7))) * strength;
        line(ctx, x, ribbon.baseY + wave + 6, x - 14, ribbon.baseY + wave + ribbon.width * 1.25,
          `rgba(${ribbon.color},${rayAlpha})`, 5);
      }
    }
  }
  // A slow shooting star crosses once in a while, never over the title.
  const starCycle = (time % 14000) / 14000;
  if (!state.lampLit && starCycle > 0.72 && starCycle < 0.8) {
    const t = (starCycle - 0.72) / 0.08;
    const sx = 620 + t * 360;
    const sy = 66 + t * 92;
    const tail = ctx.createLinearGradient(sx, sy, sx - 110, sy - 30);
    tail.addColorStop(0, `rgba(255,247,223,${0.9 * (1 - t)})`);
    tail.addColorStop(1, "rgba(255,247,223,0)");
    ctx.strokeStyle = tail;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - 110, sy - 30);
    ctx.stroke();
    ellipse(ctx, sx, sy, 3.5, 3.5, "#fff7df");
  }
  ctx.restore();
}

// Living foreground: gulls wheel over the channel, breath puffs curl in the
// cold fog, and spark motes drift around every lit lantern. Pure ambience —
// it never covers a hotspot label or gates a puzzle step.
function drawLivingHarbor(ctx, state, time) {
  for (let i = 0; i < 3; i += 1) {
    const speed = 0.016 + i * 0.004;
    const x = ((time * speed + i * 470) % 1500) - 110;
    const y = 238 + i * 44 + Math.sin(time * 0.0016 + i * 2.4) * 16;
    const flap = Math.sin(time * 0.014 + i * 2) * 9;
    const scale = 1 - i * 0.18;
    ctx.strokeStyle = "rgba(238,246,251,0.82)";
    ctx.lineWidth = 3.5 * scale;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 20 * scale, y - flap);
    ctx.quadraticCurveTo(x - 7 * scale, y + 5 * scale, x, y);
    ctx.quadraticCurveTo(x + 7 * scale, y + 5 * scale, x + 20 * scale, y - flap);
    ctx.stroke();
    ellipse(ctx, x, y + 2 * scale, 7 * scale, 4 * scale, "rgba(238,246,251,0.9)");
    polygon(ctx, [[x + 6 * scale, y], [x + 15 * scale, y + 2 * scale], [x + 6 * scale, y + 4 * scale]], "#ffb703");
  }

  const breathers = state.view === "lookout"
    ? [[state.playerX + 30, 402]]
    : [[308, 404], [state.playerX + 30, 402]];
  breathers.forEach(([bx, by], index) => {
    const cycle = ((time + index * 1700) % 3400) / 3400;
    if (cycle > 0.55) return;
    const t = cycle / 0.55;
    const drift = t * 34;
    const rise = t * 16;
    ctx.globalAlpha = 0.34 * (1 - t);
    ellipse(ctx, bx + drift, by - rise, 7 + t * 13, 5 + t * 8, "#e8f4fb");
    ellipse(ctx, bx + drift + 10 + t * 8, by - rise - 5, 5 + t * 9, 4 + t * 6, "#dceef8");
    ctx.globalAlpha = 1;
  });

  for (let i = 0; i < 22; i += 1) {
    const baseX = 90 + seeded(i + 610) * 1100;
    const rise = (time * (0.012 + seeded(i + 640) * 0.014) + seeded(i + 670) * 240) % 240;
    const x = baseX + Math.sin(time * 0.0012 + i * 1.9) * 16;
    const y = 598 - rise;
    const glow = 0.25 + 0.55 * Math.abs(Math.sin(time * 0.0024 + i * 2.3));
    ellipse(ctx, x, y, 2.2, 2.2, `rgba(255,214,120,${glow})`);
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
  // In the homecoming the three returning boats answer the welcome one by
  // one: their mast lamps flare in sequence after Mina's choice.
  const answered = state.view === "homecoming" && state.answeredAt
    ? Math.min(3, Math.floor((time - state.answeredAt) / 900) + 1)
    : state.view === "homecoming" ? 0 : 3;
  const returning = [
    [state.lampLit ? 792 : 742, boatY, 0.82, "#071a2c"],
    [state.lampLit ? 912 : 946, 492 + Math.cos(time * 0.001) * 3, 0.62, "#0a2238"],
    [118, 494 + Math.sin(time * 0.0014 + 2) * 2, 0.55, "#0a2238"],
  ];
  returning.forEach(([x, y, scale, hull], index) => {
    const lit = index < answered;
    drawBoat(ctx, x, y, scale, hull, lit ? "#ffe9a8" : "rgba(160,180,200,0.45)");
    if (lit && state.view === "homecoming") {
      const pulse = 0.5 + 0.5 * Math.sin(time * 0.005 + index * 2);
      ellipse(ctx, x, y - 62 * scale, 16 + pulse * 8, 16 + pulse * 8, "rgba(255,209,102,0.28)");
      ellipse(ctx, x, y + 48 * scale, 44 * scale, 5, "rgba(255,224,150,0.35)");
    }
  });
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

function drawFog(ctx, state, time) {
  const strength = state.lampLit ? 0.16 : 0.34;
  for (let i = 0; i < 9; i += 1) {
    const speed = 0.008 + (i % 3) * 0.004;
    const x = ((i * 271 + time * speed) % 1560) - 180;
    const y = 392 + (i % 4) * 48 + Math.sin(time * 0.0007 + i) * 7;
    ellipse(ctx, x, y, 150, 24, `rgba(214,232,244,${strength})`);
    ellipse(ctx, x + 92, y - 13, 105, 20, `rgba(226,240,248,${strength * 0.75})`);
    ellipse(ctx, x - 96, y + 8, 92, 17, `rgba(198,220,236,${strength * 0.65})`);
  }
}

function drawHarborDetails(ctx, state, time) {
  // String lights sagging from the keeper's shed toward the lamp.
  ctx.strokeStyle = "rgba(20,34,52,0.8)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(356, 392);
  ctx.quadraticCurveTo(640, 470, 922, 386);
  ctx.quadraticCurveTo(1010, 362, 1062, 318);
  ctx.stroke();
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const x = 356 + (922 - 356) * t;
    const y = 392 + (386 - 392) * t + Math.sin(t * Math.PI) * 58;
    const glow = 0.55 + 0.45 * Math.sin(time * 0.004 + i * 1.7);
    ellipse(ctx, x, y + 10, 13, 13, `rgba(255,209,102,${0.16 + glow * 0.18})`);
    ellipse(ctx, x, y + 10, 5, 7, i % 3 === 0 ? "#ffd166" : "#ffb4a2");
  }

  // Buoys bobbing in the channel, their lights doubled in the water.
  for (const [x, y, phase] of [[448, 522, 0], [700, 548, 2], [1218, 518, 4]]) {
    const bob = Math.sin(time * 0.0018 + phase) * 3;
    polygon(ctx, [[x - 13, y + bob], [x + 13, y + bob], [x + 7, y + 20 + bob], [x - 7, y + 20 + bob]], "#b33a2b");
    ellipse(ctx, x, y - 6 + bob, 6, 6, state.lampLit ? "#ffe29a" : "#ffb703");
    ellipse(ctx, x, y + 34, 18, 4, "rgba(255,209,102,0.28)");
  }

  // A drying fishing net and a hand-painted tide sign on the pier.
  ctx.strokeStyle = "rgba(217,195,154,0.55)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i += 1) {
    line(ctx, 150 + i * 16, 548, 138 + i * 16, 604, "rgba(217,195,154,0.45)", 2);
    line(ctx, 146, 556 + i * 9, 238, 548 + i * 9, "rgba(217,195,154,0.4)", 2);
  }
  ctx.fillStyle = "#5d3a22";
  roundedRect(ctx, 404, 520, 10, 76, 4);
  ctx.fill();
  ctx.fillStyle = "#f4d58a";
  roundedRect(ctx, 366, 492, 88, 30, 8);
  ctx.fill();
  ctx.fillStyle = "#173650";
  ctx.font = "800 14px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("LOW TIDE", 410, 512);
}

function drawLightPools(ctx, state, time) {
  // Warm pools and wet-board reflections tie the painted props into one
  // lantern-lit place instead of leaving them as separate cut-outs.
  const pools = [
    [150, 596, 150, 0.2],
    [366, 598, 104, 0.16],
    [694, 600, 126, state.cabinetOpen ? 0.2 : 0.1],
    [955, 600, 92, state.signalAnswered ? 0.24 : 0.15],
    [1102, 602, 150, state.lampLit ? 0.34 : 0.12],
  ];
  for (const [x, y, radius, alpha] of pools) {
    const flicker = 0.92 + Math.sin(time * 0.003 + x) * 0.08;
    const glow = ctx.createRadialGradient(x, y, 4, x, y, radius);
    glow.addColorStop(0, `rgba(255,205,105,${alpha * flicker})`);
    glow.addColorStop(1, "rgba(255,205,105,0)");
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.24);
    ctx.translate(-x, -y);
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 18; i += 1) {
    const x = 86 + seeded(i + 210) * 1110;
    const y = 610 + seeded(i + 260) * 42;
    ellipse(ctx, x, y, 18 + seeded(i + 300) * 34, 2.5, "rgba(255,225,165,0.13)");
  }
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

  if (!state.lensClean) {
    // Salt crust streaking the lens: the visual reason the beam would scatter.
    ctx.save();
    roundedRect(ctx, x - 52, 244, 104, 114, 18);
    ctx.clip();
    ctx.fillStyle = "rgba(240,248,252,0.42)";
    ctx.fillRect(x - 52, 244, 104, 114);
    for (let i = 0; i < 16; i += 1) {
      const sx = x - 48 + seeded(i + 41) * 96;
      line(ctx, sx, 248 + seeded(i + 7) * 30, sx - 8, 330 + seeded(i + 13) * 24, "rgba(255,255,255,0.55)", 4);
      ellipse(ctx, sx, 262 + seeded(i + 23) * 82, 7, 4, "rgba(255,255,255,0.65)");
    }
    ctx.restore();
    ctx.fillStyle = "#ffffff";
    ctx.font = "800 14px Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SALT FILM", x, 386);
  }

  if (state.lampLit) {
    const flicker = Math.sin(time * 0.018) * 4;
    polygon(ctx, [[x, 258 + flicker], [x + 27, 318], [x + 10, 348], [x - 12, 348], [x - 29, 318]], "#ff9f1c");
    polygon(ctx, [[x, 286 + flicker], [x + 15, 322], [x, 344], [x - 15, 322]], "#fff3b0");
  } else {
    ellipse(ctx, x, 326, 25, 18, state.lampOiled ? "#d99a35" : "#476b7d");
    line(ctx, x, 326, x, 292, "#26313d", 7);
    if (state.lampOiled && state.lensClean) {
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

// A small painted emotion badge floats by each character's head, so the
// story's feelings read in a still screenshot: Bram worried, Mina determined
// or focused mid-repair, everyone joyful when the boats come home.
function drawMoodBadge(ctx, x, y, mood, time, phase = 0) {
  const def = MOODS[mood];
  const floatY = y + Math.sin(time * 0.003 + phase) * 4;
  ellipse(ctx, x - 14, floatY + 20, 5, 5, "rgba(255,247,223,0.9)");
  ellipse(ctx, x - 7, floatY + 13, 7, 7, "rgba(255,247,223,0.95)");
  ctx.fillStyle = "rgba(255,247,223,0.97)";
  ctx.beginPath();
  ctx.arc(x, floatY, 21, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = def.color;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#173650";
  ctx.font = "900 22px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(def.glyph, x, floatY + 1);
  ctx.textBaseline = "alphabetic";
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

  const lanternRaised = state.talkedToBram || state.lampLit;
  const lanternHandX = x + (lanternRaised ? 92 : 78);
  const lanternHandY = (lanternRaised ? 466 : 502) + bob;
  line(ctx, x - 48, 452 + bob, x - 82, 516 + bob, "#d98e1d", 20);
  line(ctx, x + 48, 452 + bob, lanternHandX, lanternHandY, "#d98e1d", 20);
  ellipse(ctx, x - 84, 522 + bob, 13, 13, "#d99a6c");
  ellipse(ctx, lanternHandX, lanternHandY, 13, 13, "#d99a6c");
  // A pale rim on the lamp side keeps Bram readable against the shed.
  ctx.strokeStyle = "rgba(255,226,160,0.65)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 8, 478 + bob, 55, -0.9, 0.95);
  ctx.stroke();

  const sway = Math.sin(time * 0.0028) * 6;
  const lanternX = lanternHandX + 10 + sway;
  const lanternY = lanternHandY + 12;
  const lanternGlow = ctx.createRadialGradient(lanternX, lanternY + 24, 4, lanternX, lanternY + 24, 78);
  lanternGlow.addColorStop(0, "rgba(255,214,120,0.78)");
  lanternGlow.addColorStop(1, "rgba(255,214,120,0)");
  ctx.fillStyle = lanternGlow;
  ctx.fillRect(lanternX - 82, lanternY - 58, 164, 164);
  line(ctx, lanternHandX, lanternHandY, lanternX, lanternY, "#26313d", 4);
  ctx.fillStyle = "#26313d";
  roundedRect(ctx, lanternX - 18, lanternY, 36, 48, 8);
  ctx.fill();
  ctx.fillStyle = "#ffd166";
  roundedRect(ctx, lanternX - 11, lanternY + 8, 22, 30, 6);
  ctx.fill();

  ellipse(ctx, x, 392 + bob, 39, 44, "#d99a6c");
  ellipse(ctx, x - 27, 404 + bob, 9, 6, "rgba(190,90,55,0.35)");
  ellipse(ctx, x + 28, 404 + bob, 9, 6, "rgba(190,90,55,0.35)");
  line(ctx, x, 394 + bob, x - 3, 406 + bob, "#a96a42", 4);
  polygon(ctx, [[x - 34, 414 + bob], [x + 34, 414 + bob], [x + 20, 474 + bob], [x, 486 + bob], [x - 22, 474 + bob]], "#e8e2d4");
  line(ctx, x - 16, 428 + bob, x - 8, 468 + bob, "rgba(120,110,95,0.45)", 3);
  line(ctx, x + 15, 428 + bob, x + 7, 468 + bob, "rgba(120,110,95,0.45)", 3);
  const bramBlink = Math.sin(time * 0.0011) > 0.985;
  if (bramBlink) {
    line(ctx, x - 19, 390 + bob, x - 9, 390 + bob, "#17202a", 3);
    line(ctx, x + 10, 390 + bob, x + 20, 390 + bob, "#17202a", 3);
  } else {
    ellipse(ctx, x - 14, 390 + bob, 4, 5, "#17202a");
    ellipse(ctx, x + 15, 390 + bob, 4, 5, "#17202a");
  }
  // Worried brows until the lamp is lit, then relief.
  line(ctx, x - 22, state.lampLit ? 378 + bob : 382 + bob, x - 7, state.lampLit ? 376 + bob : 377 + bob, "#e8e2d4", 5);
  line(ctx, x + 22, state.lampLit ? 378 + bob : 382 + bob, x + 7, state.lampLit ? 376 + bob : 377 + bob, "#e8e2d4", 5);
  ctx.strokeStyle = "#7a4a2b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (state.lampLit) ctx.arc(x, 404 + bob, 13, 0.15 * Math.PI, 0.85 * Math.PI);
  else ctx.arc(x, 420 + bob, 11, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();
  ellipse(ctx, x, 350 + bob, 58, 15, "#173650");
  ctx.fillStyle = "#24507f";
  roundedRect(ctx, x - 38, 314 + bob, 76, 42, 18);
  ctx.fill();
  ellipse(ctx, x, 316 + bob, 38, 12, "#35d0ba");
  drawMoodBadge(ctx, x - 72, 322 + bob, state.lampLit ? "joyful" : "worried", time, 1.7);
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
  // The keeper's-promise ribbon Bram pins to her coat, colored by her answer.
  const ribbonColors = { lio: "#3a86ff", harbor: "#ffd166", prove: "#e4572e" };
  if (state.promise && ribbonColors[state.promise]) {
    const ribbon = ribbonColors[state.promise];
    const flutter = Math.sin(time * 0.007) * 3;
    polygon(ctx, [[x + 18, 452 + bob], [x + 40, 444 + bob + flutter], [x + 38, 462 + bob + flutter], [x + 18, 464 + bob]], ribbon);
    polygon(ctx, [[x + 18, 464 + bob], [x + 34, 472 + bob + flutter], [x + 24, 488 + bob + flutter], [x + 14, 474 + bob]], ribbon);
    ellipse(ctx, x + 18, 458 + bob, 7, 7, "#fff7df");
    ellipse(ctx, x + 18, 458 + bob, 3.5, 3.5, ribbon);
  }

  // Satchel and coat trim give Mina a keeper-in-training silhouette.
  ctx.fillStyle = "#7a4a2b";
  roundedRect(ctx, x - 66, 486 + bob, 34, 42, 9);
  ctx.fill();
  ctx.fillStyle = "#96603a";
  roundedRect(ctx, x - 66, 486 + bob, 34, 16, 8);
  ctx.fill();
  ellipse(ctx, x - 49, 510 + bob, 5, 5, "#ffd166");
  ctx.strokeStyle = "rgba(153,246,228,0.55)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 6, 482 + bob, 52, -0.85, 0.9);
  ctx.stroke();

  const armSwing = walking ? Math.sin(time * 0.018) * 14 : 0;
  const gesturing = !walking && (state.pose === "point" || state.selectedItem === "scarf" || state.selectedItem === "sparkKit"
    || (state.view === "lookout" && state.signalInput.length > 0));
  const raise = gesturing ? Math.sin(time * 0.006) * 8 : 0;
  line(ctx, x - 46, 450 + bob, x - 76, 512 + bob + armSwing, "#0f766e", 19);
  ellipse(ctx, x - 78, 518 + bob + armSwing, 12, 12, "#c97b4a");
  if (gesturing) {
    line(ctx, x + 46, 450 + bob, x + 92, 392 + bob + raise, "#0f766e", 19);
    ellipse(ctx, x + 96, 386 + bob + raise, 12, 12, "#c97b4a");
  } else {
    line(ctx, x + 46, 450 + bob, x + 78, 512 + bob - armSwing, "#0f766e", 19);
    ellipse(ctx, x + 80, 518 + bob - armSwing, 12, 12, "#c97b4a");
  }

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
  // Expression follows the emotional arc: worried brows and a wavy mouth at
  // the start, a firm determined line after the promise, narrowed focused
  // eyes while polishing, then hopeful sparkle and a joyful closed-eye grin.
  const mood = moodFor(state);
  const minaBlink = Math.sin(time * 0.0013 + 2) > 0.986;
  ctx.strokeStyle = "#17202a";
  ctx.lineWidth = 3.5;
  if (minaBlink || mood === "joyful") {
    for (const side of [1, -1]) {
      ctx.beginPath();
      ctx.arc(x + side * 13, mood === "joyful" ? 394 + bob : 388 + bob, 6,
        mood === "joyful" ? 1.15 * Math.PI : 0.15 * Math.PI,
        mood === "joyful" ? 1.85 * Math.PI : 0.85 * Math.PI);
      ctx.stroke();
    }
  } else if (mood === "focused") {
    line(ctx, x + 7, 390 + bob, x + 19, 390 + bob, "#17202a", 4);
    line(ctx, x - 19, 390 + bob, x - 7, 390 + bob, "#17202a", 4);
  } else {
    ellipse(ctx, x + face * 13, 390 + bob, 4, 6, "#17202a");
    ellipse(ctx, x - face * 13, 390 + bob, 4, 6, "#17202a");
    if (mood === "hopeful") {
      ellipse(ctx, x + face * 14, 387 + bob, 1.6, 1.6, "#ffffff");
      ellipse(ctx, x - face * 12, 387 + bob, 1.6, 1.6, "#ffffff");
    }
  }
  const brow = {
    worried: [384, 376], determined: [376, 383], focused: [379, 381],
    hopeful: [375, 374], joyful: [374, 373],
  }[mood];
  line(ctx, x + 21, brow[0] + bob, x + 6, brow[1] + bob, "#2b1b16", 4);
  line(ctx, x - 21, brow[0] + bob, x - 6, brow[1] + bob, "#2b1b16", 4);
  ctx.strokeStyle = "#6d3420";
  ctx.lineWidth = 4;
  ctx.beginPath();
  if (mood === "joyful") {
    ctx.arc(x + face * 3, 400 + bob, 13, 0.08 * Math.PI, 0.92 * Math.PI);
  } else if (mood === "hopeful") {
    ctx.arc(x + face * 3, 402 + bob, 11, 0.15 * Math.PI, 0.85 * Math.PI);
  } else if (mood === "determined") {
    ctx.moveTo(x - 8, 410 + bob);
    ctx.lineTo(x + 12, 408 + bob);
  } else if (mood === "focused") {
    ctx.arc(x + face * 3, 409 + bob, 4.5, 0, TAU);
  } else {
    ctx.moveTo(x - 9, 412 + bob);
    ctx.quadraticCurveTo(x - 3, 406 + bob, x + 3, 412 + bob);
    ctx.quadraticCurveTo(x + 9, 418 + bob, x + 14, 411 + bob);
  }
  ctx.stroke();
  const cheek = mood === "joyful" || mood === "hopeful" ? 0.65 : 0.4;
  ellipse(ctx, x + face * 25, 404 + bob, 8, 5, `rgba(244,114,182,${cheek})`);
  ellipse(ctx, x - face * 25, 404 + bob, 7, 5, `rgba(244,114,182,${cheek - 0.12})`);
  drawMoodBadge(ctx, x + 58, (x > 850 ? 320 : 302) + bob, mood, time, 0.4);
}

// Pip, the harbor cat, follows Mina through every viewpoint. She is the
// harbor's strictest judge and the only crew member who never panics.
function drawCat(ctx, state, time) {
  const x = state.catX ?? 364;
  const y = 592;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.32, 1.32);
  ctx.translate(-x, -y);
  const facing = state.playerX >= x ? 1 : -1;
  const tailWave = Math.sin(time * 0.006) * 10;
  const blink = Math.sin(time * 0.0016 + 4) > 0.985;
  ellipse(ctx, x, y + 4, 34, 7, "rgba(0,0,0,0.38)");
  // Tail curling up behind her, tip flicking.
  ctx.strokeStyle = "#26313d";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(x - facing * 24, y - 8);
  ctx.quadraticCurveTo(x - facing * 52, y - 26, x - facing * 44, y - 58 + tailWave);
  ctx.stroke();
  ellipse(ctx, x - facing * 44, y - 58 + tailWave, 7, 7, "#f4d58a");
  // Sitting body with a cream chest.
  ellipse(ctx, x, y - 22, 27, 26, "#26313d");
  ellipse(ctx, x + facing * 8, y - 18, 14, 19, "#f7ead0");
  line(ctx, x + facing * 14, y - 16, x + facing * 16, y + 2, "#26313d", 9);
  line(ctx, x - facing * 8, y - 14, x - facing * 10, y + 2, "#26313d", 9);
  ellipse(ctx, x + facing * 18, y + 3, 10, 5, "#f7ead0");
  ellipse(ctx, x - facing * 12, y + 3, 10, 5, "#26313d");
  // Head, ears, and an unimpressed harbor expression.
  const headX = x + facing * 10;
  const headY = y - 56;
  polygon(ctx, [[headX - 17, headY - 8], [headX - 13, headY - 30], [headX - 2, headY - 16]], "#26313d");
  polygon(ctx, [[headX + 17, headY - 8], [headX + 13, headY - 30], [headX + 2, headY - 16]], "#26313d");
  polygon(ctx, [[headX - 14, headY - 13], [headX - 12, headY - 25], [headX - 5, headY - 16]], "#f2a7bb");
  polygon(ctx, [[headX + 14, headY - 13], [headX + 12, headY - 25], [headX + 5, headY - 16]], "#f2a7bb");
  ellipse(ctx, headX, headY, 21, 19, "#26313d");
  ellipse(ctx, headX + facing * 4, headY + 7, 11, 8, "#f7ead0");
  if (blink) {
    line(ctx, headX - 11, headY - 2, headX - 4, headY - 2, "#ffd166", 3);
    line(ctx, headX + 5, headY - 2, headX + 12, headY - 2, "#ffd166", 3);
  } else {
    ellipse(ctx, headX - 7, headY - 2, 3.5, 5, "#ffd166");
    ellipse(ctx, headX + 9, headY - 2, 3.5, 5, "#ffd166");
    ellipse(ctx, headX - 7, headY - 2, 1.4, 3.4, "#17202a");
    ellipse(ctx, headX + 9, headY - 2, 1.4, 3.4, "#17202a");
  }
  polygon(ctx, [[headX + facing * 1, headY + 4], [headX + facing * 7, headY + 4], [headX + facing * 4, headY + 8]], "#e4572e");
  for (const side of [-1, 1]) {
    line(ctx, headX + side * 10, headY + 6, headX + side * 26, headY + 3, "rgba(247,234,208,0.75)", 2);
    line(ctx, headX + side * 10, headY + 9, headX + side * 25, headY + 11, "rgba(247,234,208,0.6)", 2);
  }
  // A brass collar bell, so the fog always knows where Pip is.
  ellipse(ctx, headX + facing * 2, headY + 20, 6, 6, "#ffd166");
  // Hearts float up when Mina stops to pet her.
  const heartAge = time - (state.catHeartAt || 0);
  if (heartAge >= 0 && heartAge < 1400) {
    const rise = heartAge * 0.045;
    ctx.globalAlpha = 1 - heartAge / 1400;
    for (const [dx, scale] of [[-14, 1], [12, 0.75]]) {
      const hx = headX + dx;
      const hy = headY - 42 - rise;
      ctx.fillStyle = "#ff8fab";
      ctx.beginPath();
      ctx.moveTo(hx, hy + 10 * scale);
      ctx.bezierCurveTo(hx - 14 * scale, hy - 4 * scale, hx - 6 * scale, hy - 14 * scale, hx, hy - 5 * scale);
      ctx.bezierCurveTo(hx + 6 * scale, hy - 14 * scale, hx + 14 * scale, hy - 4 * scale, hx, hy + 10 * scale);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawSignalMast(ctx, state, time) {
  const x = 955;
  ellipse(ctx, x, 600, 42, 10, "rgba(0,0,0,0.36)");
  line(ctx, x, 598, x, 318, "#2b1d17", 11);
  line(ctx, x - 34, 356, x + 34, 356, "#2b1d17", 8);
  line(ctx, x, 430, x - 38, 598, "rgba(43,29,23,0.75)", 6);
  line(ctx, x, 430, x + 38, 598, "rgba(43,29,23,0.75)", 6);
  const wave = Math.sin(time * 0.005) * 4;
  polygon(ctx, [[x, 322], [x + 52, 334 + wave], [x, 350]], "#35d0ba");
  polygon(ctx, [[x, 356], [x - 46, 366 - wave], [x, 380]], "#ffd166");
  const answered = state.signalAnswered;
  const glow = ctx.createRadialGradient(x, 402, 4, x, 402, 62);
  glow.addColorStop(0, answered ? "rgba(110,255,190,0.75)" : "rgba(255,209,102,0.72)");
  glow.addColorStop(1, "rgba(255,209,102,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(x - 66, 336, 132, 132);
  ctx.fillStyle = "#26313d";
  roundedRect(ctx, x - 19, 380, 38, 46, 9);
  ctx.fill();
  ctx.fillStyle = answered ? "#7bf1a8" : "#ffd166";
  roundedRect(ctx, x - 12, 388, 24, 30, 6);
  ctx.fill();
  ctx.fillStyle = "#f4d58a";
  roundedRect(ctx, x - 36, 448, 72, 26, 8);
  ctx.fill();
  ctx.fillStyle = "#173650";
  ctx.font = "800 14px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SIGNAL", x, 466);
}

function drawLookout(ctx, state, hotspots, hoverId, time) {
  drawSky(ctx, state, time);
  // Distant harbor silhouette on the left, lamp dark until the ending.
  polygon(ctx, [[0, 470], [0, 392], [70, 356], [150, 392], [150, 470]], "#10263e");
  polygon(ctx, [[118, 470], [142, 330], [166, 470]], "#0d2136");
  ellipse(ctx, 142, 322, 15, 15, state.lampLit ? "#ffe29a" : "#476b7d");
  for (const [wx, wy] of [[38, 420], [82, 438], [112, 414]]) {
    ctx.fillStyle = "#ffd166";
    roundedRect(ctx, wx, wy, 16, 20, 3);
    ctx.fill();
  }

  const sea = ctx.createLinearGradient(0, 440, 0, 680);
  sea.addColorStop(0, "#1d5b78");
  sea.addColorStop(0.55, "#123f63");
  sea.addColorStop(1, "#08243e");
  ctx.fillStyle = sea;
  ctx.fillRect(0, 440, 1280, 260);
  for (let row = 0; row < 11; row += 1) {
    const y = 468 + row * 20;
    ctx.strokeStyle = row % 2 ? "rgba(174,226,235,0.34)" : "rgba(255,235,180,0.22)";
    ctx.lineWidth = row % 3 === 0 ? 4 : 2;
    ctx.beginPath();
    for (let x = -30; x <= 1310; x += 46) {
      const waveY = y + Math.sin(x * 0.022 + time * 0.0018 + row * 1.3) * 5;
      if (x === -30) ctx.moveTo(x, waveY);
      else ctx.quadraticCurveTo(x - 20, waveY - 8, x, waveY);
    }
    ctx.stroke();
  }
  // Moon path glittering toward Lio's boat.
  for (let i = 0; i < 26; i += 1) {
    const gx = 620 + seeded(i + 90) * 360;
    const gy = 470 + seeded(i + 130) * 190;
    ellipse(ctx, gx, gy, 16 + seeded(i) * 22, 3, "rgba(255,240,190,0.28)");
  }
  drawFog(ctx, state, time);

  // Channel buoys marking the safe water.
  for (const [x, y, phase] of [[452, 540, 0], [902, 566, 2], [1086, 520, 4]]) {
    const bob = Math.sin(time * 0.0018 + phase) * 4;
    polygon(ctx, [[x - 16, y + bob], [x + 16, y + bob], [x + 8, y + 26 + bob], [x - 8, y + 26 + bob]], "#b33a2b");
    ellipse(ctx, x, y - 8 + bob, 7, 7, "#ffe29a");
    ellipse(ctx, x, y + 42, 22, 4, "rgba(255,209,102,0.3)");
  }

  // Lio's boat, large in the channel, lamp answering once signaled.
  const boatX = 675;
  const boatY = 486 + Math.sin(time * 0.0013) * 5;
  if (state.signalAnswered) {
    const beam = ctx.createLinearGradient(boatX, boatY - 120, 245, 400);
    beam.addColorStop(0, "rgba(255,224,138,0.4)");
    beam.addColorStop(1, "rgba(255,224,138,0)");
    ctx.fillStyle = beam;
    polygon(ctx, [[boatX, boatY - 138], [boatX, boatY - 104], [252, 428], [252, 382]], beam);
  }
  ctx.save();
  ctx.translate(boatX, boatY);
  ctx.rotate(Math.sin(time * 0.0013) * 0.02);
  polygon(ctx, [[-150, 26], [150, 26], [104, 82], [-104, 82]], "#071a2c");
  polygon(ctx, [[-150, 26], [150, 26], [138, 44], [-138, 44]], "#b33a2b");
  line(ctx, 0, 26, 0, -150, "#071a2c", 9);
  polygon(ctx, [[8, -142], [8, 18], [118, 18]], "rgba(238,244,248,0.94)");
  polygon(ctx, [[-9, -116], [-9, 18], [-92, 18]], "rgba(203,222,235,0.85)");
  // Sail seams, a patched corner, and rigging keep the boat from reading flat.
  line(ctx, 12, -104, 82, 16, "rgba(90,120,145,0.4)", 3);
  line(ctx, 12, -62, 102, 16, "rgba(90,120,145,0.32)", 3);
  line(ctx, -12, -78, -66, 16, "rgba(90,120,145,0.35)", 3);
  polygon(ctx, [[62, -18], [92, 16], [48, 16]], "rgba(244,184,96,0.72)");
  line(ctx, 0, -148, -142, 24, "rgba(7,26,44,0.72)", 3);
  line(ctx, 0, -148, 142, 24, "rgba(7,26,44,0.72)", 3);
  ellipse(ctx, 0, -160, 11, 11, state.signalAnswered ? "#ffe29a" : "#ffb703");
  ellipse(ctx, 0, -160, 26, 26, "rgba(255,209,102,0.28)");
  // Lio at the tiller, waving once the signal lands.
  ellipse(ctx, 74, -6, 17, 20, "#c97b4a");
  ctx.fillStyle = "#173650";
  ctx.beginPath();
  ctx.arc(74, -18, 18, Math.PI, 0);
  ctx.fill();
  line(ctx, 54, -18, 94, -18, "#ffd166", 5);
  ellipse(ctx, 68, -7, 2.5, 3.5, "#17202a");
  ellipse(ctx, 80, -7, 2.5, 3.5, "#17202a");
  ctx.strokeStyle = "#6d3420";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(74, 0, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  polygon(ctx, [[52, 26], [58, -2], [90, -2], [98, 26]], "#e4572e");
  line(ctx, 60, 8, 92, 8, "#ffd166", 5);
  const waveArm = state.signalAnswered ? Math.sin(time * 0.008) * 16 : 0;
  line(ctx, 88, 4, 116, -34 + waveArm, "#e4572e", 11);
  ellipse(ctx, 118, -38 + waveArm, 8, 8, "#c97b4a");
  ctx.restore();
  ellipse(ctx, boatX, boatY + 96, 150, 10, "rgba(255,235,180,0.18)");
  // Wake and lamp reflection anchor the boat in the channel.
  for (let i = 0; i < 5; i += 1) {
    ctx.strokeStyle = `rgba(205,235,244,${0.34 - i * 0.05})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(boatX - 40 - i * 34, boatY + 92 + i * 7, 74 + i * 28, 8 + i * 2, 0, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }
  for (let i = 0; i < 9; i += 1) {
    ellipse(ctx, boatX - 18 + seeded(i + 400) * 42, boatY + 104 + i * 10, 18 - i, 2.5, "rgba(255,224,150,0.3)");
  }

  // Foreground pier edge.
  polygon(ctx, [[0, 636], [1280, 606], [1280, 800], [0, 800]], "#3b2a22");
  polygon(ctx, [[0, 636], [1280, 606], [1280, 652], [0, 690]], "#6b4930");
  for (let i = 0; i < 15; i += 1) {
    line(ctx, i * 92 - 20, 688 - i * 2, i * 92 + 70, 624 - i * 1.4, "rgba(35,20,14,0.5)", 4);
  }
  ctx.strokeStyle = "rgba(238,205,150,0.7)";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(30, 618);
  ctx.quadraticCurveTo(360, 652, 700, 612);
  ctx.quadraticCurveTo(1000, 646, 1250, 600);
  ctx.stroke();

  // Signal lantern on its post, flashing toward the boat when used.
  const flashAge = time - (state.signalFlashAt || 0);
  const flashing = flashAge >= 0 && flashAge < (state.signalFlashKind === "long" ? 650 : 340);
  if (flashing) {
    const beam = ctx.createLinearGradient(245, 404, boatX, boatY - 120);
    beam.addColorStop(0, "rgba(255,230,150,0.66)");
    beam.addColorStop(1, "rgba(255,230,150,0)");
    ctx.fillStyle = beam;
    polygon(ctx, [[252, 386], [252, 424], [boatX, boatY - 96], [boatX, boatY - 150]], beam);
  }
  line(ctx, 245, 640, 245, 452, "#2b1d17", 14);
  line(ctx, 245, 520, 196, 640, "rgba(43,29,23,0.8)", 8);
  line(ctx, 245, 520, 294, 640, "rgba(43,29,23,0.8)", 8);
  const lanternGlow = ctx.createRadialGradient(245, 404, 6, 245, 404, flashing ? 150 : 84);
  lanternGlow.addColorStop(0, flashing ? "rgba(255,236,170,0.95)" : "rgba(255,209,102,0.72)");
  lanternGlow.addColorStop(1, "rgba(255,209,102,0)");
  ctx.fillStyle = lanternGlow;
  ctx.fillRect(95, 254, 300, 300);
  ctx.fillStyle = "#26313d";
  roundedRect(ctx, 208, 356, 74, 96, 14);
  ctx.fill();
  ctx.fillStyle = flashing || state.signalAnswered ? "#fff3b0" : "#ffd166";
  roundedRect(ctx, 220, 368, 50, 72, 10);
  ctx.fill();
  line(ctx, 245, 368, 245, 440, "#26313d", 7);
  polygon(ctx, [[196, 360], [245, 322], [294, 360]], "#b33a2b");
  // Signal progress pips under the lantern.
  for (let i = 0; i < 3; i += 1) {
    const done = state.signalAnswered || i < state.signalInput.length;
    ellipse(ctx, 218 + i * 27, 478, 9, 9, done ? "#7bf1a8" : "rgba(255,247,223,0.35)");
  }
  ctx.fillStyle = "#fff7df";
  ctx.font = "800 14px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("2 SHORT · 1 LONG", 245, 508);

  // Tide gauge with its falling needle and red danger band.
  line(ctx, 961, 640, 961, 470, "#20384f", 16);
  ctx.fillStyle = "#f7ead0";
  roundedRect(ctx, 918, 340, 86, 150, 14);
  ctx.fill();
  ctx.strokeStyle = "#8a5a2b";
  ctx.lineWidth = 7;
  ctx.stroke();
  for (let i = 0; i <= 6; i += 1) {
    const y = 362 + i * 19;
    line(ctx, 934, y, i % 3 === 0 ? 962 : 950, y, i >= 5 ? "#b33a2b" : "#35506b", 4);
  }
  ctx.fillStyle = "rgba(179,58,43,0.35)";
  ctx.fillRect(924, 448, 74, 36);
  const needleY = 386 + Math.sin(time * 0.0006) * 5 + (state.signalAnswered ? 18 : 0);
  polygon(ctx, [[986, needleY], [962, needleY - 9], [962, needleY + 9]], "#b33a2b");
  ctx.fillStyle = "#173650";
  ctx.font = "800 15px Arial, sans-serif";
  ctx.fillText("TIDE", 961, 516);

  // Return signpost.
  line(ctx, 1166, 640, 1166, 500, "#2b1d17", 12);
  ctx.fillStyle = "#f4d58a";
  roundedRect(ctx, 1096, 462, 140, 34, 10);
  ctx.fill();
  ctx.fillStyle = "#173650";
  ctx.font = "800 16px Arial, sans-serif";
  ctx.fillText("← PIER", 1166, 485);

  drawMina(ctx, state, time);
  drawCat(ctx, state, time);
  drawHotspotLabels(ctx, hotspots, hoverId, state, time);
}

function drawHomecoming(ctx, state, hotspots, hoverId, time) {
  drawSky(ctx, state, time);
  drawSeaAndCliffs(ctx, state, time);
  // The harbor beam sweeps in from the lamp behind the viewer, laying a
  // golden road on the water for the returning boats.
  const beam = ctx.createLinearGradient(1280, 240, 420, 520);
  beam.addColorStop(0, "rgba(255,224,138,0.5)");
  beam.addColorStop(1, "rgba(255,224,138,0)");
  ctx.fillStyle = beam;
  polygon(ctx, [[1280, 210], [1280, 330], [430, 560], [430, 470]], beam);
  for (let i = 0; i < 22; i += 1) {
    const gx = 470 + seeded(i + 500) * 640;
    const gy = 486 + seeded(i + 540) * 120;
    ellipse(ctx, gx, gy, 18 + seeded(i) * 24, 3, "rgba(255,224,150,0.32)");
  }
  drawFog(ctx, state, time);
  drawPier(ctx);
  drawLightPools(ctx, state, time);

  // Fog bell on its frame, ready to say welcome instead of warning.
  const bellX = 151;
  line(ctx, bellX - 44, 602, bellX - 34, 356, "#2b1d17", 13);
  line(ctx, bellX + 44, 602, bellX + 34, 356, "#2b1d17", 13);
  line(ctx, bellX - 56, 356, bellX + 56, 356, "#2b1d17", 12);
  line(ctx, bellX - 44, 470, bellX + 44, 470, "rgba(43,29,23,0.7)", 7);
  const swing = state.welcomeChoice === "bell" ? Math.sin(time * 0.01) * 10 : Math.sin(time * 0.002) * 2;
  ctx.save();
  ctx.translate(bellX, 362);
  ctx.rotate(swing * 0.012);
  const bellGrad = ctx.createLinearGradient(-40, 0, 40, 0);
  bellGrad.addColorStop(0, "#b97a1e");
  bellGrad.addColorStop(0.5, "#ffd166");
  bellGrad.addColorStop(1, "#a86614");
  ctx.fillStyle = bellGrad;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-34, 44, -42, 92);
  ctx.lineTo(42, 92);
  ctx.quadraticCurveTo(34, 44, 16, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#7a4d0d";
  ctx.lineWidth = 5;
  ctx.stroke();
  ellipse(ctx, 0, 96, 44, 9, "#e8a83e");
  ellipse(ctx, swing * 0.7, 112, 9, 9, "#5d3a08");
  ctx.restore();
  line(ctx, bellX + 34, 362, bellX + 48, 520, "#d9c39a", 5);
  ellipse(ctx, bellX + 49, 528, 7, 10, "#b33a2b");
  if (state.welcomeChoice === "bell") {
    for (let i = 0; i < 3; i += 1) {
      const radius = 62 + ((time * 0.05 + i * 34) % 102);
      ctx.strokeStyle = `rgba(255,224,150,${0.55 - radius / 260})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(bellX, 430, radius, -0.7, 0.9);
      ctx.stroke();
    }
  }
  ctx.fillStyle = "#f4d58a";
  roundedRect(ctx, bellX - 52, 540, 104, 28, 9);
  ctx.fill();
  ctx.fillStyle = "#173650";
  ctx.font = "800 15px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("FOG BELL", bellX, 559);

  // Mooring post and rope: loose loop until tied, taut line to the bow after.
  const postX = 710;
  ctx.fillStyle = "#2b1d17";
  roundedRect(ctx, postX - 15, 496, 30, 112, 9);
  ctx.fill();
  ellipse(ctx, postX, 496, 21, 9, "#7a5638");
  ctx.strokeStyle = "#d9c39a";
  ctx.lineWidth = 6;
  if (state.boatTied) {
    ctx.beginPath();
    ctx.moveTo(postX + 8, 512);
    ctx.quadraticCurveTo(772, 548, 838, 528);
    ctx.stroke();
    ellipse(ctx, postX + 10, 512, 10, 8, "#e8d5ae");
  } else {
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.ellipse(postX + 34, 588 - i * 8, 40 - i * 7, 11, 0, 0, TAU);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(postX + 30, 580);
    ctx.quadraticCurveTo(790, 560, 838, 534);
    ctx.stroke();
  }
  if (state.homecomingDone && state.promise) {
    // The promise ribbon, knotted to the mooring post where every
    // returning boat can see it.
    const ribbonColors = { lio: "#3a86ff", harbor: "#ffd166", prove: "#e4572e" };
    const ribbon = ribbonColors[state.promise] ?? "#3a86ff";
    const flutter = Math.sin(time * 0.008) * 6;
    polygon(ctx, [[postX - 4, 500], [postX + 44, 488 + flutter], [postX + 48, 508 + flutter], [postX + 2, 516]], ribbon);
    polygon(ctx, [[postX - 2, 514], [postX + 30, 528 + flutter], [postX + 18, 546 + flutter], [postX - 6, 530]], ribbon);
    ellipse(ctx, postX, 506, 8, 8, ribbon);
    ellipse(ctx, postX, 506, 3.5, 3.5, "#fff7df");
  }

  // Lio's boat docked in the foreground, Lio standing and waving.
  const bob = Math.sin(time * 0.0016) * 4;
  ctx.save();
  ctx.translate(0, bob);
  polygon(ctx, [[792, 524], [1172, 524], [1092, 606], [856, 606]], "#071a2c");
  polygon(ctx, [[792, 524], [1172, 524], [1150, 548], [814, 548]], "#b33a2b");
  line(ctx, 992, 524, 992, 338, "#071a2c", 9);
  polygon(ctx, [[1000, 348], [1000, 516], [1112, 516]], "rgba(238,244,248,0.94)");
  polygon(ctx, [[984, 378], [984, 516], [898, 516]], "rgba(203,222,235,0.85)");
  polygon(ctx, [[1052, 452], [1086, 516], [1038, 516]], "rgba(244,184,96,0.72)");
  line(ctx, 992, 340, 806, 520, "rgba(7,26,44,0.72)", 3);
  line(ctx, 992, 340, 1158, 520, "rgba(7,26,44,0.72)", 3);
  ellipse(ctx, 992, 326, 12, 12, "#ffe29a");
  ellipse(ctx, 992, 326, 30, 30, "rgba(255,209,102,0.3)");
  // Lio at the rail.
  const lioX = 918;
  line(ctx, lioX - 10, 486, lioX - 14, 528, "#26313d", 13);
  line(ctx, lioX + 12, 486, lioX + 18, 528, "#26313d", 13);
  polygon(ctx, [[lioX - 26, 492], [lioX - 18, 438], [lioX + 22, 438], [lioX + 30, 492]], "#e4572e");
  line(ctx, lioX - 20, 458, lioX + 24, 458, "#ffd166", 6);
  const waveArm = Math.sin(time * 0.009) * 18;
  line(ctx, lioX + 20, 448, lioX + 56, 402 + waveArm, "#e4572e", 12);
  ellipse(ctx, lioX + 59, 398 + waveArm, 9, 9, "#c97b4a");
  line(ctx, lioX - 20, 448, lioX - 44, 486, "#e4572e", 12);
  ellipse(ctx, lioX - 46, 490, 9, 9, "#c97b4a");
  ellipse(ctx, lioX, 414, 21, 24, "#c97b4a");
  ctx.fillStyle = "#173650";
  ctx.beginPath();
  ctx.arc(lioX, 400, 22, Math.PI, 0);
  ctx.fill();
  line(ctx, lioX - 26, 400, lioX + 26, 400, "#ffd166", 6);
  ellipse(ctx, lioX - 8, 414, 3, 4, "#17202a");
  ellipse(ctx, lioX + 8, 414, 3, 4, "#17202a");
  ctx.strokeStyle = "#6d3420";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(lioX, 420, 9, 0.12 * Math.PI, 0.88 * Math.PI);
  ctx.stroke();
  ellipse(ctx, lioX - 15, 424, 6, 4, "rgba(244,114,182,0.5)");
  ellipse(ctx, lioX + 15, 424, 6, 4, "rgba(244,114,182,0.5)");
  ctx.restore();
  drawMoodBadge(ctx, lioX, 352, "joyful", time, 3.1);
  ellipse(ctx, 982, 622, 190, 10, "rgba(255,235,180,0.2)");

  drawBram(ctx, state, time);
  drawMina(ctx, state, time);
  drawCat(ctx, state, time);
  if (state.welcomeChoice === "scarf") {
    // Bram's blue scarf streaming from Mina's raised hand.
    const handX = state.playerX + 96;
    const handY = 386 + Math.sin(time * 0.006) * 8;
    const flutter = Math.sin(time * 0.012) * 14;
    polygon(ctx, [[handX, handY], [handX + 88, handY - 26 + flutter], [handX + 96, handY + 8 + flutter], [handX + 6, handY + 22]], "#3a86ff");
    line(ctx, handX + 8, handY + 6, handX + 90, handY - 8 + flutter, "#bde0fe", 5);
  }
  if (state.welcomeChoice === "lantern") {
    const glow = ctx.createRadialGradient(380, 490, 6, 380, 490, 150);
    glow.addColorStop(0, "rgba(255,230,160,0.75)");
    glow.addColorStop(1, "rgba(255,230,160,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(230, 340, 300, 300);
  }
  drawHotspotLabels(ctx, hotspots, hoverId, state, time);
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

function drawHotspotLabels(ctx, hotspots, hoverId, state, time) {
  ctx.textAlign = "center";
  for (const spot of hotspots) {
    const active = spot.id === hoverId || spot.id === state.focusedHotspotId;
    const pulse = 0.5 + 0.5 * Math.sin(time * 0.004 + spot.labelX);
    ctx.strokeStyle = active ? "rgba(255,209,102,0.95)" : `rgba(255,209,102,${0.35 + pulse * 0.4})`;
    ctx.lineWidth = active ? 4 : 3;
    ctx.beginPath();
    ctx.ellipse(spot.x + spot.width / 2, spot.y + spot.height - 4, 26 + pulse * 10, 8 + pulse * 3, 0, 0, TAU);
    ctx.stroke();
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

    if (active) {
      ctx.strokeStyle = "rgba(255,209,102,0.95)";
      ctx.lineWidth = 4;
      ctx.setLineDash([8, 7]);
      roundedRect(ctx, spot.x, spot.y, spot.width, spot.height, 22);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

// Painted deed feedback: expanding harbor rings, deterministic star motes
// and a rising label pill where the action happened. It lives ~2.2s, so a
// screenshot taken mid-deed and a player mid-puzzle both read it at a glance.
function drawFeedback(ctx, state, time) {
  const fb = state.feedback;
  if (!fb) return;
  const age = time - fb.at;
  if (age < 0 || age > 2200) return;
  const t = age / 2200;
  const alpha = t < 0.12 ? t / 0.12 : 1 - Math.max(0, (t - 0.74) / 0.26);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  for (let ring = 0; ring < 3; ring += 1) {
    const rt = Math.max(0, Math.min(1, t * 1.5 - ring * 0.16));
    if (rt <= 0) continue;
    ctx.strokeStyle = fb.color;
    ctx.lineWidth = 4 - ring;
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha)) * (1 - rt) * 0.9;
    ctx.beginPath();
    ctx.ellipse(fb.x, fb.y + 26, 24 + rt * 92, 9 + rt * 30, 0, 0, TAU);
    ctx.stroke();
  }
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  for (let i = 0; i < 16; i += 1) {
    const angle = seeded(i * 3 + fb.x) * TAU;
    const dist = 18 + t * (64 + seeded(i * 7 + fb.y) * 58);
    const px = fb.x + Math.cos(angle) * dist;
    const py = fb.y - 6 + Math.sin(angle) * dist * 0.62 - t * 34;
    const r = 3.2 + seeded(i * 11) * 3.4;
    ctx.fillStyle = i % 3 === 0 ? "#fff7df" : fb.color;
    ctx.beginPath();
    ctx.moveTo(px, py - r * 1.7);
    ctx.quadraticCurveTo(px, py, px + r * 1.7, py);
    ctx.quadraticCurveTo(px, py, px, py + r * 1.7);
    ctx.quadraticCurveTo(px, py, px - r * 1.7, py);
    ctx.quadraticCurveTo(px, py, px, py - r * 1.7);
    ctx.fill();
  }
  const rise = Math.min(1, t * 2.4) * 26;
  ctx.font = "900 17px Arial, sans-serif";
  ctx.textAlign = "center";
  const width = ctx.measureText(fb.text).width + 34;
  const x = Math.max(10, Math.min(1280 - width - 10, fb.x - width / 2));
  const y = fb.y - 58 - rise;
  ctx.fillStyle = "rgba(5,18,34,0.9)";
  roundedRect(ctx, x, y, width, 38, 19);
  ctx.fill();
  ctx.strokeStyle = fb.color;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#fff7df";
  ctx.fillText(fb.text, x + width / 2, y + 25);
  ctx.restore();
}

export function drawScene(ctx, state, hotspots, hoverId, time) {
  ctx.clearRect(0, 0, 1280, 800);
  if (state.view === "lookout" || state.view === "homecoming") {
    if (state.view === "lookout") drawLookout(ctx, state, hotspots, hoverId, time);
    else drawHomecoming(ctx, state, hotspots, hoverId, time);
    drawLivingHarbor(ctx, state, time);
    drawFeedback(ctx, state, time);
    const lookoutVignette = ctx.createRadialGradient(640, 390, 280, 640, 420, 820);
    lookoutVignette.addColorStop(0, "rgba(0,0,0,0)");
    lookoutVignette.addColorStop(1, "rgba(0,0,0,0.34)");
    ctx.fillStyle = lookoutVignette;
    ctx.fillRect(0, 0, 1280, 800);
    return;
  }
  drawSky(ctx, state, time);
  drawSeaAndCliffs(ctx, state, time);
  drawFog(ctx, state, time);
  drawWorkshop(ctx, state, time);
  drawPier(ctx);
  drawLightPools(ctx, state, time);
  drawHarborDetails(ctx, state, time);
  drawOilCask(ctx, state);
  drawCabinet(ctx, state);
  drawTideClock(ctx, time);
  drawSignalMast(ctx, state, time);
  drawHarborLamp(ctx, state, time);
  drawGull(ctx, time);
  drawCratesAndRope(ctx);
  drawBram(ctx, state, time);
  drawMina(ctx, state, time);
  drawCat(ctx, state, time);
  drawLivingHarbor(ctx, state, time);
  drawHotspotLabels(ctx, hotspots, hoverId, state, time);
  drawFeedback(ctx, state, time);

  const vignette = ctx.createRadialGradient(640, 390, 280, 640, 420, 820);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.34)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, 1280, 800);
}
