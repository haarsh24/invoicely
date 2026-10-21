import { describe, it, expect } from "vitest";
import { paiseToWords } from "../../src/lib/gst/words";

describe("Indian Numbering System Amount In Words", () => {
  it("converts zero correctly", () => {
    expect(paiseToWords(0)).toBe("Rupees Zero Only");
  });

  it("converts single and double digit rupees", () => {
    expect(paiseToWords(100)).toBe("Rupees One Only");
    expect(paiseToWords(2500)).toBe("Rupees Twenty-Five Only");
    expect(paiseToWords(9900)).toBe("Rupees Ninety-Nine Only");
  });

  it("converts thousands, lakhs, and crores accurately", () => {
    expect(paiseToWords(100000)).toBe("Rupees One Thousand Only");
    expect(paiseToWords(10000000)).toBe("Rupees One Lakh Only");
    expect(paiseToWords(1000000000)).toBe("Rupees One Crore Only");

    // Complex compound number: 1,23,456.50
    const compound = paiseToWords(12345650);
    expect(compound).toBe(
      "Rupees One Lakh Twenty-Three Thousand Four Hundred Fifty-Six and Fifty Paise Only"
    );
  });

  it("handles single paisa and paise correctly", () => {
    expect(paiseToWords(101)).toBe("Rupees One and One Paisa Only");
    expect(paiseToWords(50)).toBe("Fifty Paise Only");
    expect(paiseToWords(1)).toBe("One Paisa Only");
  });
});
