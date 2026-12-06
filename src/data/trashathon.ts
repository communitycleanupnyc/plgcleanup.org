// The Trashathon signup: the two halves of the neighborhood and their time
// slots. Read by the form (src/pages/trashathon/signup.astro) AND by the
// Cloudflare function that receives it (functions/api/trashathon-signup.ts),
// which only accepts a slot listed here — so this is the one place to change
// a time.
//
// The shapes are in ./trashathon-halves.json: Prospect Lefferts Gardens from
// ./nyc-neighborhoods.geojson, cut in two along Rutland Road's centreline
// (OpenStreetMap), which runs across the middle of the neighborhood. They are
// data, not computed at build time; to move the line, redraw that file (any
// GIS tool, or geojson.io) and keep each feature's "half" property.

/** The day itself, as people read it. Shown on /trashathon, the form, and the thank-you page. */
export const DATE = "Saturday, April 24, 2027";

export const HALVES = [
  { id: "north", name: "North half", where: "north of Rutland Rd", times: ["10am", "11am"] },
  { id: "south", name: "South half", where: "south of Rutland Rd", times: ["1pm", "2pm"] },
] as const;

/** The value a radio button submits, e.g. "North half, 10am" — readable as-is in the sheet. */
export const slotValue = (half: (typeof HALVES)[number], time: string) => `${half.name}, ${time}`;

/**
 * How many people each time slot takes. Once the sheet holds this many rows
 * for a slot, the form shows it as full and the sheet refuses more. Deleting
 * a row in the sheet frees its spot again.
 */
export const SPOTS_PER_SLOT = 2;

export const SLOTS: string[] = HALVES.flatMap((half) => half.times.map((t) => slotValue(half, t)));
