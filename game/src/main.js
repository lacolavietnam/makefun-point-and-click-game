import { drawScene } from "./art.js";
import {
  CAT_LINES,
  DIALOGUE_CHOICES,
  EXAMINE_LINES,
  HOMECOMING_HOTSPOTS,
  HOTSPOTS,
  ITEM_DEFS,
  LOOKOUT_HOTSPOTS,
  MOODS,
  PROMISE_CHOICES,
  SIGNAL_PATTERN,
  WELCOME_CHOICES,
  hintFor,
  moodFor,
  objectiveFor,
} from "./story.js";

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
const endingTextEl = document.querySelector("#ending-text");
const endingLogEl = document.querySelector("#ending-log");
const soundButton = document.querySelector("#sound-button");

const ITEM_ICONS = {
  key: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="20" cy="32" r="13" fill="none" stroke="#ffd166" stroke-width="7"/><path d="M32 32h24M48 32v12M58 32v8" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/></svg>`,
  flask: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M26 8h12v10l8 10v24a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V28l8-10z" fill="#9fc7d8" stroke="#eaf6ff" stroke-width="3"/><path d="M20 42h24" stroke="#eaf6ff" stroke-width="4"/></svg>`,
  fullFlask: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M26 8h12v10l8 10v24a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6V28l8-10z" fill="#f4a261" stroke="#ffe8b6" stroke-width="3"/><path d="M20 34c8 6 16-4 24 2v16a6 6 0 0 1-6 6H24a6 6 0 0 1-6-6z" fill="#ffb703"/></svg>`,
  flint: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 44 42 14l10 10-30 30z" fill="#d7dee8"/><path d="M14 52 34 32l14 14-12 10z" fill="#26313d"/><path d="M46 8l3 9 9 3-9 3-3 9-3-9-9-3 9-3z" fill="#ffd166"/></svg>`,
  wick: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 52c14-4 8-14 18-18s8-14 18-20" fill="none" stroke="#fff4d6" stroke-width="8" stroke-linecap="round"/><path d="M18 52c14-4 8-14 18-18s8-14 18-20" fill="none" stroke="#d9b77c" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round"/></svg>`,
  sparkKit: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="24" width="44" height="30" rx="8" fill="#7a4a2b"/><path d="M18 24c6-12 22-12 28 0" fill="none" stroke="#ffd166" stroke-width="6"/><path d="M32 6l3 10 10 3-10 3-3 10-3-10-10-3 10-3z" fill="#ffd166"/></svg>`,
  scarf: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 18c12-8 28 8 40 0v14c-12 8-28-8-40 0z" fill="#3a86ff"/><path d="M40 30l4 24h10l-6-25z" fill="#2667c9"/><path d="M15 24c10-6 24 6 34 0" fill="none" stroke="#bde0fe" stroke-width="4"/></svg>`,
};

let state;
let hoverId = null;
let pendingAction = null;
let audioContext = null;
let ambientGain = null;
let ambientBellTimer = null;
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
    lensClean: false,
    lampLit: false,
    soundOn: true,
    bramTopics: new Set(),
    view: "pier",
    pierX: 452,
    signalAnswered: false,
    signalInput: [],
    signalFlashAt: 0,
    signalFlashKind: "short",
    pose: "idle",
    focusedHotspotId: null,
    boatTied: false,
    welcomeChoice: null,
    homecomingDone: false,
    answeredAt: 0,
    promise: null,
    catX: 364,
    catPets: 0,
    catHeartAt: 0,
    feedback: null,
  };
}

// The harbor answers every touch: each successful step (and each guard
// that turns Mina away) bursts painted rings, star motes and a floating
// deed label at the hotspot, so progress is visible the instant it happens
// instead of only in the dialogue line. Pure feedback — never gates play.
function celebrate(x, y, text, color = "#ffd166") {
  state.feedback = { x, y, text, color, at: performance.now() };
}

