import { describe, it, expect } from "vitest";
import { getFinancialYear, formatInvoiceNumber, validateInvoiceNumber } from "../../src/lib/gst/numbering";

describe("Invoice Numbering & Indian Financial Year", () => {
  it("determines correct Indian FY across April-March boundaries", () => {
    // April 2026 -> FY 26-27
    expect(getFinancialYear(new Date("2026-04-01"))).toBe("26-27");
    // December 2026 -> FY 26-27
    expect(getFinancialYear(new Date("2026-12-31"))).toBe("26-27");
    // January 2027 -> FY 26-27
    expect(getFinancialYear(new Date("2027-01-15"))).toBe("26-27");
    // March 2027 -> FY 26-27
    expect(getFinancialYear(new Date("2027-03-31"))).toBe("26-27");
    // April 2027 -> FY 27-28
    expect(getFinancialYear(new Date("2027-04-01"))).toBe("27-28");
  });

  it("formats standard sequential invoice numbers", () => {
    expect(formatInvoiceNumber("INV", "26-27", 1)).toBe("INV/26-27/0001");
    expect(formatInvoiceNumber("TAX", "26-27", 42)).toBe("TAX/26-27/0042");
    expect(formatInvoiceNumber("BILL", "26-27", 9999)).toBe("BILL/26-27/9999");
  });

  it("enforces strict statutory GST 16-character limit and character constraints", () => {
    // Valid numbers
    expect(validateInvoiceNumber("INV/26-27/0001").isValid).toBe(true);
    expect(validateInvoiceNumber("A-12345678901234").isValid).toBe(true);

    // Too long (>16 chars)
    const longNum = "INV/2026-2027/000001";
    const longRes = validateInvoiceNumber(longNum);
    expect(longRes.isValid).toBe(false);
    expect(longRes.error).toContain("maximum allowed is 16");

    // Invalid characters
    const invalidCharRes = validateInvoiceNumber("INV 26-27 #1");
    expect(invalidCharRes.isValid).toBe(false);
    expect(invalidCharRes.error).toContain("can only use letters, numbers, hyphen");

    // Empty
    expect(validateInvoiceNumber("").isValid).toBe(false);
  });
});
