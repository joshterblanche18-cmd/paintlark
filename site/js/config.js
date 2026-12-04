// Paintlark is a MADE-UP painting company: a sample design by Tarnfield. Nobody real is behind it.
// Rules for this file: no reviews, star ratings, years in business or customer results (there are none),
// a phone number that can't ring anybody (local numbers never start with 0), and an email address on
// .example, which is reserved worldwide and can never be registered.

export const CONFIG = {
  business: { name: "Paintlark", city: "Gqeberha", siteUrl: "https://paintlark.pages.dev", themeKey: "paintlark-theme" },

  studio: { // the real business behind the sample
    name: "Tarnfield", url: "https://tarnfieldstudio.com/", wa: "27789847818",
    ask: "Hi Josh, I saw the Paintlark sample website. I'd like one like it for my business."
  },

  contact: {
    phoneDisplay: "041 000 0000", email: "hello@paintlark.example",
    hours: [["Monday to Friday", "07:30 to 17:00"], ["Saturday", "08:00 to 12:00"]],
    areas: ["Walmer", "Summerstrand", "Humewood", "Newton Park", "Lorraine", "Mill Park", "Sherwood", "Bluewater Bay", "Despatch", "Kariega"]
  },

  nav: [["Services", "#services"], ["Paint calculator", "#paint"], ["Get a quote", "#quote"], ["Contact", "#contact"]],

  // hex: the paint, dark enough for white words. glow: the same colour for words on black.
  colours: [
    { id: "aloe", name: "Aloe red", hex: "#cf3d17", glow: "#ff7a55" },
    { id: "algoa", name: "Algoa blue", hex: "#1f52b5", glow: "#84aaff" },
    { id: "fynbos", name: "Fynbos green", hex: "#23694a", glow: "#62c79a" },
    { id: "protea", name: "Protea pink", hex: "#b92f5c", glow: "#ff87ad" },
    { id: "karoo", name: "Karoo gold", hex: "#a4600f", glow: "#eda34a" },
    { id: "kingfisher", name: "Kingfisher teal", hex: "#0a6a7d", glow: "#55c3d8" }
  ],

  services: [
    { id: "inside", name: "Inside walls and ceilings", text: "Furniture moved and covered, edges taped, two full coats. You get a clean room back." , alt: "A wall half painted with a roller, with a ladder and a tin of paint" },
    { id: "outside", name: "Outside walls", text: "We wash, scrape and prime first, then paint with a coat made for sun, wind and sea air.", alt: "A painted house with white windows and plants in pots" },
    { id: "roofs", name: "Roofs", text: "Rust treated, loose paint off, then a roof coat rolled on from the ridge down.", alt: "A corrugated roof, half rusted and half freshly painted" },
    { id: "doors", name: "Doors, trims and cupboards", text: "Sanded smooth and finished in a hard-wearing enamel, so it wipes clean.", alt: "A freshly painted front door with brass fittings" },
    { id: "decks", name: "Decks and wood", text: "Grey, thirsty timber sanded back and oiled until the grain shows again.", alt: "A wooden deck, half grey and half freshly oiled" },
    { id: "cracks", name: "Cracks and damp", text: "We find out why it cracked, fix that, then fill it and paint it so it stays gone.", alt: "A cracked wall being filled before it is painted" }
  ],

  promises: ["Free quotes", "Floors and furniture covered", "Walls fixed before they're painted", "Two full coats"],

  quote: {
    rooms: ["One room", "Two or three rooms", "The whole house", "A shop or office", "Not sure yet"],
    timing: ["As soon as you can", "In the next month or two", "Just getting prices for now"]
  }
};

const clean = v => (typeof v === "string" ? v.trim() : "");
export const colourById = id => CONFIG.colours.find(c => c.id === id) || CONFIG.colours[0];

// The message the quote builder writes. Blank answers leave their line out, with no gaps.
export function buildQuoteMessage(f = {}) {
  const lines = ["Hi Paintlark, I'd like a quote, please."], d = [];
  for (const [label, key] of [["Job", "job"], ["Size", "size"], ["Colour", "colour"], ["Where", "suburb"], ["When", "timing"], ["Paint", "paint"]]) if (clean(f[key])) d.push(`${label}: ${clean(f[key])}`);
  if (d.length) lines.push("", ...d);
  lines.push("", "Thanks" + (clean(f.name) ? ", " + clean(f.name) : "") + "!");
  return lines.join("\n");
}

export const SPREAD = 8; // square metres a litre covers, one coat (a careful, everyday figure)
// Wall area less doors (1.6 m2 each) and windows (1.5 m2 each), then litres, then tins of 5 and 1 litre.
export function paintFor({ length, width, height, doors, windows, coats }) {
  const area = Math.max(0, 2 * (length + width) * height - doors * 1.6 - windows * 1.5), litres = area * coats / SPREAD;
  const whole = Math.max(0, Math.ceil(litres - 1e-9)); let five = Math.floor(whole / 5), one = whole % 5;
  if (one >= 4) { five++; one = 0; }
  return { area, litres, five, one };
}
