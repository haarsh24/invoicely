import { describe, it, expect } from "vitest";
import { validateVpa, buildUpiPayUrl, generateUpiQrDataUrl } from "../../src/lib/upi";

describe("UPI Payment & QR Utilities", () => {
  it("validates standard Indian VPA / UPI IDs accurately", () => {
    // Valid VPAs
    expect(validateVpa("harsh@okaxis")).toBe(true);
    expect(validateVpa("store.sales@okhdfcbank")).toBe(true);
    expect(validateVpa("9876543210@paytm")).toBe(true);
    expect(validateVpa("user_123@icici")).toBe(true);

    // Invalid VPAs
    expect(validateVpa("")).toBe(false);
    expect(validateVpa("plainstring")).toBe(false);
    expect(validateVpa("missingbank@")).toBe(false);
    expect(validateVpa("@nohandle")).toBe(false);
  });

  it("builds canonical NPCI-compliant upi://pay deep link URLs", () => {
    const res = buildUpiPayUrl({
      vpa: "harsh@okaxis",
      payeeName: "Sharma Electronics",
      balanceDuePaise: 472000, // ₹4,720.00
      invoiceNumber: "INV/26-27/0001",
    });

    expect(res.isValid).toBe(true);
    expect(res.upiUrl).toBeDefined();
    expect(res.upiUrl).toContain("upi://pay?");
    expect(res.upiUrl).toContain("pa=harsh%40okaxis");
    expect(res.upiUrl).toContain("pn=Sharma+Electronics");
    expect(res.upiUrl).toContain("am=4720.00");
    expect(res.upiUrl).toContain("cu=INR");
    expect(res.upiUrl).toContain("tn=Invoice+INV%2F26-27%2F0001");
  });

  it("safely rejects zero or negative amounts with helpful messages", () => {
    const zeroRes = buildUpiPayUrl({
      vpa: "harsh@okaxis",
      payeeName: "Sharma Electronics",
      balanceDuePaise: 0,
    });
    expect(zeroRes.isValid).toBe(false);
    expect(zeroRes.error).toContain("zero or negative");

    const negRes = buildUpiPayUrl({
      vpa: "harsh@okaxis",
      payeeName: "Sharma Electronics",
      balanceDuePaise: -500,
    });
    expect(negRes.isValid).toBe(false);
  });

  it("provides soft advisory warning for amounts exceeding typical UPI threshold (₹1 Lakh)", () => {
    const highValRes = buildUpiPayUrl({
      vpa: "harsh@okaxis",
      payeeName: "Wholesale Corp",
      balanceDuePaise: 15000000, // ₹1,50,000
    });
    expect(highValRes.isValid).toBe(true);
    expect(highValRes.warning).toBeDefined();
    expect(highValRes.warning).toContain("UPI limits");
  });

  it("generates a valid QR code data URL asynchronously", async () => {
    const qrDataUrl = await generateUpiQrDataUrl("upi://pay?pa=harsh@okaxis&am=100.00&cu=INR", 120);
    expect(qrDataUrl).toBeDefined();
    expect(qrDataUrl.startsWith("data:image/png;base64,")).toBe(true);
  });
});
