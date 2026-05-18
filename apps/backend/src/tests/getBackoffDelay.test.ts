import { getBackoffDelay } from "../algorithms/retryWithBackoff";

describe("getBackoffDelay", () => {
  it("returns 1s, 2s, 4s for attempts 1-3 with baseDelay 1000", () => {
    expect(getBackoffDelay(1, 1000)).toBe(1000);
    expect(getBackoffDelay(2, 1000)).toBe(2000);
    expect(getBackoffDelay(3, 1000)).toBe(4000);
  });
});
