// /trashathon/calendar/<shift>.ics — one calendar event per Trashathon shift,
// for Apple Calendar and Outlook. Built by src/lib/trashathon-calendar.ts.
// Its Content-Type comes from public/_headers: a static build drops this one.
import { SHIFTS } from "../../../lib/trashathon-calendar";

export const getStaticPaths = () => SHIFTS.map((s) => ({ params: { slot: s.id }, props: s }));

export const GET = ({ props }: { props: (typeof SHIFTS)[number] }) => new Response(props.ics);