function resetGame(shot = "") {
  state = freshState();
  pendingAction = null;
  hoverId = null;
  endingEl.hidden = true;
  choicesEl.hidden = true;
  choicesEl.replaceChildren();

  if (shot === "cover") {
    state.pose = "point";
    say("Bram, the old keeper", "“Mina, the lamp died with the tide. Before you run — why do you keep this light?”");
    renderPromiseChoices();
  } else if (shot === "dialogue") {
    state.playerX = 420;
    state.targetX = 420;
    state.talkedToBram = true;
    state.inventory = ["key", "fullFlask", "scarf"];
    say("Bram", "“Oil first, Mina. Then polish the salt from the lens — Lio is still out beyond the fog.”", true);
  } else if (shot === "cabinet") {
    state.playerX = 948;
    state.targetX = 948;
    state.catX = 852;
    state.promise = "lio";
    state.talkedToBram = true;
    state.cabinetOpen = true;
    state.tookCabinetItems = true;
    state.lampOiled = true;
    state.inventory = ["key", "flask", "sparkKit", "scarf"];
    state.selectedItem = "scarf";
    celebrate(560, 322, "OIL + SPARK READY ✦", "#35d0ba");
    state.feedback.at = performance.now() - 380;
    say("Mina", "“Oil and spark are ready, but salt has filmed the lens. Bram's scarf should clear it.”");
  } else if (shot === "lookout") {
    state.view = "lookout";
    state.playerX = 405;
    state.targetX = 405;
    state.catX = 312;
    state.promise = "lio";
    state.talkedToBram = true;
    state.cabinetOpen = true;
    state.tookCabinetItems = true;
    state.lampOiled = true;
    state.lensClean = true;
    state.inventory = ["key", "sparkKit", "scarf"];
    state.signalInput = ["short", "short"];
    state.signalFlashAt = performance.now();
    state.signalFlashKind = "long";
    celebrate(245, 438, "2 SHORT SENT ✦", "#7dd3fc");
    state.feedback.at = performance.now() - 380;
    say("Mina", "“Two short flashes sent. One long now, Lio — hold for the channel and watch for my light.”");
    renderSignalChoices();
  } else if (shot === "ending") {
    state.view = "homecoming";
    state.playerX = 512;
    state.targetX = 512;
    state.catX = 424;
    state.promise = "lio";
    state.talkedToBram = true;
    state.cabinetOpen = true;
    state.tookCabinetItems = true;
    state.lampOiled = true;
    state.lensClean = true;
    state.signalAnswered = true;
    state.lampLit = true;
    state.boatTied = true;
    state.welcomeChoice = "bell";
    state.homecomingDone = true;
    state.answeredAt = performance.now() - 4200;
    state.inventory = ["key", "sparkKit", "scarf"];
    endingTextEl.textContent = `${WELCOME_CHOICES[0].ending} ${PROMISE_CHOICES[0].ending}`;
    endingLogEl.textContent = `Keeper's log — dawn. Lamp relit, Lio home. ${WELCOME_CHOICES[0].log} ${PROMISE_CHOICES[0].log}`;
    endingEl.hidden = false;
    celebrate(1052, 238, "3 LAMPS ANSWER ♥", "#fb7185");
    state.feedback.at = performance.now() - 380;
    say("Bram", WELCOME_CHOICES[0].line);
  } else {
    say("Bram, the old keeper", "“Mina, the lamp died with the tide. Before you run — why do you keep this light?”");
    renderPromiseChoices();
  }

  renderInventory();
  updateObjective();
  updateSoundButton();
}

function say(speaker, line, showChoices = false) {
  // The speaker label carries the character's mood, so the emotional arc
  // (worried → determined → focused → hopeful → joyful) reads in dialogue too.
  const mood = speaker.startsWith("Mina") ? MOODS[moodFor(state)].label
    : speaker.startsWith("Bram") ? (state.lampLit ? "relieved" : "worried")
    : speaker.startsWith("Lio") ? (state.lampLit ? "joyful" : "hopeful")
    : null;
  speakerEl.textContent = mood ? `${speaker} · ${mood}` : speaker;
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
      if ((choice.id === "boats" || choice.id === "lens") && !state.inventory.includes("scarf")) {
        state.inventory.push("scarf");
        celebrate(278, 330, "BRAM'S SCARF ✦", "#3a86ff");
        renderInventory();
        playChime([440, 587]);
      } else {
        playTone(choice.id === "leave" ? 520 : 392, 0.09, "sine");
      }
      say(choice.speaker, choice.line, choice.id !== "leave");
      updateObjective();
    });
    choicesEl.append(button);
  }
  choicesEl.hidden = false;
}

function promiseChoice() {
  return PROMISE_CHOICES.find((choice) => choice.id === state.promise) ?? null;
}

