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

export function objectiveFor(state) {
  if (state.lampLit) return "The harbor lamp is lit. The boats can come home.";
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
  if (state.lampLit) return "You did it. Restart if you want to hear Bram's other stories.";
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
