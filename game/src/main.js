import { drawScene } from "./art.js";
import { DIALOGUE_CHOICES, HOTSPOTS, ITEM_DEFS, hintFor, objectiveFor } from "./story.js";

const canvas = document.querySelector("#scene");
const ctx = canvas.getContext("2d");
const stage = document.querySelector("#stage");
const tooltip = document.querySelector("#tooltip");
const speakerEl = document.querySelector("#speaker");
const dialogueEl = document.querySelector("#dialogue-text");
const choicesEl = document.querySelector("#choices");
const objectiveEl = document.querySelector("#objective-text");
const inventoryEl = document.querySelector("#inventory-items");
const statusEl = document.querySelector("#status");
const endingEl = document.querySelector("#ending");
const soundButton = document.querySelector("#sound-button");

const ITEM_ICONS = {
  key: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="20" cy="32" r="13" fill="none" stroke="#ffd166" stroke-width="7"/><path d="M32 32h24M48 32v12M58 32v8" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/></svg>`,
  flask: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M26 8h12v10l8 10v24a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V28l8-10z" fill="#9fc7d8" stroke="#eaf6ff" stroke-width="3"/><path d="M20 42h24" stroke="#eaf6ff" stroke-width="4"/></svg>`,
  fullFlask: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M26 8h12v10l8 10v24a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V28l8-10z" fill="#f4a261" stroke="#ffe8b6" stroke-width="3"/><path d="M20 34c8 6 16-4 24 2v16a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="#ffb703"/></svg>`,
  flint: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 44 42 14l10 10-30 30z" fill="#d7dee8"/><path d="M14 52 34 32l14 14-12 10z" fill="#26313d"/><path d="M46 8l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffd166"/></svg>`,
  wick: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 52c14-4 8-14 18-18s8-14 18-20" fill="none" stroke="#fff4d6" stroke-width="8" stroke-linecap="round"/><path d="M18 52c14-4 8-14 18-18s8-14 18-20" fill="none" stroke="#d9b77c" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round"/></svg>`,
  sparkKit: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="24" width="44" height="30" rx="8" fill="#7a4a2b"/><path d="M18 24c6-12 22-12 28 0" fill="none" stroke="#ffd166" stroke-width="6"/><path d="M32 6l3 10 10 3-10 3-3 10-3-10-10-3 10-3z" fill="#ffd166"/></svg>`,
};

let state;
let hoverId = null;
let pendingAction = null;
let audioContext = null;
let lastFrame = performance.now();

function freshState() {
  return {
    playerX: 452,
    targetX: 452,
    facing: 1,
    inventory: ["key", "flask"],
    selectedItem: null,
    talkedToBram: false,
    cabinetOpen: false,
    tookCabinetItems: false,
    lampOiled: false,
    lampLit: false,
    soundOn: true,
    bramTopics: new Set(),
  };
}

function resetGame(shot = "") {
  state = freshState();
  pendingAction = null;
  hoverId = null;
  endingEl.hidden = true;
  choicesEl.hidden = true;
  choicesEl.replaceChildren();

  if (shot === "dialogue") {
    state.playerX = 420;
    state.targetX = 420;
    state.talkedToBram = true;
    state.inventory = ["key", "fullFlask"];
    say("Bram", "“Oil first, Mina. A dry lamp only smokes — and Lio is still out beyond the fog.”", true);
  } else if (shot === "cabinet") {
    state.playerX = 612;
    state.targetX = 612;
    state.talkedToBram = true;
    state.cabinetOpen = true;
    state.tookCabinetItems = true;
    state.inventory = ["key", "fullFlask", "flint", "wick"];
    state.selectedItem = "flint";
    say("Mina", "“Flint, steel and a clean wick. If I wrap them together, I can carry the spark safely.”");
  } else if (shot === "ending") {
    state.playerX = 980;
    state.targetX = 980;
    state.talkedToBram = true;
    state.cabinetOpen = true;
    state.tookCabinetItems = true;
    state.lampOiled = true;
    state.lampLit = true;
    state.inventory = ["key", "sparkKit"];
    endingEl.hidden = false;
    say("Bram", "“There she is. The harbor remembers its way home.”");
  } else {
    say("Bram, the old keeper", "“Mina, the lamp died with the tide. No light, no safe boats.”");
  }

  renderInventory();
  updateObjective();
  updateSoundButton();
}

function say(speaker, line, showChoices = false) {
  speakerEl.textContent = speaker;
  dialogueEl.textContent = line;
  statusEl.textContent = `${speaker}: ${line}`;
  if (showChoices) renderChoices();
  else {
    choicesEl.hidden = true;
    choicesEl.replaceChildren();
  }
}

function renderChoices() {
  choicesEl.replaceChildren();
  for (const choice of DIALOGUE_CHOICES) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = choice.text;
    button.addEventListener("click", () => {
      state.talkedToBram = true;
      state.bramTopics.add(choice.id);
      playTone(choice.id === "leave" ? 520 : 392, 0.09, "sine");
      say(choice.speaker, choice.line, choice.id !== "leave");
      updateObjective();
    });
    choicesEl.append(button);
  }
  choicesEl.hidden = false;
}

function updateObjective() {
  objectiveEl.textContent = objectiveFor(state);
}

function renderInventory() {
  inventoryEl.replaceChildren();
  for (const itemId of state.inventory) {
    const def = ITEM_DEFS[itemId];
    const button = document.createElement("button");
    button.type = "button";
    button.className = `item${state.selectedItem === itemId ? " selected" : ""}`;
    button.dataset.item = itemId;
    button.setAttribute("aria-pressed", String(state.selectedItem === itemId));
    button.innerHTML = `${ITEM_ICONS[itemId]}<span>${def.name}</span>`;
    button.addEventListener("click", () => useInventoryItem(itemId));
    inventoryEl.append(button);
  }
}

function selectItem(itemId) {
  state.selectedItem = itemId;
  renderInventory();
}

function removeItem(itemId) {
  state.inventory = state.inventory.filter((item) => item !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

function replaceItem(oldId, newId) {
  state.inventory = state.inventory.map((item) => item === oldId ? newId : item);
  if (state.selectedItem === oldId) state.selectedItem = newId;
}

function useInventoryItem(itemId) {
  ensureAudio();
  const selected = state.selectedItem;
  const pair = new Set([selected, itemId]);
  if (selected && selected !== itemId && pair.has("flint") && pair.has("wick")) {
    removeItem("flint");
    removeItem("wick");
    state.inventory.push("sparkKit");
    selectItem("sparkKit");
    playChime([523, 659, 784]);
    say("Mina", "“Flint against steel, wick tucked close. One spark kit, ready when the lamp is.”");
    renderInventory();
    updateObjective();
    return;
  }

  selectItem(itemId);
  playTone(440, 0.06, "triangle");
  say("Mina", ITEM_DEFS[itemId].examine);
}

function ensureAudio() {
  if (!state.soundOn) return null;
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  }
  if (audioContext.state === "suspended") audioContext.resume();
  return audioContext;
}

function playTone(frequency, duration = 0.12, type = "sine", delay = 0) {
  const audio = ensureAudio();
  if (!audio) return;
  const start = audio.currentTime + delay;
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.12, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  oscillator.connect(gain).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration + 0.03);
}

function playChime(notes) {
  notes.forEach((note, index) => playTone(note, 0.22, "sine", index * 0.09));
}

function updateSoundButton() {
  soundButton.textContent = state.soundOn ? "Sound on" : "Sound off";
  soundButton.setAttribute("aria-pressed", String(state.soundOn));
}

function hotspotAt(x, y) {
  return [...HOTSPOTS].reverse().find((spot) => (
    x >= spot.x && x <= spot.x + spot.width && y >= spot.y && y <= spot.y + spot.height
  )) ?? null;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * 1280 / rect.width,
    y: (event.clientY - rect.top) * 800 / rect.height,
    clientX: event.clientX - rect.left,
    clientY: event.clientY - rect.top,
  };
}

function walkToSpot(spot) {
  state.targetX = spot.walkX;
  state.facing = spot.walkX >= state.playerX ? 1 : -1;
  pendingAction = { spotId: spot.id, itemId: state.selectedItem };
  playTone(330, 0.05, "triangle");
}

function interact(spot, itemId = state.selectedItem) {
  ensureAudio();
  if (spot.id === "bram") return talkToBram(itemId);
  if (spot.id === "oil-cask") return useOilCask(itemId);
  if (spot.id === "cabinet") return useCabinet(itemId);
  if (spot.id === "tide-clock") return examineTideClock(itemId);
  if (spot.id === "harbor-lamp") return useHarborLamp(itemId);
}

function talkToBram(itemId) {
  state.talkedToBram = true;
  if (state.lampLit) {
    say("Bram", "“You brought the light back, Mina. Lio will owe you a song and probably a fish.”");
  } else if (itemId === "fullFlask") {
    say("Bram", "“Good. That oil belongs in the lamp reservoir, not on my boots.”");
  } else if (itemId === "sparkKit") {
    say("Bram", state.lampOiled
      ? "“Now strike it at the lamp. Gently — courage, not fireworks.”"
      : "“A fine spark kit. Oil the lamp first, or you will only make expensive smoke.”");
  } else if (state.cabinetOpen) {
    say("Bram", "“You found the striker. Wrap the wick around it and keep both dry.”", true);
  } else {
    say("Bram", "“Ask quickly, Mina. The fog is learning the shape of the harbor.”", true);
  }
  updateObjective();
}

function useOilCask(itemId) {
  if (itemId === "flask") {
    replaceItem("flask", "fullFlask");
    state.selectedItem = null;
    playChime([392, 523]);
    say("Mina", "“Full to the brim. Amber oil, no spills, and only a little on my sleeve.”");
  } else if (itemId === "fullFlask") {
    say("Mina", "“The flask is already full. The lamp is thirstier than the cask.”");
  } else if (state.inventory.includes("flask")) {
    say("Mina", "“I should select the empty flask first, then fill it here.”");
  } else {
    say("Mina", "“Lamp oil, thick and golden. The cask has done its part.”");
  }
  renderInventory();
  updateObjective();
}

function useCabinet(itemId) {
  if (!state.cabinetOpen && itemId === "key") {
    state.cabinetOpen = true;
    state.tookCabinetItems = true;
    state.inventory.push("flint", "wick");
    state.selectedItem = null;
    playChime([330, 440, 587]);
    say("Mina", "“The key turns like it remembers me. Flint striker, cotton wick — Bram's emergency spark.”");
  } else if (!state.cabinetOpen) {
    playTone(196, 0.14, "square");
    say("Mina", "“Locked. The keyhole is wave-shaped, just like my brass key.”");
  } else {
    say("Mina", "“Empty shelves, a smell of wax, and one very disappointed gull feather.”");
  }
  renderInventory();
  updateObjective();
}

function examineTideClock(itemId) {
  if (itemId === "key") {
    say("Mina", "“No. Winding the tide clock will not hurry the boats — or unlock anything.”");
  } else if (state.lampLit) {
    say("Mina", "“The clock can tick all it likes now. The light is ahead of it.”");
  } else {
    say("Mina", "“Eleven minutes to the fog bell. The red hand is not being subtle.”");
  }
  playTone(740, 0.07, "sine");
}

function useHarborLamp(itemId) {
  if (state.lampLit) {
    say("Bram", "“Steady now. Let it shine.”");
    return;
  }
  if (itemId === "fullFlask") {
    removeItem("fullFlask");
    state.inventory.push("flask");
    state.lampOiled = true;
    playChime([440, 554, 659]);
    say("Mina", "“Oil in the reservoir, wick drinking it up. Now I need a spark, not a miracle.”");
  } else if (itemId === "sparkKit" && state.lampOiled) {
    state.lampLit = true;
    endingEl.hidden = false;
    playChime([523, 659, 784, 1046]);
    say("Bram", "“There she is. The harbor remembers its way home.”");
  } else if (itemId === "sparkKit") {
    playTone(220, 0.16, "square");
    say("Mina", "“Not yet. A spark on a dry lamp gives smoke, and Bram gives lectures.”");
  } else if (itemId === "flint" || itemId === "wick") {
    say("Mina", "“I should combine the flint striker with the cotton wick first.”");
  } else if (state.lampOiled) {
    say("Mina", "“Oiled and ready. The glass is cold, but the wick is waiting.”");
  } else {
    say("Mina", "“Dry reservoir, clean glass, no flame. Oil first, then a spark.”");
  }
  renderInventory();
  updateObjective();
}

canvas.addEventListener("pointermove", (event) => {
  const point = canvasPoint(event);
  const spot = hotspotAt(point.x, point.y);
  hoverId = spot?.id ?? null;
  canvas.style.cursor = spot ? "pointer" : "crosshair";
  if (spot) {
    tooltip.textContent = state.selectedItem
      ? `Use ${ITEM_DEFS[state.selectedItem].name} on ${spot.shortLabel}`
      : spot.label;
    tooltip.style.left = `${point.clientX}px`;
    tooltip.style.top = `${point.clientY}px`;
    tooltip.classList.add("visible");
  } else {
    tooltip.classList.remove("visible");
  }
});

canvas.addEventListener("pointerleave", () => {
  hoverId = null;
  tooltip.classList.remove("visible");
});

canvas.addEventListener("click", (event) => {
  ensureAudio();
  const point = canvasPoint(event);
  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    walkToSpot(spot);
    return;
  }
  if (point.y > 470 && point.y < 640) {
    state.targetX = Math.max(360, Math.min(1010, point.x));
    state.facing = state.targetX >= state.playerX ? 1 : -1;
    pendingAction = null;
  }
});

document.querySelector("#hint-button").addEventListener("click", () => {
  ensureAudio();
  playTone(587, 0.1, "sine");
  say("Hint", hintFor(state));
});

soundButton.addEventListener("click", () => {
  state.soundOn = !state.soundOn;
  updateSoundButton();
  if (state.soundOn) playTone(523, 0.1, "sine");
});

document.querySelector("#restart-button").addEventListener("click", () => resetGame());
document.querySelector("#ending-restart").addEventListener("click", () => resetGame());

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "arrowleft" || key === "a") {
    state.targetX = Math.max(360, state.playerX - 90);
    state.facing = -1;
    pendingAction = null;
  } else if (key === "arrowright" || key === "d") {
    state.targetX = Math.min(1010, state.playerX + 90);
    state.facing = 1;
    pendingAction = null;
  } else if (key === "e") {
    const nearest = [...HOTSPOTS].sort((a, b) => Math.abs(a.walkX - state.playerX) - Math.abs(b.walkX - state.playerX))[0];
    walkToSpot(nearest);
  } else if (["1", "2", "3", "4", "5"].includes(key)) {
    const itemId = state.inventory[Number(key) - 1];
    if (itemId) useInventoryItem(itemId);
  } else if (key === "h") {
    say("Hint", hintFor(state));
  } else if (key === "m") {
    state.soundOn = !state.soundOn;
    updateSoundButton();
  } else if (key === "r") {
    resetGame();
  } else if (key === "escape") {
    state.selectedItem = null;
    choicesEl.hidden = true;
    renderInventory();
  } else {
    return;
  }
  event.preventDefault();
});

function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  const distance = state.targetX - state.playerX;
  if (Math.abs(distance) > 2) {
    const step = Math.sign(distance) * Math.min(Math.abs(distance), 285 * dt);
    state.playerX += step;
    state.facing = step >= 0 ? 1 : -1;
  } else if (pendingAction) {
    const spot = HOTSPOTS.find((item) => item.id === pendingAction.spotId);
    const itemId = pendingAction.itemId;
    pendingAction = null;
    if (spot) interact(spot, itemId);
  }
  drawScene(ctx, state, HOTSPOTS, hoverId, now);
  requestAnimationFrame(frame);
}

const shot = new URLSearchParams(window.location.search).get("shot") ?? "";
resetGame(shot);
window.__lastTideState = () => ({
  inventory: [...state.inventory],
  cabinetOpen: state.cabinetOpen,
  lampOiled: state.lampOiled,
  lampLit: state.lampLit,
  playerX: Math.round(state.playerX),
  targetX: Math.round(state.targetX),
  selectedItem: state.selectedItem,
});
requestAnimationFrame(frame);
