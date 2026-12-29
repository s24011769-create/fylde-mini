/**
 * PART 2 - dispatch-date rules.
 *
 * Return the UK calendar date ("YYYY-MM-DD") on which an order that our
 * prescriber approved at `approvedAt` will be dispatched by the pharmacy.
 *
 * Rules:
 *  - The pharmacy dispatches Monday to Friday only.
 *  - Orders approved BEFORE 12:00 (midday) UK time on a dispatch day go out
 *    the same day. At 12:00 or later, they go out on the next dispatch day.
 *  - `closures` lists extra closed dates ("YYYY-MM-DD", UK dates), e.g. bank
 *    holidays and Christmas. A closed date is never a dispatch day.
 *  - "UK time" means Europe/London, so remember GMT in winter and BST
 *    (GMT+1) in summer. The server itself runs in UTC.
 *
 * You may not add new npm dependencies for this part.
 */

const LONDON_TZ = "Europe/London";
const DAY_MS = 24 * 60 * 60 * 1000;

/** Calendar date ("YYYY-MM-DD") and hour (0-23) of a moment in UK time. */
function londonParts(at: Date): { date: string; hour: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: LONDON_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hour12: false,
  }).formatToParts(at);
  const get = (type: string) => parts.find((p) => p.type === type)!.value;
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    hour: Number(get("hour")) % 24,
  };
}

/** The calendar date after `date`, as UTC noon so DST shifts cannot bite. */
function nextDay(date: string): string {
  const t = new Date(`${date}T12:00:00Z`).getTime() + DAY_MS;
  return new Date(t).toISOString().slice(0, 10);
}

function isDispatchDay(date: string, closed: Set<string>): boolean {
  if (closed.has(date)) return false;
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  return day >= 1 && day <= 5;
}

export function nextDispatchDate(
  approvedAt: Date,
  closures: string[] = [],
): string {
  const closed = new Set(closures);
  const { date: approvedDate, hour } = londonParts(approvedAt);

  let candidate = hour >= 12 ? nextDay(approvedDate) : approvedDate;
  while (!isDispatchDay(candidate, closed)) {
    candidate = nextDay(candidate);
  }
  return candidate;
}
