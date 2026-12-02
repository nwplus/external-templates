import { afterEach, describe, expect, it, vi } from "vitest";

import {
  getApplicationDeadline,
  getFaqs,
  getSponsors,
  toDeadlineMs,
} from "./platform-api";

const respondWith = (status: number, body: unknown) => {
  const fetchMock = vi.fn<typeof fetch>(
    async () => new Response(JSON.stringify(body), { status })
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};

afterEach(() => vi.unstubAllGlobals());

describe("toDeadlineMs", () => {
  it("parses the API's ISO 8601 dates", () => {
    expect(toDeadlineMs("2026-12-20T06:59:00.000Z")).toBe(
      Date.UTC(2026, 11, 20, 6, 59)
    );
  });

  it("is null for a missing or unparseable deadline", () => {
    expect(toDeadlineMs(null)).toBeNull();
    expect(toDeadlineMs(undefined)).toBeNull();
    expect(toDeadlineMs("soon")).toBeNull();
  });
});

describe("getFaqs", () => {
  it("reads this site's own season", async () => {
    const faqs = [
      { id: "1", question: "Cost?", answer: "Free", category: "General" },
    ];
    const fetchMock = respondWith(200, { faqs, sponsors: [] });
    expect(await getFaqs()).toEqual(faqs);
    expect(fetchMock.mock.calls[0]?.[0]).toMatch(
      /\/public\/hackathons\/nwhacks\/content\?year=2027$/
    );
  });

  it("is empty until organizers create the season", async () => {
    respondWith(404, { error: { code: "NOT_FOUND" } });
    expect(await getFaqs()).toEqual([]);
  });

  it("throws when the API fails", async () => {
    respondWith(500, {});
    await expect(getFaqs()).rejects.toThrow("500");
  });
});

describe("getSponsors", () => {
  it("reads this site's own season", async () => {
    const sponsors = [
      {
        id: "1",
        name: "TELUS",
        tier: "platinum",
        logoUrl: "https://api.nwplus.io/files/cms/telus.png",
        linkUrl: "https://www.telus.com",
        blurb: null,
      },
    ];
    const fetchMock = respondWith(200, { faqs: [], sponsors });
    expect(await getSponsors()).toEqual(sponsors);
    expect(fetchMock.mock.calls[0]?.[0]).toMatch(
      /\/public\/hackathons\/nwhacks\/content\?year=2027$/
    );
  });

  it("is empty until organizers create the season", async () => {
    respondWith(404, { error: { code: "NOT_FOUND" } });
    expect(await getSponsors()).toEqual([]);
  });
});

describe("getApplicationDeadline", () => {
  it("returns the deadline in epoch millis", async () => {
    respondWith(200, { applicationDeadline: "2026-12-20T06:59:00.000Z" });
    expect(await getApplicationDeadline()).toBe(Date.UTC(2026, 11, 20, 6, 59));
  });

  it("is null when the deadline is unset or the season is missing", async () => {
    respondWith(200, { applicationDeadline: null });
    expect(await getApplicationDeadline()).toBeNull();
    respondWith(404, {});
    expect(await getApplicationDeadline()).toBeNull();
  });
});
