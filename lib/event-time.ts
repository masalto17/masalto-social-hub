export const EVENT_TIME_ZONE = "America/Argentina/San_Juan";

export function isUpcomingEvent(startDate: string, now = Date.now()): boolean {
  const start = Date.parse(startDate);
  return Number.isFinite(start) && Number.isFinite(now) && start > now;
}

export function formatEventDate(startDate: string) {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: EVENT_TIME_ZONE, weekday: "long", day: "numeric", month: "long", year: "numeric",
  }).format(new Date(startDate));
}

export function formatEventTime(startDate: string) {
  return new Intl.DateTimeFormat("es-AR", {
    timeZone: EVENT_TIME_ZONE, hour: "2-digit", minute: "2-digit", hour12: false,
  }).format(new Date(startDate));
}

// Evaluated on the server per request; one clock snapshot for the whole list.
export function upcomingEvents<T extends {startDate: string}>(events: readonly T[], now = Date.now()): T[] {
  return events.filter(event => isUpcomingEvent(event.startDate, now));
}
