import { describe, expect, it } from "vitest";
import { convert, formatMoney, parseAmount, toDecimalString } from "./money";

describe("parseAmount", () => {
  it("parses into integer minor units without float error", () => {
    expect(parseAmount("0.1", "USD")).toBe(10);
    expect(parseAmount("19.99", "USD")).toBe(1999);
    expect(parseAmount("1,42,500", "INR")).toBe(14_250_000);
    expect(parseAmount("₹ 1,234.5", "INR")).toBe(123_450);
    expect(parseAmount(".75", "EUR")).toBe(75);
  });

  it("rejects ambiguous or invalid input", () => {
    for (const bad of ["", ".", "0", "0.00", "-5", "1.234", "12a", "1e3", "abc"]) {
      expect(parseAmount(bad, "INR"), bad).toBeNull();
    }
  });
});

describe("toDecimalString", () => {
  it("renders minor units exactly", () => {
    expect(toDecimalString(5, "INR")).toBe("0.05");
    expect(toDecimalString(123_456, "INR")).toBe("1234.56");
    expect(toDecimalString(-1999, "USD")).toBe("-19.99");
  });
});

describe("formatMoney", () => {
  it("uses Indian grouping for INR and the locale symbol", () => {
    expect(formatMoney(14_250_000, "INR")).toBe("₹1,42,500.00");
    expect(formatMoney(123_456, "USD")).toBe("$1,234.56");
    expect(formatMoney(123_456, "EUR")).toBe("€1,234.56");
  });

  it("supports explicit signs and trimming whole amounts", () => {
    expect(formatMoney(50_000, "INR", { signDisplay: "exceptZero" })).toBe("+₹500.00");
    expect(formatMoney(50_000, "INR", { trimZeroFraction: true })).toBe("₹500");
    expect(formatMoney(50_050, "INR", { trimZeroFraction: true })).toBe("₹500.50");
  });
});

describe("convert", () => {
  it("is the identity for the same currency", () => {
    expect(convert(12_345, "INR", "INR")).toBe(12_345);
  });

  it("converts at the demo rates and rounds half away from zero", () => {
    expect(convert(8_450, "INR", "USD")).toBe(100); // ₹84.50 -> $1.00
    expect(convert(100, "USD", "INR")).toBe(8_450);
    expect(convert(4_225, "INR", "USD")).toBe(50); // exactly half a cent boundary is safe
    expect(convert(1, "INR", "USD")).toBe(0);
    expect(convert(1_000_000_000_00, "EUR", "INR")).toBe(9_120_000_000_000);
    expect(Number.isInteger(convert(99_999, "EUR", "USD"))).toBe(true);
  });
});
