import { describe, expect, it } from "vitest";

import { mapSettled } from "@/lib/concurrency";

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("mapSettled", () => {
  it("preserves result order matching the input order", async () => {
    const items = [1, 2, 3, 4, 5];

    const results = await mapSettled(items, 2, async (n) => {
      await new Promise((resolve) => setTimeout(resolve, (6 - n) * 5));
      return n * 10;
    });

    expect(
      results.map((r) => (r.status === "fulfilled" ? r.value : null)),
    ).toEqual([10, 20, 30, 40, 50]);
  });

  it("never exceeds the given concurrency limit", async () => {
    let active = 0;
    let maxActive = 0;

    await mapSettled(
      Array.from({ length: 20 }, (_, i) => i),
      3,
      async (n) => {
        active++;
        maxActive = Math.max(maxActive, active);
        await tick();
        active--;
        return n;
      },
    );

    expect(maxActive).toBeLessThanOrEqual(3);
  });

  it("catches one task's error and lets the rest finish (partial success)", async () => {
    const results = await mapSettled([1, 2, 3], 2, async (n) => {
      if (n === 2) throw new Error("boom");
      return n;
    });

    expect(results[0]).toEqual({ status: "fulfilled", value: 1 });
    expect(results[1].status).toBe("rejected");
    expect(results[2]).toEqual({ status: "fulfilled", value: 3 });
  });

  it("returns an empty array and runs no task for empty input", async () => {
    let calls = 0;
    const results = await mapSettled([], 5, async (n) => {
      calls++;
      return n;
    });

    expect(results).toEqual([]);
    expect(calls).toBe(0);
  });
});
