// Receives the Trashathon signup form (src/pages/trashathon/signup.astro) and
// adds it as a row to the team's Google Sheet.
//
// This is a Cloudflare Pages Function: Pages finds this `functions/` folder on
// its own and runs this file for POST /api/trashathon-signup. Every other page
// of the site stays static. It hands the row to the Apps Script attached to the
// sheet (scripts/trashathon-sheet.gs), whose web-app URL lives in the Pages
// project's settings as SHEET_URL, never in the repo: anyone holding it could
// write to the sheet.
import { DATE, SLOTS, SPOTS_PER_SLOT } from "../../src/data/trashathon";

interface Context {
  request: Request;
  env: { SHEET_URL?: string };
}

export const onRequestPost = async ({ request, env }: Context) => {
  const form = await request.formData();
  const field = (key: string, max: number) =>
    String(form.get(key) ?? "")
      .trim()
      .slice(0, max);
  const goTo = (path: string) => Response.redirect(new URL(path, request.url).toString(), 303);

  // Only a bot fills in the hidden field. Tell it "thanks" and drop the row.
  if (field("website", 1)) return goTo("/trashathon/thank-you");

  const row = { name: field("name", 100), email: field("email", 200), slot: field("slot", 100) };
  if (!row.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email) || !SLOTS.includes(row.slot)) {
    return page(400, "Please go back and fill in your name, your email, and a time slot.");
  }

  try {
    const res = await fetch(env.SHEET_URL!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      // `date` and `site` are for the confirmation email the script sends,
      // so the email never names a date of its own.
      body: JSON.stringify({
        ...row,
        spots: SPOTS_PER_SLOT,
        date: DATE,
        site: new URL(request.url).origin,
      }),
    });
    // Apps Script answers 200 even when the script fails (with an HTML error
    // page), so only its own "ok" counts as saved.
    const answer = (await res.text()).trim();
    if (answer === "full") {
      return page(409, "Sorry, that time slot just filled up. Please go back and pick another.");
    }
    if (answer !== "ok") throw new Error(`sheet answered ${res.status}`);
  } catch (error) {
    console.error("[trashathon-signup]", error);
    return page(502, "Sorry, your signup didn't go through. Please try again in a minute.");
  }
  // The thank-you page shows the shift back to them. Only the slot goes in
  // the address: names and emails stay out of browser history and logs.
  return goTo(`/trashathon/thank-you?slot=${encodeURIComponent(row.slot)}`);
};

/** A bare page for the two ways this can fail. */
const page = (status: number, message: string) =>
  new Response(
    `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">` +
      `<title>Trashathon signup</title><p>${message}</p>` +
      `<p>Still stuck? Email <a href="mailto:communitycleanupplg@gmail.com">communitycleanupplg@gmail.com</a>.</p>` +
      `<p><a href="/trashathon/signup">Back to the form</a></p>`,
    { status, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
