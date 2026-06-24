import { afterEach, describe, expect, it, vi } from "vitest";

import { retryDelayMs } from "@/lib/gitlab";

function responseWithRetryAfter(value?: string): Response {
  const headers = new Headers();
  if (value !== undefined) headers.set("retry-after", value);
  return new Response(null, { status: 429, headers });
}

describe("retryDelayMs", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("respects Retry-After given in seconds", () => {
    expect(retryDelayMs(responseWithRetryAfter("30"), 0)).toBe(30_000);
  });

  it("respects Retry-After given as an HTTP date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-23T12:00:00Z"));

    const tenSecondsLater = new Date("2026-06-23T12:00:10Z").toUTCString();
    expect(retryDelayMs(responseWithRetryAfter(tenSecondsLater), 0)).toBe(10_000);
  });

  it("does not return a negative value for a past Retry-After date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-23T12:00:00Z"));

    const past = new Date("2026-06-23T11:59:50Z").toUTCString();
    expect(retryDelayMs(responseWithRetryAfter(past), 0)).toBe(0);
  });

  it("uses exponential backoff when Retry-After is absent", () => {
    expect(retryDelayMs(responseWithRetryAfter(), 0)).toBe(1_000);
    expect(retryDelayMs(responseWithRetryAfter(), 1)).toBe(2_000);
    expect(retryDelayMs(responseWithRetryAfter(), 2)).toBe(4_000);
    expect(retryDelayMs(responseWithRetryAfter(), 3)).toBe(8_000);
  });

  it("caps the backoff at 30 s", () => {
    expect(retryDelayMs(responseWithRetryAfter(), 10)).toBe(30_000);
  });
});
