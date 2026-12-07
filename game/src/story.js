export const HOTSPOTS = [
  {
    id: "bram",
    label: "Talk to Bram",
    shortLabel: "Bram",
    x: 220,
    y: 314,
    width: 116,
    height: 282,
    walkX: 405,
    labelX: 278,
    labelY: 284,
  },
  {
    id: "oil-cask",
    label: "Oil cask",
    shortLabel: "Oil cask",
    x: 468,
    y: 494,
    width: 112,
    height: 108,
    walkX: 492,
    labelX: 524,
    labelY: 478,
  },
  {
    id: "cabinet",
    label: "Locked lamp cabinet",
    shortLabel: "Lamp cabinet",
    x: 622,
    y: 392,
    width: 142,
    height: 230,
    walkX: 668,
    labelX: 693,
    labelY: 366,
  },
  {
    id: "tide-clock",
    label: "Tide clock",
    shortLabel: "Tide clock",
    x: 800,
    y: 320,
    width: 124,
    height: 276,
    walkX: 832,
    labelX: 838,
    labelY: 300,
  },
  {
    id: "harbor-lamp",
    label: "Harbor lamp",
    shortLabel: "Harbor lamp",
    x: 1024,
    y: 184,
    width: 156,
    height: 414,
    walkX: 1008,
    labelX: 1102,
    labelY: 164,
  },
  {
    id: "signal-mast",
    label: "Signal mast: flash Lio home",
    shortLabel: "Signal mast",
    x: 922,
    y: 292,
    width: 66,
    height: 306,
    walkX: 940,
    labelX: 982,
    labelY: 262,
  },
];

// The lookout is a second viewpoint: Mina steps to the end of the pier and
// faces the channel, where Lio's boat waits beyond the fog.
export const LOOKOUT_HOTSPOTS = [
  {
    id: "signal-lantern",
    label: "Signal lantern",
    shortLabel: "Signal lantern",
    x: 150,
    y: 292,
    width: 190,
    height: 282,
    walkX: 330,
    labelX: 245,
    labelY: 272,
  },
  {
    id: "lio-boat",
    label: "Lio's boat",
    shortLabel: "Lio's boat",
    x: 500,
    y: 296,
    width: 350,
    height: 226,
    walkX: 640,
    labelX: 675,
    labelY: 276,
  },
  {
    id: "tide-gauge",
    label: "Tide gauge",
    shortLabel: "Tide gauge",
    x: 902,
    y: 322,
    width: 118,
    height: 272,
    walkX: 940,
    labelX: 961,
    labelY: 304,
  },
  {
    id: "return-pier",
    label: "Back to the pier",
    shortLabel: "Back to pier",
    x: 1078,
    y: 424,
    width: 176,
    height: 176,
    walkX: 1120,
    labelX: 1166,
    labelY: 406,
  },
];

export const SIGNAL_PATTERN = ["short", "short", "long"];

// The homecoming is a third viewpoint at dawn: the lamp is lit, Lio's boat
// has reached the dock, and Mina must secure it before choosing how the
// harbor welcomes the boats home.
export const HOMECOMING_HOTSPOTS = [
  {
    id: "fog-bell",
    label: "Fog bell",
    shortLabel: "Fog bell",
    x: 92,
    y: 300,
    width: 118,
    height: 300,
    walkX: 238,
    labelX: 151,
    labelY: 282,
  },
  {
    id: "mooring-rope",
    label: "Mooring rope",
    shortLabel: "Mooring rope",
    x: 626,
    y: 420,
    width: 168,
    height: 182,
    walkX: 648,
    labelX: 710,
    labelY: 402,
  },
  {
    id: "lio-home",
    label: "Lio, home at last",
    shortLabel: "Lio's boat",
    x: 806,
    y: 318,
    width: 300,
    height: 244,
    walkX: 792,
    labelX: 956,
    labelY: 300,
  },
];

