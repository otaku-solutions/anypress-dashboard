import { describe, expect, it } from "vitest";
import { historyFits } from "./history";

describe("historyFits", () => {
  it("lets website and Headless stores have History", () => {
    expect(historyFits(["website"])).toBe(true);
    expect(historyFits(["headless"])).toBe(true);
    expect(historyFits(["website", "headless"])).toBe(true);
  });

  it("leaves out other site types and stores without one", () => {
    expect(historyFits(["online-store"])).toBe(false);
    expect(historyFits(["website", "community"])).toBe(false);
    expect(historyFits([])).toBe(false);
  });
});
