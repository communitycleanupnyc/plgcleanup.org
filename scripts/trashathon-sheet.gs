// The Google Apps Script behind the Trashathon signup sheet. It is NOT run from
// this repo: a copy lives inside the sheet itself, and this file is the record
// of what that copy says. The site's Cloudflare functions talk to it:
//   - functions/api/trashathon-signup.ts posts each signup as
//     {"name", "email", "slot", "spots", "date", "site"}. This emails the
//     volunteer a confirmation and adds the signup as a row, unless that slot
//     already has `spots` rows, when it answers "full" instead.
//   - functions/api/trashathon-slots.ts asks (GET) how many rows each slot
//     has, so the form can grey out the full ones.
// A slot's count is the number of rows whose 4th column (D) is that slot, so
// deleting a row frees its spot. Column E says whether the confirmation email
// went out: "emailed", or "not emailed" (Gmail allows about 100 a day from a
// free account), in which case the signup still counts — write to them by hand.
//
// The email comes FROM the Google account that deployed this script (step 2:
// "Execute as: Me"), so deploy it from the team's account.
//
// Setting it up (once, by someone who can edit the sheet):
//   1. Open the sheet → Extensions → Apps Script. Replace what's there with
//      this file and save.
//   2. Deploy → New deployment → type "Web app". Execute as: Me.
//      Who has access: Anyone. Deploy, allow the permissions it asks for (sheets and
//      sending email), and
//      copy the web app URL (it ends in /exec).
//   3. Cloudflare dashboard → Workers & Pages → plgcleanup-org → Settings →
//      Variables and secrets → add a Secret named SHEET_URL with that URL, for
//      BOTH Production and Preview. Then redeploy (or push any commit).
//
// If column E says "not emailed: …", the rest of it is Google's reason. Most
// often the script lacks permission to send email: pick testEmail in the
// toolbar's function menu, click Run, and allow what Google asks. (Running
// doPost from the editor always fails: it needs a signup from the website.)
//
// After editing this script, Deploy → Manage deployments → pencil (edit) →
// Version: "New version" → Deploy. That keeps the same URL; a *new*
// deployment gets a new URL, and SHEET_URL must then be updated to match.

function doPost(e) {
  const signup = JSON.parse(e.postData.contents);
  // One signup at a time, so two people can't both take a slot's last spot.
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (counts(sheet)[signup.slot] >= signup.spots) return reply("full");
    // A cell starting with = + - or @ would be read as a formula. Quote it.
    const text = (value) => (/^[=+\-@]/.test(value) ? "'" + value : value);
    sheet.appendRow([
      new Date(),
      text(signup.name),
      text(signup.email),
      signup.slot,
      confirm(signup),
    ]);
    return reply("ok");
  } finally {
    lock.releaseLock();
  }
}

/** Emails the volunteer what they signed up for. Says whether it went out, and if not, why. */
function confirm(signup) {
  try {
    MailApp.sendEmail({
      to: signup.email,
      name: "Community Cleanup PLG",
      subject: "You're signed up for the PLG Trashathon!",
      body: [
        "Hi " + signup.name + ",",
        "",
        "You're signed up for the PLG Trashathon for the following 1-hour volunteering shift:",
        "",
        "    " + signup.slot,
        "    " + signup.date,
        "",
        "You'll receive a follow-up email with more details a few days before the event :)",
        "",
        "See all volunteering shifts in the neighborhood on the map: " +
          signup.site +
          "/trashathon/signup",
        "",
        "Questions? Reply to this email.",
        "",
        "Community Cleanup PLG Team",
        "https://plgcleanup.org",
        "https://www.instagram.com/communitycleanupplg",
      ].join("\n"),
    });
    return "emailed";
  } catch (error) {
    console.error(error);
    return "not emailed: " + error.message;
  }
}

/** Run from the editor: emails you a sample confirmation, or logs why it can't. */
function testEmail() {
  const me = Session.getEffectiveUser().getEmail();
  console.log(
    confirm({
      name: "Test",
      email: me,
      slot: "9am–10am at Empire Blvd & Rogers Ave",
      date: "Saturday, April 24, 2027",
      site: "https://plgcleanup.org",
    }) +
      " (to " +
      me +
      ")",
  );
}

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  return reply(JSON.stringify(counts(sheet)));
}

/** { "9am–10am at Empire Blvd & Rogers Ave": 2, … } — how many rows each slot has. */
function counts(sheet) {
  const tally = {};
  for (const row of sheet.getDataRange().getValues()) {
    const slot = String(row[3]);
    tally[slot] = (tally[slot] || 0) + 1;
  }
  return tally;
}

function reply(text) {
  return ContentService.createTextOutput(text);
}