export const WELCOME_CHOICES = [
  {
    id: "bell",
    text: "Ring the fog bell",
    speaker: "Bram",
    line: "“Once for warning, once for welcome. Hear that, harbor? They are home.”",
    ending: "The fog bell rings over the dawn water — not as a warning, but as thanks. Lio ties up beneath the golden beam, and three boats answer with their lamps.",
    log: "Welcome rung on the fog bell. Three lamps answered.",
  },
  {
    id: "scarf",
    text: "Wave Bram's scarf",
    speaker: "Lio",
    line: "“I see it, Mina! Blue as the channel at dawn. I followed your light the whole way.”",
    ending: "Mina waves Bram's blue scarf from the dock. Lio laughs, throws her the mooring line, and three boats turn into the golden beam behind him.",
    log: "Welcome waved in Bram's blue. Three lamps answered.",
  },
  {
    id: "lantern",
    text: "Raise Bram's lantern",
    speaker: "Bram",
    line: "“A small light to greet a great one. That is the keeper's way, Mina.”",
    ending: "Bram raises his old lantern beneath the harbor beam. Lio steps ashore into two lights at once, and the returning boats glow along the channel.",
    log: "Welcome raised in lantern light. Three lamps answered.",
  },
];

// The keeper's promise: Bram asks Mina why she keeps the light before she
// runs. The answer is remembered all night — it colors her ribbon, Lio's
// reply to the signal, the homecoming greeting, and the final ending text.
// It never gates the puzzle; skipping it simply leaves the ribbon plain.
export const PROMISE_CHOICES = [
  {
    id: "lio",
    text: "For Lio.",
    ribbon: "#3a86ff",
    bramLine: "“For Lio, then. He is lucky — and so is this harbor. Pip will keep you company; she always knows when a keeper means it.”",
    signalLine: "“Signal received, Mina! I knew you'd come for me. Holding for the channel — light the lamp and I will follow it home.”",
    homeLine: "“Mina! You kept your promise. Throw me the mooring rope before the tide changes its mind!”",
    ending: "On the dock, Mina unties the blue ribbon from her coat and knots it to the mooring post — a promise kept, where every returning boat can see it.",
    log: "Promise kept: for Lio. Blue ribbon on the mooring post.",
  },
  {
    id: "harbor",
    text: "For every boat.",
    ribbon: "#ffd166",
    bramLine: "“For every boat. That is a keeper's answer, Mina. Pip approves — she only follows keepers who mean it.”",
    signalLine: "“Signal received, Mina! The whole channel heard that. Holding steady — light the lamp and bring us all home.”",
    homeLine: "“Mina! Your light found every one of us. Throw me the mooring rope before the tide changes its mind!”",
    ending: "On the dock, Mina knots her gold ribbon to the mooring post. By full dawn, three crews have added ribbons of their own beside it.",
    log: "Promise kept: for every boat. Gold ribbon on the mooring post.",
  },
  {
    id: "prove",
    text: "To prove I can.",
    ribbon: "#e4572e",
    bramLine: "“To prove it, eh? Good. Doubt makes careful keepers. Pip will watch — she is a stricter judge than I am.”",
    signalLine: "“Signal received, Mina! Bram said you'd do it. Holding for the channel — light the lamp and prove him right.”",
    homeLine: "“Mina! You did it — the whole harbor saw. Throw me the mooring rope before the tide changes its mind!”",
    ending: "On the dock, Bram takes the red ribbon from Mina's coat and knots it to the mooring post himself. “Proven,” he says. “Keeper.”",
    log: "Promise kept: proven. Red ribbon on the mooring post. — B.",
  },
];

export const CAT_LINES = [
  "Pip the harbor cat headbutts Mina's boot, then looks pointedly at the lamp. Supervision, apparently.",
  "Pip purrs like a small foghorn. Somewhere in the fog, a gull reconsiders its life choices.",
  "Pip sits, tail curled neatly, and watches Mina work. The harbor's strictest judge is satisfied — for now.",
];