function renderPromiseChoices() {
  choicesEl.replaceChildren();
  for (const choice of PROMISE_CHOICES) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = choice.text;
    button.dataset.promise = choice.id;
    button.addEventListener("click", () => {
      state.promise = choice.id;
      state.talkedToBram = true;
      celebrate(452, 330, "PROMISE KEPT IN MIND ✦", choice.ribbon);
      playChime([440, 587, 740]);
      say("Bram", choice.bramLine, true);
      updateObjective();
    });
    choicesEl.append(button);
  }
  choicesEl.hidden = false;
}

function currentHotspots() {
  if (state.view === "lookout") return LOOKOUT_HOTSPOTS;
  if (state.view === "homecoming") return HOMECOMING_HOTSPOTS;
  return HOTSPOTS;
}

function renderWelcomeChoices() {
  choicesEl.replaceChildren();
  for (const choice of WELCOME_CHOICES) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = choice.text;
    button.dataset.welcome = choice.id;
    button.addEventListener("click", () => chooseWelcome(choice));
    choicesEl.append(button);
  }
  choicesEl.hidden = false;
}

function chooseWelcome(choice) {
  ensureAudio();
  state.welcomeChoice = choice.id;
  state.homecomingDone = true;
  celebrate(1052, 238, "3 LAMPS ANSWER ♥", "#fb7185");
  state.answeredAt = performance.now();
  state.pose = choice.id === "scarf" ? "point" : "idle";
  if (choice.id === "bell") {
    playTone(196, 1.1, "triangle");
    playTone(294, 0.9, "sine", 0.08);
    playTone(196, 1.0, "triangle", 0.55);
  } else if (choice.id === "scarf") {
    playChime([587, 740, 880, 1174]);
  } else {
    playChime([440, 587, 740]);
    playHorn();
  }
  const promise = promiseChoice();
  endingTextEl.textContent = promise ? `${choice.ending} ${promise.ending}` : choice.ending;
  endingLogEl.textContent = `Keeper's log — dawn. Lamp relit, Lio home. ${choice.log}${promise ? ` ${promise.log}` : ""}`;
  endingEl.hidden = false;
  say(choice.speaker, choice.line);
  updateObjective();
}

function enterHomecoming() {
  state.view = "homecoming";
  state.playerX = 512;
  state.targetX = 512;
  state.facing = 1;
  state.selectedItem = null;
  pendingAction = null;
  playHorn();
  const promise = promiseChoice();
  say("Lio", promise ? promise.homeLine : "“Mina! Your light found me. Throw me the mooring rope before the tide changes its mind!”");
  renderInventory();
  updateObjective();
}

function renderSignalChoices() {
  choicesEl.replaceChildren();
  const options = [
    ["short", "Short flash"],
    ["long", "Long flash"],
    ["back", "Back to the pier"],
  ];
  for (const [kind, label] of options) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.dataset.signal = kind;
    button.addEventListener("click", () => {
      if (kind === "back") return leaveLookout();
      sendSignalFlash(kind);
    });
    choicesEl.append(button);
  }
  choicesEl.hidden = false;
}

function sendSignalFlash(kind) {
  ensureAudio();
  state.signalFlashAt = performance.now();
  state.signalFlashKind = kind;
  playTone(kind === "short" ? 880 : 659, kind === "short" ? 0.14 : 0.5, "sine");
  state.signalInput.push(kind);
  const sent = state.signalInput.join("-");
  const expected = SIGNAL_PATTERN.slice(0, state.signalInput.length).join("-");
  if (sent !== expected) {
    state.signalInput = [];
    celebrate(245, 438, "NOT THE SIGNAL", "#94a3b8");
    playTone(233, 0.25, "triangle", 0.12);
    say("Mina", "“That was not the harbor signal. Two short, one long — again, carefully.”");
    renderSignalChoices();
    return;
  }
  if (state.signalInput.length < SIGNAL_PATTERN.length) {
    const remaining = SIGNAL_PATTERN.length - state.signalInput.length;
    say("Mina", remaining === 2
      ? "“One short sent. Lio's lamp is turning toward me…”"
      : "“Two short sent. One long now — hold for the channel, Lio.”");
    renderSignalChoices();
    return;
  }
  state.signalAnswered = true;
  state.signalInput = [];
  celebrate(675, 330, "LIO ANSWERED ✦", "#f9a8d4");
  playHorn();
  playChime([523, 659, 784]);
  const promise = promiseChoice();
  say("Lio, across the water", promise ? promise.signalLine : "“Signal received, Mina! Holding for the channel — light the lamp and I will follow it home.”");
  choicesEl.replaceChildren();
  const back = document.createElement("button");
  back.type = "button";
  back.textContent = "Back to the pier";
  back.dataset.signal = "back";
  back.addEventListener("click", leaveLookout);
  choicesEl.append(back);
  choicesEl.hidden = false;
  updateObjective();
}

