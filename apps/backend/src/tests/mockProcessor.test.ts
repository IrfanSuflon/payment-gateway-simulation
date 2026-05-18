import {
  shouldForceMockFailure,
} from "../utils/mockProcessor";

describe("mockProcessor", () => {
  it("forces failure for demo card last4 0000", () => {
    expect(
      shouldForceMockFailure({ cardNumberLast4: "0000" }),
    ).toBe(true);
  });

  it("forces failure for demo UPI fail@", () => {
    expect(shouldForceMockFailure({ upiId: "fail@paytm" })).toBe(true);
  });

  it("does not force failure for normal payments", () => {
    expect(
      shouldForceMockFailure({ upiId: "merchant@upi", cardNumberLast4: "4242" }),
    ).toBe(false);
  });
});