// Right-click / long-press style examine lines: optional depth that never
// gates the solution, so curious players get story without a longer chain.
export const EXAMINE_LINES = {
  bram: "Bram's lantern is older than Mina and twice as stubborn. He keeps it lit even when the harbor lamp fails.",
  "oil-cask": "The cask is stencilled with a wave and the words KEEP DRY. Someone has underlined DRY three times.",
  cabinet: "Bram painted SPARK on the cabinet after the gulls stole a wick. The gulls remain unrepentant.",
  "tide-clock": "The tide clock's red hand creeps toward the fog bell. Eleven minutes, give or take a held breath.",
  "harbor-lamp": "Salt crusts the lens, the reservoir is dry, and the wick waits. Oil, polish, spark — in that order.",
  "signal-mast": "From the mast Mina can see the channel. Two short flashes, one long: the harbor's oldest sentence.",
  "signal-lantern": "The shutter is oiled and eager. Short, short, long — Lio knows this rhythm by heart.",
  "lio-boat": "Lio's sail has a patched corner shaped almost like a fish. He insists it makes the boat faster.",
  "tide-gauge": "The needle is sinking toward the red band. When it arrives, the channel stops being forgiving.",
  "return-pier": "The pier boards are wet, familiar, and exactly where Mina left them.",
  "fog-bell": "The fog bell has warned a hundred boats. This morning it gets to say something kinder.",
  "mooring-rope": "A salt-stiff mooring rope, looped and ready. Lio's boat is drifting a hand's breadth from the post.",
  "lio-home": "Lio, twelve years old, grinning through fog and dawn. His patched sail made it home after all.",
};

export const ITEM_DEFS = {
  key: {
    name: "Brass key",
    examine: "A heavy brass key, warm from Mina's pocket. Its bow is shaped like a tiny wave.",
  },
  flask: {
    name: "Empty flask",
    examine: "A dented tin flask. It smells faintly of lamp oil and oranges.",
  },
  fullFlask: {
    name: "Flask of oil",
    examine: "The flask is full of amber lamp oil. It sloshes with a slow, reassuring weight.",
  },
  flint: {
    name: "Flint striker",
    examine: "A steel striker and a black flint, kept dry in waxed cloth.",
  },
  wick: {
    name: "Cotton wick",
    examine: "A clean cotton wick, braided tight enough to catch a spark.",
  },
  sparkKit: {
    name: "Spark kit",
    examine: "Flint, steel and wick wrapped together: everything needed for one brave little flame.",
  },
  scarf: {
    name: "Bram's scarf",
    examine: "Bram's blue keeper scarf. One corner is clean, dry, and made for polishing salt from lamp glass.",
  },
};

export const DIALOGUE_CHOICES = [
  {
    id: "lamp",
    text: "Why did the lamp go out?",
    speaker: "Bram",
    line: "“The reservoir ran dry, then the fog took the spark. Oil first, Mina. A dry lamp only smokes.”",
  },
  {
    id: "cabinet",
    text: "What is in the cabinet?",
    speaker: "Bram",
    line: "“My striker and a spare wick. Locked them away from the gulls — thieving little lighthouse critics.”",
  },
  {
    id: "boats",
    text: "Who is still out there?",
    speaker: "Bram",
    line: "“Three fishing boats and your cousin Lio. Take my scarf for the salt-filmed lens — and flash Lio the harbor signal from the mast: two short, one long. He will hold for the channel.”",
  },
  {
    id: "lens",
    text: "Why is the lens white?",
    speaker: "Bram",
    line: "“Sea salt and fog, baked into a crust. Polish it clear before you strike the spark, or the light will scatter.”",
  },
  {
    id: "leave",
    text: "I will fix it.",
    speaker: "Mina",
    line: "“Oil, spark, flame. Hold on, Lio — I am bringing the harbor back.”",
  },
];

