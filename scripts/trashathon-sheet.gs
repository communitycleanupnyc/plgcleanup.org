// The Google Apps Script behind the Trashathon signup sheet. It is NOT run from
// this repo: a copy lives inside the sheet itself, and this file is the record
// of what that copy says. The site's Cloudflare function
// (functions/api/trashathon-signup.ts) posts each signup here as
// {"name", "email", "slot"}, and this adds it as a row.
//
// Setting it up (once, by someone who can edit the sheet):
//   1. Open the sheet → Extensions → Apps Script. Replace what's there with
//      this file and save.
//   2. Deploy → New deployment → type "Web app". Execute as: Me.
//      Who has access: Anyone. Deploy, allow the permissions it asks for, and
//      copy the web app URL (it ends in /exec).
//   3. Cloudflare dashboard → Workers & Pages → plgcleanup-org → Settings →
//      Variables and secrets → add a Secret named SHEET_URL with that URL, for
//      Production. Then redeploy the site (or push any commit).
//
// After editing this script, Deploy → Manage deployments → edit → Version:
// "New version". That keeps the same URL; a *new* deployment gets a new URL,
// and SHEET_URL must then be updated to match.

function doPost(e) {
  const signup = JSON.parse(e.postData.contents);
  // A cell starting with = + - or @ would be read as a formula. Quote it.
  const text = (value) => (/^[=+\-@]/.test(value) ? "'" + value : value);
  SpreadsheetApp.getActiveSpreadsheet()
    .getSheets()[0]
    .appendRow([new Date(), text(signup.name), text(signup.email), signup.slot]);
  return ContentService.createTextOutput("ok");
}