function playHorn() {
  playTone(174, 0.7, "triangle");
  playTone(261, 0.7, "sine", 0.05);
}

function enterLookout() {
  state.pierX = state.playerX;
  state.view = "lookout";
  state.playerX = 405;
  state.targetX = 405;
  state.facing = 1;
  pendingAction = null;
  playTone(392, 0.12, "sine");
  if (state.signalAnswered) {
    say("Mina", "“Lio is holding in the channel, lamp raised. Now the harbor light just has to answer.”");
  } else {
    say("Mina", "“There he is, beyond the fog. Two short flashes, one long — the signal Bram taught us.”");
    renderSignalChoices();
  }
  updateObjective();
}

function leaveLookout() {
  state.view = "pier";
  state.playerX = state.pierX;
  state.targetX = state.pierX;
  pendingAction = null;
  playTone(330, 0.1, "sine");
  say("Mina", state.signalAnswered
    ? "“Lio is waiting on the light. Back to the lamp.”"
    : "“Back to the pier. The signal can wait until the lamp is ready — but not long.”");
  updateObjective();
}

function updateObjective() {
  objectiveEl.textContent = objectiveFor(state);
  const done = {
    oil: state.lampOiled || state.inventory.includes("fullFlask"),
    spark: state.inventory.includes("sparkKit") || state.lampLit,
    lens: state.lensClean,
    signal: state.signalAnswered,
    flame: state.lampLit,
    home: state.homecomingDone,
  };
  for (const step of document.querySelectorAll("#progress [data-step]")) {
    step.classList.toggle("done", Boolean(done[step.dataset.step]));
  }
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
    button.setAttribute("aria-label", `${def.name}${state.selectedItem === itemId ? ", selected" : ""}. ${def.examine}`);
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
    celebrate(state.playerX, 330, "SPARK KIT READY ✦", "#ffd166");
    playChime([523, 659, 784]);
    say("Mina", "“Flint against steel, wick tucked close. One spark kit, ready when the lamp is.”");
    renderInventory();
    updateObjective();
    return;
  }

  if (selected && selected !== itemId) {
    playTone(262, 0.09, "triangle");
    say("Mina", `“${ITEM_DEFS[selected].name} and ${ITEM_DEFS[itemId].name.toLowerCase()} do not belong together. ${ITEM_DEFS[itemId].examine}”`);
    selectItem(itemId);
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
  startAmbientHarbor(audioContext);
  return audioContext;
}

// The harbor breathes in sound too: slow filtered-noise waves under the
// pier and a far-off fog bell, started on the first interaction (browser
// autoplay rules) and silenced with the same Sound toggle as every cue.
function startAmbientHarbor(audio) {
  if (ambientGain) {
    ambientGain.gain.setTargetAtTime(0.05, audio.currentTime, 0.8);
    return;
  }
  const seconds = 4;
  const buffer = audio.createBuffer(1, audio.sampleRate * seconds, audio.sampleRate);
  const channel = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < channel.length; i += 1) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    channel[i] = last * 3.2;
  }
  const waves = audio.createBufferSource();
  waves.buffer = buffer;
  waves.loop = true;
  const filter = audio.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  ambientGain = audio.createGain();
  ambientGain.gain.value = 0;
  ambientGain.gain.setTargetAtTime(0.05, audio.currentTime, 1.2);
  const swell = audio.createOscillator();
  swell.frequency.value = 0.09;
  const swellDepth = audio.createGain();
  swellDepth.gain.value = 0.022;
  swell.connect(swellDepth).connect(ambientGain.gain);
  waves.connect(filter).connect(ambientGain).connect(audio.destination);
  waves.start();
  swell.start();
  ambientBellTimer = window.setInterval(() => {
    if (state.soundOn && !state.lampLit) playTone(147, 1.6, "sine");
  }, 17000);
}

