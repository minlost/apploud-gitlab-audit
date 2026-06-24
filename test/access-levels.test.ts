import { describe, expect, it } from "vitest";

import { accessLevelLabel } from "@/lib/access-levels";

describe("accessLevelLabel", () => {
  it("maps known GitLab access levels to readable names", () => {
    expect(accessLevelLabel(10)).toBe("Guest");
    expect(accessLevelLabel(20)).toBe("Reporter");
    expect(accessLevelLabel(30)).toBe("Developer");
    expect(accessLevelLabel(40)).toBe("Maintainer");
    expect(accessLevelLabel(50)).toBe("Owner");
  });

  it("returns a readable fallback with the number for an unknown level", () => {
    expect(accessLevelLabel(99)).toBe("Unknown (99)");
    expect(accessLevelLabel(0)).toBe("Unknown (0)");
  });
});
