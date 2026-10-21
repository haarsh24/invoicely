import { describe, it, expect } from "vitest";
import { translations, getSavedLanguage, saveLanguage } from "../../src/lib/i18n";

describe("i18n Engine", () => {
  it("provides comprehensive translations for both English and Hindi", () => {
    expect(translations.en).toBeDefined();
    expect(translations.hi).toBeDefined();

    // Key English and Hindi terms
    expect(translations.en.navInvoices).toBe("Invoices");
    expect(translations.hi.navInvoices).toBe("बिल सूची");

    expect(translations.en.newInvoice).toBe("New Invoice");
    expect(translations.hi.newInvoice).toBe("नया बिल बनाएं");

    expect(translations.en.heroHindiSubtitle).toContain("जीएसटी बिल बनाएं");
    expect(translations.hi.heroHindiSubtitle).toContain("दुकानदारों");

    expect(translations.en.downloadPdf).toBe("Download PDF");
    expect(translations.hi.downloadPdf).toBe("PDF डाउनलोड करें");
  });

  it("guarantees 100% key parity between English and Hindi translations", () => {
    const enKeys = Object.keys(translations.en).sort();
    const hiKeys = Object.keys(translations.hi).sort();

    expect(enKeys).toEqual(hiKeys);

    const enObj = translations.en as unknown as Record<string, string>;
    const hiObj = translations.hi as unknown as Record<string, string>;

    for (const key of enKeys) {
      const enVal = enObj[key];
      const hiVal = hiObj[key];
      expect(enVal).toBeTruthy();
      expect(hiVal).toBeTruthy();
      // Ensure Hindi values contain valid strings and no undefined
      expect(typeof hiVal).toBe("string");
    }
  });

  it("handles language saving and loading fallback safely", () => {
    saveLanguage("hi");
    expect(getSavedLanguage()).toBe("hi");

    saveLanguage("en");
    expect(getSavedLanguage()).toBe("en");
  });
});
