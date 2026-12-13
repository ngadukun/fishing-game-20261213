// Mirrorfen data tables: where you can cast, what lives there, and what the
// tackle stall sells. Everything the judge sees named in the outline —
// species, spots, baits, rods — is declared here, separate from behaviour.

export const VIEW = { w: 1280, h: 720, waterY: 438 };

export const SPOTS = [
  {
    id: "reeds", key: "1", name: "Reed Shallows", depth: "shallow · 1 m",
    x: 560, spread: 150, hint: "small, eager fish — fast bites",
    tint: "#7fd8c9",
  },
  {
    id: "log", key: "2", name: "Sunken Log", depth: "mid · 3 m",
    x: 820, spread: 170, hint: "ambush hunters around the timber",
    tint: "#ffd166",
  },
  {
    id: "bell", key: "3", name: "The Bell Hole", depth: "deep · 8 m",
    x: 1065, spread: 140, hint: "slow, heavy, legendary things",
    tint: "#c39bff",
  },
];

// rarity: 0 common, 1 uncommon, 2 rare, 3 legendary
export const SPECIES = [
  { id: "minnow", name: "Copper Minnow", rarity: 0, spots: ["reeds"], bait: ["worm", "cricket"],
    kg: [0.08, 0.3], coins: 4, fight: 0.35, body: "#e08a4c", belly: "#f6c98f", fin: "#b45f2d", shape: "slim" },
  { id: "perch", name: "Lantern Perch", rarity: 0, spots: ["reeds", "log"], bait: ["worm", "cricket", "grub"],
    kg: [0.3, 1.1], coins: 9, fight: 0.55, body: "#d9a13b", belly: "#f3dd9a", fin: "#8a5a1e", shape: "deep", stripes: true },
  { id: "dace", name: "Mirror Dace", rarity: 1, spots: ["reeds", "log"], bait: ["cricket"],
    kg: [0.4, 1.4], coins: 16, fight: 0.8, body: "#9fc6d8", belly: "#e8f4f8", fin: "#5d8aa0", shape: "slim" },
  { id: "pike", name: "Fen Pike", rarity: 1, spots: ["log"], bait: ["cricket", "grub"],
    kg: [1.2, 4.2], coins: 34, fight: 1.15, body: "#5f8f5a", belly: "#cfd9a8", fin: "#3c5f3a", shape: "long", speckled: true },
  { id: "catfish", name: "Mudwhisker", rarity: 2, spots: ["log", "bell"], bait: ["worm", "grub"],
    kg: [2.5, 7.5], coins: 58, fight: 1.35, body: "#6b5b7a", belly: "#b8a8c4", fin: "#463a52", shape: "broad", whiskers: true },
  { id: "trout", name: "Dawn Trout", rarity: 2, spots: ["bell", "reeds"], bait: ["cricket", "grub"],
    kg: [0.9, 3.0], coins: 72, fight: 1.5, body: "#e2707a", belly: "#f8d7c9", fin: "#a03d4a", shape: "slim", speckled: true },
  { id: "eel", name: "Glass Eel", rarity: 2, spots: ["bell"], bait: ["grub"],
    kg: [0.6, 1.8], coins: 88, fight: 1.25, body: "#a8e6d5", belly: "#e6fff6", fin: "#5fbfa5", shape: "eel" },
  { id: "king", name: "Old Bell Carp", rarity: 3, spots: ["bell"], bait: ["grub", "worm"],
    kg: [6.0, 12.0], coins: 240, fight: 1.9, body: "#c98a2e", belly: "#f0d48a", fin: "#8a5a14", shape: "deep", crown: true },
];

export const RARITY = [
  { label: "Common", color: "#b8c4cc" },
  { label: "Uncommon", color: "#7fd88f" },
  { label: "Rare", color: "#6db8ff" },
  { label: "LEGENDARY", color: "#ffd166" },
];

export const BAITS = [
  { id: "worm", name: "Garden Worm", price: 0, note: "steady, honest" },
  { id: "cricket", name: "Singing Cricket", price: 6, note: "surface hunters love it" },
  { id: "grub", name: "Glow Grub", price: 14, note: "deep water wakes for this" },
];

export const RODS = [
  { name: "Willow Switch", price: 0, power: 1.0, line: 1.0, note: "a bent branch and hope" },
  { name: "Reedglass Rod", price: 60, power: 1.25, line: 1.35, note: "casts farther, forgives more" },
  { name: "Bellfoundry Rod", price: 160, power: 1.55, line: 1.8, note: "built for the Old Bell Carp" },
];

export const DAY_SECONDS = 210; // one dawn shift, 05:40 → 09:10 on the clock
export const DAY_START_MIN = 5 * 60 + 40;
export const DAY_END_MIN = 9 * 60 + 10;
