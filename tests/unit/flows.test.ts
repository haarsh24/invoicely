import { describe, it, expect } from "vitest";
import { calculateInvoice } from "../../src/lib/gst/tax";
import { buildUpiPayUrl } from "../../src/lib/upi";
import { paiseToWords } from "../../src/lib/gst/words";
import { validateGstin } from "../../src/lib/gst/gstin";

describe("End-to-End Invoice Creation & Calculation Flows", () => {
  it("Flow 1: Regular Intra-State GST invoice with multiple items, discount and UPI QR", () => {
    const calc = calculateInvoice({
      supplierMode: "regular",
      sellerStateCode: "27", // Maharashtra
      placeOfSupplyStateCode: "27", // Intra-state -> CGST + SGST
      roundOffEnabled: true,
      lines: [
        {
          id: "item-1",
          description: "Dell 27-inch Monitor",
          quantity: 2,
          ratePaise: 1500000, // ₹15,000 each = ₹30,000
          gstRate: 18,
          taxTreatment: "taxable",
          discount: { mode: "amount", value: 1000 }, // ₹1,000 off = ₹29,000 taxable
        },
        {
          id: "item-2",
          description: "Wireless Keyboard",
          quantity: 1,
          ratePaise: 250000, // ₹2,500
          gstRate: 18,
          taxTreatment: "taxable",
        },
      ],
      advanceReceivedPaise: 500000, // ₹5,000 advance
    });

    expect(calc.documentType).toBe("TAX INVOICE");
    expect(calc.taxType).toBe("intra");

    // Subtotal: 30,000 + 2,500 = 32,500
    expect(calc.totals.subtotalGrossPaise).toBe(3250000);
    // Discount: 1,000
    expect(calc.totals.totalDiscountPaise).toBe(100000);
    // Taxable: 31,500 (₹31,500.00)
    expect(calc.totals.taxablePaise).toBe(3150000);

    // 18% GST split: 9% CGST (2,835) + 9% SGST (2,835) = ₹5,670
    expect(calc.totals.cgstPaise).toBe(283500);
    expect(calc.totals.sgstPaise).toBe(283500);
    expect(calc.totals.igstPaise).toBe(0);
    expect(calc.totals.totalTaxPaise).toBe(567000);

    // Total: 31,500 + 5,670 = 37,170
    expect(calc.totals.grandTotalPaise).toBe(3717000);

    // Balance Due after 5,000 advance = 32,170
    expect(calc.totals.balanceDuePaise).toBe(3217000);

    // UPI payment deep link creation from calculated result
    const upi = buildUpiPayUrl({
      vpa: "seller@okhdfcbank",
      payeeName: "Gadget Hub",
      balanceDuePaise: calc.totals.balanceDuePaise,
      invoiceNumber: "INV/26-27/0010",
    });
    expect(upi.isValid).toBe(true);
    expect(upi.upiUrl).toContain("am=32170.00");

    // Words conversion
    const words = paiseToWords(calc.totals.grandTotalPaise);
    expect(words).toContain("Rupees Thirty-Seven Thousand One Hundred Seventy Only");
  });

  it("Flow 2: Inter-State B2B supply applies 100% IGST", () => {
    const calc = calculateInvoice({
      supplierMode: "regular",
      sellerStateCode: "29", // Karnataka
      placeOfSupplyStateCode: "07", // Delhi (Inter-state)
      roundOffEnabled: true,
      lines: [
        {
          id: "svc-1",
          description: "Software Consulting",
          quantity: 1,
          ratePaise: 10000000, // ₹1,00,000
          gstRate: 18,
          taxTreatment: "taxable",
        },
      ],
      advanceReceivedPaise: 0,
    });

    expect(calc.documentType).toBe("TAX INVOICE");
    expect(calc.taxType).toBe("inter");
    expect(calc.totals.cgstPaise).toBe(0);
    expect(calc.totals.sgstPaise).toBe(0);
    expect(calc.totals.igstPaise).toBe(1800000); // ₹18,000 IGST
    expect(calc.totals.grandTotalPaise).toBe(11800000); // ₹1,18,000
  });

  it("Flow 3: Composition Scheme supplier generates zero-tax Bill of Supply", () => {
    const calc = calculateInvoice({
      supplierMode: "composition",
      sellerStateCode: "20", // Jharkhand
      placeOfSupplyStateCode: "20",
      roundOffEnabled: true,
      lines: [
        {
          id: "item-1",
          description: "Organic Groceries",
          quantity: 10,
          ratePaise: 50000, // ₹500
          gstRate: 5,
          taxTreatment: "taxable",
        },
      ],
      advanceReceivedPaise: 0,
    });

    // Composition taxpayers must issue Bill of Supply and cannot collect GST from buyers
    expect(calc.documentType).toBe("BILL OF SUPPLY");
    expect(calc.taxType).toBe("none");
    expect(calc.totals.cgstPaise).toBe(0);
    expect(calc.totals.sgstPaise).toBe(0);
    expect(calc.totals.igstPaise).toBe(0);
    expect(calc.totals.totalTaxPaise).toBe(0);
    expect(calc.totals.grandTotalPaise).toBe(500000); // ₹5,000
  });

  it("Flow 4: Small Business / Unregistered supplier charges zero GST", () => {
    const calc = calculateInvoice({
      supplierMode: "unregistered",
      sellerStateCode: "20",
      placeOfSupplyStateCode: "20",
      roundOffEnabled: true,
      lines: [
        {
          id: "item-1",
          description: "Freelance Writing",
          quantity: 1,
          ratePaise: 1500000, // ₹15,000
          gstRate: 18,
          taxTreatment: "taxable",
        },
      ],
      advanceReceivedPaise: 0,
    });

    expect(calc.documentType).toBe("INVOICE");
    expect(calc.taxType).toBe("none");
    expect(calc.totals.totalTaxPaise).toBe(0);
    expect(calc.totals.grandTotalPaise).toBe(1500000);
  });

  it("Flow 5: GSTIN validation for valid and invalid inputs", () => {
    // Valid GSTIN format (Karnataka)
    const valid = validateGstin("29ABCDE1234F1Z5");
    expect(valid.isValidFormat).toBe(true);
    expect(valid.stateCode).toBe("29");
    expect(valid.stateName).toContain("Karnataka");

    // Invalid GSTIN length
    const invalidLen = validateGstin("29ABCDE1234");
    expect(invalidLen.isValidFormat).toBe(false);
    expect(invalidLen.errorMessage).toContain("15 characters");

    // Invalid state code
    const invalidState = validateGstin("99ABCDE1234F1Z5");
    expect(invalidState.isValidFormat).toBe(false);
    expect(invalidState.errorMessage).toContain("state code");
  });
});
