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
    labelX: 862,
    labelY: 302,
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
];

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
    line: "“Three fishing boats and your cousin Lio. He follows this light the way moths follow a porch bulb.”",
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
  if (state.lampOiled && state.inventory.includes("sparkKit")) return "Use the spark kit on the harbor lamp.";
  if (state.lampOiled) return "Make a spark kit from the flint striker and cotton wick.";
  if (state.inventory.includes("fullFlask")) return "Pour the flask of oil into the harbor lamp.";
  if (state.cabinetOpen) return "Fill the flask at the oil cask.";
  if (state.talkedToBram) return "Fill the flask, then unlock the lamp cabinet.";
  return "Ask Bram why the harbor lamp went dark.";
}

export function hintFor(state) {
  if (state.lampLit) return "You did it. Restart if you want to hear Bram's other stories.";
  if (!state.talkedToBram) return "Click Bram. He knows what the lamp needs and remembers what you have done.";
  if (state.inventory.includes("flask")) return "Select the empty flask, then click the oil cask.";
  if (!state.cabinetOpen) return "Select the brass key, then click the lamp cabinet.";
  if (state.inventory.includes("flint") && state.inventory.includes("wick")) {
    return "Click the flint striker, then click the cotton wick to combine them.";
  }
  if (state.inventory.includes("fullFlask") && !state.lampOiled) {
    return "Select the flask of oil, then click the harbor lamp.";
  }
  if (state.lampOiled && state.inventory.includes("sparkKit")) {
    return "Select the spark kit, then click the harbor lamp.";
  }
  return "Look for anything that glows, drips, locks, or ticks.";
}