function silenceAmbientHarbor() {
  if (ambientGain && audioContext) {
    ambientGain.gain.setTargetAtTime(0, audioContext.currentTime, 0.25);
  }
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
  return [...currentHotspots()].reverse().find((spot) => (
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
  if (spot.id === "signal-mast") return enterLookout();
  if (spot.id === "return-pier") return leaveLookout();
  if (spot.id === "mooring-rope") return tieBoat();
  if (spot.id === "fog-bell") {
    if (!state.boatTied) {
      playTone(220, 0.16, "square");
      say("Mina", "“Secure Lio's boat first. A welcome is no use if the tide takes him back out.”");
    } else if (!state.homecomingDone) {
      chooseWelcome(WELCOME_CHOICES[0]);
    } else {
      say("Bram", "“Once for warning, once for welcome. That will do, bell.”");
    }
    return;
  }
  if (spot.id === "lio-home") {
    playHorn();
    say("Lio", state.homecomingDone
      ? "“Home, Mina. Tell Bram his scarf smells of lamp oil and heroism.”"
      : state.boatTied
        ? "“Tied fast! Now — bell, scarf, or lantern? Make it a proper harbor welcome.”"
        : "“Nearly there! The mooring rope, Mina — I am drifting past the post.”");
    if (state.boatTied && !state.homecomingDone) renderWelcomeChoices();
    return;
  }
  if (spot.id === "signal-lantern") {
    if (state.signalAnswered) {
      say("Mina", "“Signal sent and answered. Lio's lamp is steady in the channel.”");
    } else {
      say("Mina", "“Two short, one long. Shutter open, shutter closed — just like Bram taught us.”");
      renderSignalChoices();
    }
    return;
  }
  if (spot.id === "lio-boat") {
    playHorn();
    say("Mina", state.signalAnswered
      ? "“He is waving. Twelve years old and still first to race the fog home.”"
      : "“Lio's boat, lamp swinging in the swell. He needs the harbor signal before he risks the channel.”");
    return;
  }
  if (spot.id === "tide-gauge") {
    playTone(587, 0.09, "sine");
    say("Mina", "“The gauge is falling fast. When the red band shows, the channel turns mean — signal first, then light.”");
  }
}

function tieBoat() {
  if (state.boatTied) {
    say("Mina", "“Tied fast with a keeper's knot. Lio is not drifting anywhere.”");
    if (!state.homecomingDone) renderWelcomeChoices();
    return;
  }
  state.boatTied = true;
  celebrate(710, 420, "TIED FAST ✓", "#35d0ba");
  playChime([392, 523, 659]);
  say("Lio", "“Got it! Tied fast. Now give the harbor a welcome it will remember, Mina.”");
  renderWelcomeChoices();
  updateObjective();
}

function talkToBram(itemId) {
  state.talkedToBram = true;
  if (!state.promise && !state.lampLit && !itemId) {
    say("Bram", "“Before the running starts, Mina — why do you keep this light?”");
    renderPromiseChoices();
  } else if (state.lampLit) {
    say("Bram", "“You brought the light back, Mina. Lio will owe you a song and probably a fish.”");
  } else if (itemId === "fullFlask") {
    say("Bram", "“Good. That oil belongs in the lamp reservoir, not on my boots.”");
  } else if (itemId === "sparkKit") {
    say("Bram", state.lampOiled && state.lensClean && !state.signalAnswered
      ? "“Signal Lio first — two short, one long from the mast. Then strike the lamp.”"
      : state.lampOiled && state.lensClean
        ? "“Now strike it at the lamp. Gently — courage, not fireworks.”"
      : state.lampOiled
        ? "“Polish the salt from the lens first, Mina, or the beam will scatter into the fog.”"
        : "“A fine spark kit. Oil the lamp first, or you will only make expensive smoke.”");
  } else if (state.lampOiled && !state.lensClean && !state.inventory.includes("scarf")) {
    state.inventory.push("scarf");
    renderInventory();
    playChime([440, 587]);
    say("Bram", "“Here — my scarf. Polish the lens clear, then give Lio a beam worth following.”", true);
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
    celebrate(524, 470, "FLASK FULL ✓", "#ffb703");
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
    celebrate(693, 380, "CABINET OPEN ✓", "#35d0ba");
    playChime([330, 440, 587]);
    say("Mina", "“The key turns like it remembers me. Flint striker, cotton wick — Bram's emergency spark.”");
  } else if (!state.cabinetOpen) {
    celebrate(693, 380, "LOCKED", "#94a3b8");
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
  if (itemId === "scarf" && !state.lensClean) {
    state.lensClean = true;
    state.selectedItem = null;
    celebrate(1102, 300, "LENS CLEAR ✦", "#7dd3fc");
    playChime([587, 740, 880]);
    say("Mina", "“Salt gone. The lens is clear as a held breath — now the spark can do its work.”");
  } else if (itemId === "scarf") {
    say("Mina", "“The lens already shines. Bram can have his scarf back after the boats are home.”");
  } else if (itemId === "fullFlask") {
    removeItem("fullFlask");
    state.inventory.push("flask");
    state.lampOiled = true;
    celebrate(1102, 300, "LAMP OILED ✓", "#ffb703");
    playChime([440, 554, 659]);
    say("Mina", state.lensClean
      ? "“Oil in the reservoir, wick drinking it up. Now I need a spark, not a miracle.”"
      : "“Oil in the reservoir. But that salt-filmed lens would scatter the beam — it needs polishing.”");
  } else if (itemId === "sparkKit" && state.lampOiled && !state.lensClean) {
    celebrate(1102, 300, "POLISH FIRST", "#94a3b8");
    playTone(220, 0.16, "square");
    say("Mina", "“Not yet. Salt has filmed the lens; Bram's scarf should polish it clear first.”");
  } else if (itemId === "sparkKit" && state.lampOiled && !state.signalAnswered) {
    celebrate(1102, 300, "SIGNAL FIRST", "#94a3b8");
    playTone(220, 0.16, "square");
    say("Mina", "“The lamp is ready, but Lio has not had the signal. Two short, one long from the mast first.”");
  } else if (itemId === "sparkKit" && state.lampOiled) {
    state.lampLit = true;
    playChime([523, 659, 784, 1046]);
    enterHomecoming();
    return;
  } else if (itemId === "sparkKit") {
    celebrate(1102, 300, "OIL FIRST", "#94a3b8");
    playTone(220, 0.16, "square");
    say("Mina", "“Not yet. A spark on a dry lamp gives smoke, and Bram gives lectures.”");
  } else if (itemId === "flint" || itemId === "wick") {
    say("Mina", "“I should combine the flint striker with the cotton wick first.”");
  } else if (state.lampOiled && !state.lensClean) {
    say("Mina", "“Oiled and ready, but salt clouds the lens. A cloth would clear it.”");
  } else if (state.lampOiled) {
    say("Mina", "“Oiled, polished and ready. The glass is cold, but the wick is waiting.”");
  } else {
    say("Mina", "“Dry reservoir, salt-filmed glass, no flame. Oil, polish, then a spark.”");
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

canvas.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  const point = canvasPoint(event);
  const spot = hotspotAt(point.x, point.y);
  if (!spot) return;
  state.focusedHotspotId = spot.id;
  say("Mina", `“${EXAMINE_LINES[spot.id]}”`);
});

canvas.addEventListener("click", (event) => {
  ensureAudio();
  const point = canvasPoint(event);
  if (Math.abs(point.x - state.catX) < 38 && point.y > 512 && point.y < 606) {
    state.catPets += 1;
    state.catHeartAt = performance.now();
    playTone(98, 0.35, "triangle");
    playTone(147, 0.3, "sine", 0.08);
    say("Mina", `“${CAT_LINES[(state.catPets - 1) % CAT_LINES.length]}”`);
    if (state.boatTied && !state.homecomingDone) renderWelcomeChoices();
    else if (state.view === "lookout" && !state.signalAnswered) renderSignalChoices();
    return;
  }
  const spot = hotspotAt(point.x, point.y);
  if (spot) {
    walkToSpot(spot);
    return;
  }
  if (point.y > 470 && point.y < 640) {
    const maxX = state.view === "lookout" ? 1120 : state.view === "homecoming" ? 800 : 1010;
    state.targetX = Math.max(state.view === "homecoming" ? 240 : 330, Math.min(maxX, point.x));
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
  else silenceAmbientHarbor();
});

document.querySelector("#restart-button").addEventListener("click", () => resetGame());
document.querySelector("#ending-restart").addEventListener("click", () => resetGame());

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const minX = state.view === "lookout" ? 330 : state.view === "homecoming" ? 240 : 360;
  const maxX = state.view === "lookout" ? 1120 : state.view === "homecoming" ? 800 : 1010;
  if (key === "arrowleft" || key === "a") {
    state.targetX = Math.max(minX, state.playerX - 90);
    state.facing = -1;
    pendingAction = null;
  } else if (key === "arrowright" || key === "d") {
    state.targetX = Math.min(maxX, state.playerX + 90);
    state.facing = 1;
    pendingAction = null;
  } else if (key === "[" || key === "]") {
    const spots = currentHotspots();
    const current = spots.findIndex((spot) => spot.id === state.focusedHotspotId);
    const next = key === "]"
      ? spots[(current + 1) % spots.length]
      : spots[(current - 1 + spots.length) % spots.length];
    state.focusedHotspotId = next.id;
    say("Hotspot", `${next.label}. Press E to interact, or keep cycling with [ and ].`);
  } else if (key === "e" || key === "enter") {
    const focused = currentHotspots().find((spot) => spot.id === state.focusedHotspotId);
    const nearest = [...currentHotspots()].sort((a, b) => Math.abs(a.walkX - state.playerX) - Math.abs(b.walkX - state.playerX))[0];
    walkToSpot(focused ?? nearest);
  } else if (["1", "2", "3", "4", "5", "6"].includes(key)) {
    const choiceButtons = [...choicesEl.querySelectorAll("button")];
    if (!choicesEl.hidden && choiceButtons[Number(key) - 1]) {
      choiceButtons[Number(key) - 1].click();
    } else {
      const itemId = state.inventory[Number(key) - 1];
      if (itemId) useInventoryItem(itemId);
    }
  } else if (key === "h") {
    say("Hint", hintFor(state));
  } else if (key === "m") {
    state.soundOn = !state.soundOn;
    updateSoundButton();
    if (!state.soundOn) silenceAmbientHarbor();
  } else if (key === "r") {
    resetGame();
  } else if (key === "escape") {
    state.selectedItem = null;
    state.focusedHotspotId = null;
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
  // Pip trots after Mina, settling a respectful distance behind her boots.
  const catTarget = Math.max(120, Math.min(1140, state.playerX - 92));
  const catDistance = catTarget - state.catX;
  if (Math.abs(catDistance) > 3) {
    state.catX += Math.sign(catDistance) * Math.min(Math.abs(catDistance), 240 * dt);
  }
  const distance = state.targetX - state.playerX;
  if (Math.abs(distance) > 2) {
    const step = Math.sign(distance) * Math.min(Math.abs(distance), 285 * dt);
    state.playerX += step;
    state.facing = step >= 0 ? 1 : -1;
  } else if (pendingAction) {
    const spot = [...HOTSPOTS, ...LOOKOUT_HOTSPOTS, ...HOMECOMING_HOTSPOTS].find((item) => item.id === pendingAction.spotId);
    const itemId = pendingAction.itemId;
    pendingAction = null;
    if (spot) interact(spot, itemId);
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  drawScene(ctx, state, currentHotspots(), hoverId, reducedMotion ? 1200 : now);
  requestAnimationFrame(frame);
}

const shot = new URLSearchParams(window.location.search).get("shot") ?? "";
resetGame(shot);
window.__lastTideState = () => ({
  inventory: [...state.inventory],
  cabinetOpen: state.cabinetOpen,
  lampOiled: state.lampOiled,
  lensClean: state.lensClean,
  lampLit: state.lampLit,
  view: state.view,
  signalAnswered: state.signalAnswered,
  signalInput: [...state.signalInput],
  playerX: Math.round(state.playerX),
  targetX: Math.round(state.targetX),
  selectedItem: state.selectedItem,
  focusedHotspotId: state.focusedHotspotId,
  boatTied: state.boatTied,
  welcomeChoice: state.welcomeChoice,
  homecomingDone: state.homecomingDone,
  answeredBoats: state.answeredAt ? Math.min(3, Math.floor((performance.now() - state.answeredAt) / 900) + 1) : 0,
  promise: state.promise,
  catX: Math.round(state.catX),
  catPets: state.catPets,
  ambientOn: Boolean(ambientGain && state.soundOn),
  feedback: state.feedback ? state.feedback.text : null,
});
requestAnimationFrame(frame);
