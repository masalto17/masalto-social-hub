import { expect, test } from "@playwright/test";
import { getSabrosoTicketUrl } from "@/lib/sabroso-event";
import { isUpcomingEvent, formatEventDate, formatEventTime } from "@/lib/event-time";
import {
  getPublicEventBySlug,
  publicEvents,
} from "@/lib/public-events";

test("keeps public event slugs unique", () => {
  const slugs = publicEvents.map((event) => event.slug);
  expect(new Set(slugs).size).toBe(slugs.length);
});

test("resolves Sabroso from the shared public registry", () => {
  const event = getPublicEventBySlug("sabroso-san-juan-2026");

  expect(event?.name).toBe("Sabroso en San Juan");
  expect(event?.startDate).toBe("2026-08-28T23:00:00-03:00");
  expect(event?.assets.poster).toMatch(/^\/events\/sabroso-2026\//);
});

test("uses San Juan date and expires public listings at the announced start", () => {
  const start = "2026-08-28T23:00:00-03:00";
  expect(isUpcomingEvent(start, Date.parse("2026-08-29T01:59:59Z"))).toBe(true);
  expect(isUpcomingEvent(start, Date.parse("2026-08-29T02:00:00Z"))).toBe(false);
  expect(isUpcomingEvent(start, Date.parse("2026-12-22T12:00:00Z"))).toBe(false);
  expect(isUpcomingEvent("invalid-date")).toBe(false);
  expect(formatEventTime(start)).toBe("23:00");
  expect(formatEventDate(start)).toMatch(/28 de agosto de 2026/);
});

test("ticket URL still retains attribution for future events", () => {
  const old = process.env.NEXT_PUBLIC_SABROSO_TICKET_URL;
  process.env.NEXT_PUBLIC_SABROSO_TICKET_URL = "https://www.entradaweb.com.ar/evento/sabroso-test/step/1";
  try {
    const url = new URL(getSabrosoTicketUrl());
    expect(url.hostname).toBe("www.entradaweb.com.ar");
    expect(url.pathname).toBe("/evento/sabroso-test/step/1");
    expect(url.searchParams.get("utm_source")).toBe("masalto");
    expect(url.searchParams.get("utm_medium")).toBe("event_page");
    expect(url.searchParams.get("utm_campaign")).toBe("sabroso_2026");
  } finally {
    if (old === undefined) delete process.env.NEXT_PUBLIC_SABROSO_TICKET_URL;
    else process.env.NEXT_PUBLIC_SABROSO_TICKET_URL = old;
  }
});
