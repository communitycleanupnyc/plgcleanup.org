// The Trashathon signup: the two halves of the neighborhood and their
// meeting corners, each with its time. Read by the form (src/pages/trashathon/signup.astro) AND by the
// Cloudflare function that receives it (functions/api/trashathon-signup.ts),
// which only accepts a shift listed here — so this is the one place to change
// a corner or a time.

/** The day itself, as yyyy-mm-dd. Change the date here and nowhere else. */
export const DAY = "2027-04-24";

/** The day as people read it: "Saturday, April 24, 2027". On every Trashathon page and the email. */
export const DATE = new Date(`${DAY}T12:00:00Z`).toLocaleDateString("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

/** How long one shift lasts, in hours: what the calendar entries block out. */
export const SHIFT_HOURS = 1;

/**
 * The two halves, their carts' routes, and their meeting corners.
 *
 * Each half has a cart that snakes through it street by street (the lines in
 * ./trashathon-routes.json, drawn on the map): North PLG's starts at Empire
 * Blvd & New York Ave and works south to Midwood St; South PLG's starts at
 * Clarkson Ave & Flatbush Ave and works north to Rutland Rd, so the two meet
 * in the middle. A cart takes two hours per street, from 8am.
 *
 * Each corner is one shift: one hour, one place, SPOTS_PER_SLOT people. The
 * corner is where the cart is when the shift starts, halfway along its street
 * (Rogers Ave). `at` is the corner on the map, [longitude, latitude], read
 * off OpenStreetMap. `labelAt` is where the map writes the half's name.
 */
export const HALVES = [
  {
    id: "north",
    name: "North PLG",
    labelAt: [-73.9575, 40.662],
    shifts: [
      { corner: "Empire Blvd & Rogers Ave", time: "9am", at: [-73.953863, 40.663727] },
      { corner: "Sterling St & Rogers Ave", time: "11am", at: [-73.953786, 40.662945] },
      { corner: "Lefferts Ave & Rogers Ave", time: "1pm", at: [-73.9537, 40.662174] },
      { corner: "Lincoln Rd & Rogers Ave", time: "3pm", at: [-73.953615, 40.661388] },
      { corner: "Maple St & Rogers Ave", time: "5pm", at: [-73.953539, 40.660648] },
    ],
  },
  {
    id: "south",
    name: "South PLG",
    labelAt: [-73.9575, 40.6565],
    shifts: [
      { corner: "Clarkson Ave & Rogers Ave", time: "9am", at: [-73.952959, 40.65525] },
      { corner: "Parkside Ave & Rogers Ave", time: "11am", at: [-73.953048, 40.656081] },
      { corner: "Winthrop St & Rogers Ave", time: "1pm", at: [-73.953139, 40.656915] },
      { corner: "Hawthorne St & Rogers Ave", time: "3pm", at: [-73.95322, 40.657661] },
      { corner: "Fenimore St & Rogers Ave", time: "5pm", at: [-73.953309, 40.658514] },
    ],
  },
] as const;

export type Half = (typeof HALVES)[number];
export type Shift = Half["shifts"][number];

/** "9am" → 9, "1pm" → 13. */
export const hourOf = (time: string) => (parseInt(time) % 12) + (time.endsWith("pm") ? 12 : 0);

/** A shift's start and end: "9am" → "9am–10am", "11am" → "11am–12pm". */
export const timeRange = (time: string) => {
  const end = hourOf(time) + SHIFT_HOURS;
  return `${time}–${end % 12 || 12}${end < 12 ? "am" : "pm"}`;
};

/** What a radio button submits, e.g. "9am–10am at Empire Blvd & Rogers Ave": what
 * the sheet and the confirmation email show, as-is. Every corner is unique, so
 * the half's name isn't needed to tell two shifts apart. */
export const slotValue = (shift: Shift) => `${timeRange(shift.time)} at ${shift.corner}`;

/**
 * How many people each shift takes. Once the sheet holds this many rows for a
 * shift, the form shows it as full and the sheet refuses more. Deleting a row
 * in the sheet frees its spot again.
 */
export const SPOTS_PER_SLOT = 2;

export const SLOTS: string[] = HALVES.flatMap((half) =>
  half.shifts.map((shift) => slotValue(shift)),
);
