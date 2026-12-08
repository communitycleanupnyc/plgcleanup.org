// GET /api/trashathon-slots → {"full": ["9am–10am at Empire Blvd & Rogers Ave", …]}: the time
// slots that already have SPOTS_PER_SLOT signups in the team's sheet. The
// signup form (src/pages/trashathon/signup.astro) asks on load and greys those
// out. Only a convenience: the sheet's own script refuses a signup for a full
// slot whatever the form showed (see scripts/trashathon-sheet.gs).
import { SLOTS, SPOTS_PER_SLOT } from "../../src/data/trashathon";

interface Context {
  env: { SHEET_URL?: string };
}

export const onRequestGet = async ({ env }: Context) => {
  let full: string[] = [];
  try {
    const counts: Record<string, number> = await (await fetch(env.SHEET_URL!)).json();
    full = SLOTS.filter((slot) => (counts[slot] ?? 0) >= SPOTS_PER_SLOT);
  } catch (error) {
    // The form then simply shows every slot as open; the sheet still refuses
    // a full one, so nobody gets in who shouldn't.
    console.error("[trashathon-slots]", error);
  }
  return Response.json({ full }, { headers: { "Cache-Control": "no-store" } });
};
