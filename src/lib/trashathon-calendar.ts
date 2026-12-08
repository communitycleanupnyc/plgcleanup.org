// Calendar entries for each Trashathon shift, offered on the thank-you page
// (src/pages/trashathon/thank-you.astro): a Google Calendar link, and an .ics
// file for Apple Calendar and Outlook (src/pages/trashathon/calendar/[slot].ics.ts).
// Kept apart from src/data/trashathon.ts because the Cloudflare function
// imports that file, and this one pulls in the schedule's build-time code.
import { DAY, HALVES, SHIFT_HOURS, slotValue, timeRange } from "../data/trashathon";
import { easternDate } from "../data/schedule";
import { prop, stamp, text } from "./calendar-feed";

const ORIGIN = new URL(import.meta.env.SITE);
const MAP_URL = new URL("/trashathon/signup", ORIGIN).href;

export const SHIFTS = HALVES.flatMap((half) =>
  half.shifts.map((shift) => {
    const { corner, time } = shift;
    const slot = slotValue(half, shift);
    const start = easternDate(DAY, time, `Trashathon time "${time}"`);
    const end = new Date(start.getTime() + SHIFT_HOURS * 3_600_000);
    const title = `PLG Trashathon: ${timeRange(time)} at ${corner}`;
    const WHERE = `${corner}, Brooklyn, NY`;
    const details = `Your Trashathon shift with Community Cleanup PLG, in ${half.name}. Map: ${MAP_URL}`;
    // "North PLG, Nostrand Ave & Maple St, 10am" → "north-plg-nostrand-ave-maple-st-10am",
    // the .ics file's name.
    const id = slot.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const googleUrl = `https://calendar.google.com/calendar/render?${new URLSearchParams({
      action: "TEMPLATE",
      text: title,
      dates: `${stamp(start.toISOString())}/${stamp(end.toISOString())}`,
      location: WHERE,
      details,
    })}`;
    // One event, in the same shape as the cleanup feed (src/lib/calendar-feed.ts),
    // whose helpers fold and escape every line. UTC times need no VTIMEZONE.
    const ics = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Community Cleanup PLG//Trashathon//EN",
      "BEGIN:VEVENT",
      prop("UID", `trashathon-${id}-${DAY}@${ORIGIN.host}`),
      prop("DTSTAMP", stamp(new Date().toISOString())),
      prop("DTSTART", stamp(start.toISOString())),
      prop("DTEND", stamp(end.toISOString())),
      text("SUMMARY", title),
      text("LOCATION", WHERE),
      text("DESCRIPTION", details),
      prop("URL", MAP_URL),
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n");
    return {
      slot,
      id,
      half: half.name,
      corner,
      time,
      googleUrl,
      icsPath: `/trashathon/calendar/${id}.ics`,
      ics,
    };
  }),
);