// Mina's emotional arc, readable at a glance: her face, the painted badge
// above her head, and the dialogue speaker label all follow the same mood.
// It is derived from story state only — it never gates the puzzle.
export const MOODS = {
  worried: { label: "worried", glyph: "!", color: "#7dd3fc" },
  determined: { label: "determined", glyph: "★", color: "#ffd166" },
  focused: { label: "focused", glyph: "◎", color: "#35d0ba" },
  hopeful: { label: "hopeful", glyph: "✦", color: "#f9a8d4" },
  joyful: { label: "joyful", glyph: "♥", color: "#fb7185" },
};

export function moodFor(state) {
  if (state.homecomingDone || state.lampLit) return "joyful";
  if (state.signalAnswered) return "hopeful";
  if (state.view === "lookout" || state.signalInput.length > 0) return "determined";
  if (state.selectedItem === "scarf" || state.selectedItem === "sparkKit"
    || (state.lampOiled && !state.lensClean && state.inventory.includes("scarf"))) return "focused";
  if (state.promise || state.signalInput.length > 0 || state.talkedToBram) return "determined";
  return "worried";
}

export function objectiveFor(state) {
  if (state.homecomingDone) return "Lio is home. The harbor light holds.";
  if (state.lampLit && !state.boatTied) return "Tie Lio's boat to the mooring post.";
  if (state.lampLit) return "Choose how to welcome the boats home.";
  if (state.lampOiled && state.lensClean && state.inventory.includes("sparkKit") && !state.signalAnswered) {
    return "Signal Lio from the mast: two short flashes, one long.";
  }
  if (state.lampOiled && state.lensClean && state.inventory.includes("sparkKit")) {
    return "Lio answered. Use the spark kit on the harbor lamp.";
  }
  if (state.lampOiled && !state.lensClean) {
    return state.inventory.includes("scarf")
      ? "Polish the salt-filmed lens with Bram's scarf."
      : "Ask Bram about the boats — you need his scarf for the lens.";
  }
  if (state.lampOiled) return "Make a spark kit from the flint striker and cotton wick.";
  if (state.inventory.includes("fullFlask")) return "Pour the flask of oil into the harbor lamp.";
  if (state.cabinetOpen) return "Fill the flask at the oil cask.";
  if (state.talkedToBram) return "Fill the flask, then unlock the lamp cabinet.";
  return "Ask Bram why the harbor lamp went dark.";
}

export function hintFor(state) {
  if (state.homecomingDone) return "You did it. Restart if you want to hear Bram's other stories.";
  if (state.lampLit && !state.boatTied) return "Click the mooring rope to secure Lio's boat to the post.";
  if (state.lampLit) return "Pick a welcome: the fog bell, Bram's scarf, or Bram's lantern. Each ends the morning differently.";
  if (!state.talkedToBram) return "Click Bram. He knows what the lamp needs and remembers what you have done.";
  if (state.lampOiled && !state.lensClean) {
    return state.inventory.includes("scarf")
      ? "Select Bram's scarf, then click the harbor lamp to polish the lens."
      : "Talk to Bram and ask who is still out there. He will lend you his scarf.";
  }
  if (state.lampOiled && state.lensClean && state.inventory.includes("sparkKit") && !state.signalAnswered) {
    return "Click the signal mast, then flash two short and one long so Lio holds for the channel.";
  }
  if (state.lampOiled && state.lensClean && state.inventory.includes("sparkKit")) {
    return "Select the spark kit, then click the harbor lamp.";
  }
  if (state.inventory.includes("flint") && state.inventory.includes("wick")) {
    return "Click the flint striker, then click the cotton wick to combine them.";
  }
  if (state.inventory.includes("fullFlask") && !state.lampOiled) {
    return "Select the flask of oil, then click the harbor lamp.";
  }
  if (state.inventory.includes("flask") && !state.lampOiled) {
    return "Select the empty flask, then click the oil cask.";
  }
  if (!state.cabinetOpen) return "Select the brass key, then click the lamp cabinet.";
  return "Look for anything that glows, drips, locks, or ticks.";
}
