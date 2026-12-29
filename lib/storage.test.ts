import { describe, expect, it } from "vitest";

import { toStoreStorage } from "./api/wire";
import { storageLines } from "./storage";

const MB = 1024 * 1024;
const reading = {
  bytes: 372 * MB,
  doltBytes: 245 * MB,
  selfMeasuredAt: "2026-12-29T03:00:00.000Z",
  selfMeasureError: null,
  error: null,
  flags: [],
  checkedAt: "2026-12-29T12:30:00.000Z"
};

describe("toStoreStorage", () => {
  it("is null before the first check, and from an older API", () => {
    expect(toStoreStorage(null)).toBeNull();
    expect(toStoreStorage(undefined)).toBeNull();
    expect(toStoreStorage({ bytes: 1 })).toBeNull();
  });

  it("leaves out times the page could not show, so a bad answer can't break the store page", () => {
    expect(toStoreStorage({ ...reading, checkedAt: "not-a-date" })).toBeNull();
    const storage = toStoreStorage({ ...reading, selfMeasuredAt: "2026-13-45T99:00:00Z" });
    expect(storage!.selfMeasuredAt).toBeNull();
    expect(() => storageLines(storage!)).not.toThrow();
  });

  it("keeps the reading and the flags it knows", () => {
    const storage = toStoreStorage({
      ...reading,
      selfMeasureError: "Packet buffer wasn't big enough",
      flags: [
        { flag: "self_check_failed", text: "its own daily storage check failed" },
        { flag: "something_new", text: "a flag from a newer API" }
      ]
    });
    expect(storage).toMatchObject({ bytes: 372 * MB, doltBytes: 245 * MB, selfMeasureError: "Packet buffer wasn't big enough" });
    expect(storage!.flags).toEqual([{ flag: "self_check_failed", text: "its own daily storage check failed" }]);
  });
});

describe("storageLines", () => {
  it("shows the size and History's disk use", () => {
    expect(storageLines(reading)).toMatchObject({ size: "372 MB · History 245 MB on disk", problems: [] });
    expect(storageLines({ ...reading, doltBytes: null }).size).toBe("372 MB");
  });

  it("lists what needs a look, with the reason a measurement failed", () => {
    const lines = storageLines({
      ...reading,
      selfMeasureError: "Packet buffer wasn't big enough",
      flags: [{ flag: "self_check_failed", text: "its own daily storage check failed" }]
    });
    expect(lines.problems).toEqual(["Its own daily storage check failed", "Packet buffer wasn't big enough"]);
  });

  it("says when a store was never measured", () => {
    expect(storageLines({ ...reading, bytes: null, doltBytes: null }).size).toBe("Not measured yet");
  });
});
