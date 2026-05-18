function generate12DigitId(): string {
  let id = "";
  for (let i = 0; i < 12; i++) {
    id += Math.floor(Math.random() * 10);
  }
  return id;
}

describe("upiTransactionId format", () => {
  it("generates exactly 12 numeric digits", () => {
    const id = generate12DigitId();
    expect(id).toHaveLength(12);
    expect(/^\d{12}$/.test(id)).toBe(true);
  });
});
