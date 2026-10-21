import React, { useState, useEffect } from "react";
import {
  QrCode,
  ShieldCheck,
  Zap,
  Download,
  ArrowRight,
  CheckCircle2,
  FileCheck,
  ChevronDown,
  ChevronUp,
  Sparkles,
  ExternalLink,
  Smartphone,
  Calculator,
  Languages,
} from "lucide-react";
import { APP_NAME } from "../../config/app";
import { calculateInvoice } from "../../lib/gst/tax";
import { generateUpiQrDataUrl, buildUpiPayUrl } from "../../lib/upi";
import { InvoiceA4Preview } from "../invoice/InvoiceA4Preview";
import type { InvoiceRecord } from "../../db/database";
import { Footer } from "../common/Footer";
import { type Language, translations } from "../../lib/i18n";

interface Props {
  onStartInvoice: () => void;
  onOpenSeoTopic: (slug: string) => void;
  lang: Language;
  onToggleLang?: () => void;
  onSetLang?: (lang: Language) => void;
}

export const LandingView: React.FC<Props> = ({
  onStartInvoice,
  onOpenSeoTopic,
  lang,
  onToggleLang,
  onSetLang,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [sampleQrUrl, setSampleQrUrl] = useState<string>("");

  const t = translations[lang];

  // Sample invoice for live interactive preview
  const sampleInvoice: Partial<InvoiceRecord> = {
    status: "issued",
    number: "INV/26-27/0001",
    issueDate: "2026-10-09",
    paymentTerms: "Due on receipt",
    placeOfSupplyStateCode: "29",
    sellerSnapshot: {
      name: "Sharma Digital Studio",
      supplierMode: "regular",
      gstin: "29ABCDE1234F1Z5",
      addressLine1: "12th Main Road, Indiranagar",
      city: "Bengaluru",
      stateCode: "29",
      pincode: "560038",
      upiId: "harsh@okaxis",
      accentColor: "#2E6B57",
      defaultGstRate: 18,
      defaultTerms: "Please scan UPI QR to pay directly.",
      defaultNotes: "Thank you for partnering with us!",
      invoicePrefix: "INV",
      numberingStartAt: 1,
      roundOffEnabled: true,
      showHsnColumn: true,
      updatedAt: new Date().toISOString(),
    },
    customerSnapshot: {
      id: "cust-1",
      name: "Innovate Digital Labs Pvt Ltd",
      isBusiness: true,
      gstin: "29XYZAB5678C1Z2",
      addressLine1: "Tech Park, Outer Ring Road",
      city: "Bengaluru",
      stateCode: "29",
      pincode: "560103",
      createdAt: new Date().toISOString(),
    },
    lines: [
      {
        id: "line-1",
        description: "Full-Stack Web Development & UI/UX Design",
        hsnSac: "998314",
        unit: "PROJECT",
        quantity: 1,
        ratePaise: 4000000, // ₹40,000
        gstRate: 18,
        taxTreatment: "taxable",
        grossPaise: 4000000,
        lineDiscountPaise: 0,
        allocatedInvoiceDiscountPaise: 0,
        taxablePaise: 4000000,
        cgstPaise: 360000,
        sgstPaise: 360000,
        utgstPaise: 0,
        igstPaise: 0,
        taxTotalPaise: 720000,
        lineTotalPaise: 4720000,
      },
    ],
    advanceReceivedPaise: 0,
  };

  const sampleComputed = calculateInvoice({
    supplierMode: "regular",
    sellerStateCode: "29",
    placeOfSupplyStateCode: "29",
    roundOffEnabled: true,
    lines: [
      {
        id: "line-1",
        description: "Full-Stack Web Development & UI/UX Design",
        hsnSac: "998314",
        unit: "PROJECT",
        quantity: 1,
        ratePaise: 4000000,
        gstRate: 18,
        taxTreatment: "taxable",
      },
    ],
  });

  useEffect(() => {
    async function loadQr() {
      const upi = buildUpiPayUrl({
        vpa: "harsh@okaxis",
        payeeName: "Sharma Digital Studio",
        balanceDuePaise: sampleComputed.totals.balanceDuePaise,
        invoiceNumber: "INV/26-27/0001",
      });
      if (upi.isValid && upi.upiUrl) {
        const url = await generateUpiQrDataUrl(upi.upiUrl, 180);
        setSampleQrUrl(url);
      }
    }
    loadQr();
  }, [sampleComputed.totals.balanceDuePaise]);

  const faqs = lang === "hi" ? [
    {
      q: "UPI QR कोड के साथ जीएसटी बिल कैसे बनाएं?",
      a: "'नया बिल बनाएं' पर क्लिक करें, अपनी दुकान या फर्म का नाम और UPI ID लिखें, ग्राहक का नाम और सामान का रेट डालें। Invoicely अपने आप CGST/SGST या IGST कैलकुलेट करेगा, ठीक बाकी रकम का NPCI मानक QR कोड बनाएगा और तुरंत डाउनलोड के लिए साफ A4 PDF तैयार कर देगा।",
    },
    {
      q: "अगर मेरे पास जीएसटी नंबर नहीं है, तो क्या मैं बिल बना सकता हूँ?",
      a: "हाँ, बिल्कुल! यदि आपकी सालाना कमाई जीएसटी सीमा (अधिकांश राज्यों में सेवाओं के लिए 20 लाख / सामान के लिए 40 लाख) से कम है, तो 'बिना जीएसटी / छोटा व्यवसाय' चुनें। ऐप बिना किसी टैक्स कॉलम के सुंदर बिल और आपका UPI QR कोड बना देगा।",
    },
    {
      q: "डायनामिक UPI QR कोड पेमेंट के लिए कैसे काम करता है?",
      a: "QR कोड में आपकी UPI ID, आपका नाम, बिल नंबर और ठीक कुल रुपये एम्बेड होते हैं। ग्राहक Google Pay, PhonePe, Paytm या BHIM से स्कैन करके बिना कोई बैंक खाता टाइप किए एक क्लिक में सही पैसे भेज सकते हैं।",
    },
    {
      q: "क्या मेरा डेटा किसी सर्वर पर सुरक्षित रहता है या लीक हो सकता है?",
      a: "Invoicely 100% आपके अपने ब्राउज़र में सुरक्षित IndexedDB में चलता है। आपकी कोई भी जानकारी, ग्राहक का नाम या पेमेंट डेटा किसी भी क्लाउड सर्वर पर नहीं भेजा जाता।",
    },
    {
      q: "अगर मैं कंपोजीशन स्कीम (Composition Scheme) में हूँ तो?",
      a: "कंपोजीशन व्यापारी ग्राहकों से टैक्स नहीं वसूल सकते। Invoicely अपने आप कानूनी बिल ऑफ सप्लाई (Bill of Supply) बनाता है जिस पर अनिवार्य घोषणा 'Composition taxable person, not eligible to collect tax on supplies' लिखी होती है।",
    },
  ] : [
    {
      q: "How to generate a GST invoice with a UPI QR code?",
      a: "Click 'Create an invoice', type your business name and UPI ID, enter customer details and line items. Invoicely automatically calculates the CGST/SGST or IGST tax amounts, generates an NPCI-compliant UPI QR code for the exact balance payable, and renders a clean A4 PDF you can download or share instantly.",
    },
    {
      q: "Do I need a GST registration number to use Invoicely?",
      a: "No. If you are an unregistered freelancer or small business below the GST threshold, choose 'No GST / Small Business'. The app will generate a clean invoice without GST tax columns, complete with your payment UPI QR code.",
    },
    {
      q: "How does the dynamic UPI QR code work for payments?",
      a: "The QR code embeds your Virtual Payment Address (VPA), business name, exact invoice balance due, and the invoice number. Clients scan it using Google Pay, PhonePe, Paytm, or BHIM to pay the exact amount without typing bank details manually.",
    },
    {
      q: "Is my invoice and financial data stored on any server?",
      a: "Never. Invoicely runs 100% locally inside your browser's IndexedDB database. No names, GST numbers, client lists, or payment details are sent to any cloud server or third party. You can export a full JSON backup anytime from Settings.",
    },
    {
      q: "What if I am under the GST Composition Scheme?",
      a: "Composition scheme taxpayers cannot collect tax from customers. Invoicely automatically issues a statutory 'BILL OF SUPPLY' with the legally mandated declaration: 'Composition taxable person, not eligible to collect tax on supplies', and hides tax columns.",
    },
  ];

  const seoTopics = [
    { slug: "gst-invoice-generator", title: "Free GST Invoice Generator India" },
    { slug: "invoice-with-upi-qr-code", title: "Invoice with UPI QR Code Guide" },
    { slug: "freelancer-invoice-india", title: "Freelancer Invoicing Rules India" },
    { slug: "bill-of-supply-generator", title: "Bill of Supply Generator Guide" },
    { slug: "gst-invoice-format", title: "Indian GST Invoice Format (Rule 46)" },
    { slug: "cgst-sgst-igst-rules", title: "CGST vs SGST vs IGST Explained" },
  ];

  return (
    <div className="space-y-12 sm:space-y-16 py-4 sm:py-8">
      {/* Hero Section */}
      <section className="text-center space-y-5 max-w-3xl mx-auto px-4 sm:px-6 pt-3">
        {/* Pill badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#EAF3EF] dark:bg-[#1B2E24] text-[#2E6B57] dark:text-[#52B788] text-xs sm:text-sm font-semibold tracking-normal border border-[#2E6B57]/15 dark:border-[#52B788]/20 shadow-2xs">
          <Sparkles className="w-4 h-4 text-[#2E6B57] dark:text-[#52B788]" />
          <span>{t.heroPill}</span>
        </div>

        {/* Standard legible headline */}
        <h1 className="font-serif text-3xl sm:text-4xl md:text-[44px] font-medium tracking-tight text-[#18181B] dark:text-[#F4F4F5] leading-[1.25]">
          {t.heroTitle}
        </h1>

        {/* Prominent Hindi Subtitle (Visible in both English and Hindi modes for clarity) */}
        <div className="pt-1">
          <div className="inline-flex items-center gap-2 text-sm sm:text-base font-medium text-[#2E6B57] dark:text-[#52B788] bg-[#EAF3EF]/90 dark:bg-[#1B2E24]/90 py-1.5 px-4 rounded-full border border-[#2E6B57]/20 shadow-2xs">
            <span>✨</span>
            <span>{t.heroHindiSubtitle}</span>
          </div>
        </div>

        {/* Language selector toggle on Landing page */}
        <div className="flex items-center justify-center gap-2.5 pt-0.5">
          <span className="text-xs sm:text-sm text-[#71717A] dark:text-[#A1A1AA] font-medium">
            {lang === "hi" ? "भाषा चुनें:" : "Language:"}
          </span>
          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] p-0.5 text-xs font-semibold shadow-2xs"
          >
            <button
              type="button"
              onClick={() => (onSetLang ? onSetLang("en") : onToggleLang?.())}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                lang === "en"
                  ? "bg-[#2E6B57] text-white dark:bg-[#52B788] dark:text-[#0F1011] shadow-2xs font-bold"
                  : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]"
              }`}
              aria-pressed={lang === "en"}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => (onSetLang ? onSetLang("hi") : onToggleLang?.())}
              className={`px-3 py-1 rounded-full transition-all cursor-pointer ${
                lang === "hi"
                  ? "bg-[#2E6B57] text-white dark:bg-[#52B788] dark:text-[#0F1011] shadow-2xs font-bold"
                  : "text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5]"
              }`}
              aria-pressed={lang === "hi"}
            >
              हिन्दी
            </button>
          </div>
        </div>

        {/* Standard body text */}
        <p className="text-sm sm:text-base text-[#71717A] dark:text-[#A1A1AA] leading-relaxed max-w-xl mx-auto font-normal">
          {t.heroDescription}
        </p>

        {/* Standard CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3">
          <button
            onClick={onStartInvoice}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#2E6B57] hover:bg-[#245746] dark:bg-[#52B788] dark:hover:bg-[#409c73] text-white dark:text-[#0F1011] font-semibold text-sm sm:text-base shadow-xs hover:shadow transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t.createInvoiceBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="#live-preview-demo"
            className="w-full sm:w-auto px-5 py-3 rounded-full bg-white dark:bg-[#18191B] hover:bg-[#FAF8F5] dark:hover:bg-[#27272A] border border-[#E4E4E7] dark:border-[#27272A] text-[#18181B] dark:text-[#F4F4F5] font-medium text-sm sm:text-base transition-all text-center"
          >
            {t.seeSampleBtn}
          </a>
        </div>

        {/* 3 Simple Value Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 text-left">
          <div className="p-5 rounded-2xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] space-y-2 shadow-2xs">
            <div className="w-9 h-9 rounded-lg bg-[#EAF3EF] dark:bg-[#1B2E24] flex items-center justify-center text-[#2E6B57] dark:text-[#52B788]">
              <QrCode className="w-5 h-5" />
            </div>
            <h2 className="font-semibold text-base text-[#18181B] dark:text-[#F4F4F5]">
              {t.valueCard1Title}
            </h2>
            <p className="text-sm text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
              {t.valueCard1Desc}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] space-y-2 shadow-2xs">
            <div className="w-9 h-9 rounded-lg bg-[#EAF3EF] dark:bg-[#1B2E24] flex items-center justify-center text-[#2E6B57] dark:text-[#52B788]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="font-semibold text-base text-[#18181B] dark:text-[#F4F4F5]">
              {t.valueCard2Title}
            </h2>
            <p className="text-sm text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
              {t.valueCard2Desc}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] space-y-2 shadow-2xs">
            <div className="w-9 h-9 rounded-lg bg-[#EAF3EF] dark:bg-[#1B2E24] flex items-center justify-center text-[#2E6B57] dark:text-[#52B788]">
              <FileCheck className="w-5 h-5" />
            </div>
            <h2 className="font-semibold text-base text-[#18181B] dark:text-[#F4F4F5]">
              {t.valueCard3Title}
            </h2>
            <p className="text-sm text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
              {t.valueCard3Desc}
            </p>
          </div>
        </div>
      </section>

      {/* 3 Easy Steps Guide for Non-Tech Users */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6">
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] space-y-6 shadow-2xs">
          <div className="text-center space-y-1">
            <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#18181B] dark:text-[#F4F4F5]">
              {t.stepGuideTitle}
            </h2>
            <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">
              {t.stepGuideSubtitle}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#1F2023] border border-[#E4E4E7]/70 dark:border-[#27272A]/70 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EAF3EF] dark:bg-[#1B2E24] text-[#2E6B57] dark:text-[#52B788] text-xs font-bold">
                Step 1
              </span>
              <h3 className="font-semibold text-sm sm:text-base text-[#18181B] dark:text-[#F4F4F5]">
                {t.step1Title}
              </h3>
              <p className="text-xs sm:text-sm text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
                {t.step1Desc}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#1F2023] border border-[#E4E4E7]/70 dark:border-[#27272A]/70 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EAF3EF] dark:bg-[#1B2E24] text-[#2E6B57] dark:text-[#52B788] text-xs font-bold">
                Step 2
              </span>
              <h3 className="font-semibold text-sm sm:text-base text-[#18181B] dark:text-[#F4F4F5]">
                {t.step2Title}
              </h3>
              <p className="text-xs sm:text-sm text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
                {t.step2Desc}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FAF8F5] dark:bg-[#1F2023] border border-[#E4E4E7]/70 dark:border-[#27272A]/70 space-y-2">
              <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EAF3EF] dark:bg-[#1B2E24] text-[#2E6B57] dark:text-[#52B788] text-xs font-bold">
                Step 3
              </span>
              <h3 className="font-semibold text-sm sm:text-base text-[#18181B] dark:text-[#F4F4F5]">
                {t.step3Title}
              </h3>
              <p className="text-xs sm:text-sm text-[#71717A] dark:text-[#A1A1AA] leading-relaxed">
                {t.step3Desc}
              </p>
            </div>
          </div>

          <div className="text-center pt-1">
            <button
              onClick={onStartInvoice}
              className="px-6 py-2.5 rounded-full bg-[#2E6B57] hover:bg-[#245746] dark:bg-[#52B788] text-white dark:text-[#0F1011] font-semibold text-sm shadow-2xs cursor-pointer inline-flex items-center gap-2"
            >
              <span>{t.createInvoiceBtn}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Live Sample Preview Section */}
      <section id="live-preview-demo" className="space-y-4 max-w-4xl mx-auto px-4 sm:px-6">
        <div className="text-center space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2E6B57] dark:text-[#52B788]">
            {t.livePreviewTitle}
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#18181B] dark:text-[#F4F4F5]">
            {lang === "hi" ? "साफ, सुंदर A4 बिल डायनामिक UPI QR कोड के साथ" : "Clean, professional A4 bill with dynamic QR code"}
          </h2>
          <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">
            {t.livePreviewDesc}
          </p>
        </div>

        <div className="p-3 sm:p-6 bg-[#F4EFE6]/50 dark:bg-[#18191B]/50 border border-[#E4E4E7] dark:border-[#27272A] rounded-2xl overflow-hidden flex justify-center">
          <div className="w-full max-w-[720px] transform scale-[0.85] sm:scale-100 origin-top">
            <InvoiceA4Preview
              invoice={sampleInvoice}
              computed={sampleComputed}
              qrDataUrl={sampleQrUrl}
            />
          </div>
        </div>

        <div className="text-center pt-2">
          <button
            onClick={onStartInvoice}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#2E6B57] hover:bg-[#245746] dark:bg-[#52B788] text-white dark:text-[#0F1011] font-semibold text-sm sm:text-base shadow-2xs cursor-pointer"
          >
            <span>{t.createInvoiceBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Frequently Asked Questions (FAQ) Accordion */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 space-y-4 pt-2">
        <div className="text-center space-y-1.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#2E6B57] dark:text-[#52B788]">
            {t.faqSubtitle}
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-medium text-[#18181B] dark:text-[#F4F4F5]">
            {t.faqTitle}
          </h2>
          <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">
            {lang === "hi"
              ? "जीएसटी इनवॉइसिंग, UPI QR पेमेंट और डेटा प्राइवेसी से जुड़े आसान उत्तर।"
              : "Common questions about Indian GST invoicing, UPI QR codes, and privacy."}
          </p>
        </div>

        <div className="space-y-2.5">
          {faqs.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div
                key={faq.q}
                className="rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] overflow-hidden transition-all shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full px-5 py-3.5 text-left flex justify-between items-center gap-3 text-sm sm:text-base font-medium text-[#18181B] dark:text-[#F4F4F5] cursor-pointer"
                >
                  <span>{faq.q}</span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#71717A] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#71717A] shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-[#71717A] dark:text-[#A1A1AA] leading-relaxed border-t border-[#E4E4E7]/60 dark:border-[#27272A]/60 pt-3">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Guides & SEO Topics */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 pt-3 space-y-3">
        <div className="text-center sm:text-left space-y-1">
          <h3 className="font-serif text-lg sm:text-xl font-medium text-[#18181B] dark:text-[#F4F4F5]">
            GST & Invoicing Knowledge Base
          </h3>
          <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">
            Statutory checklists and guides for Indian freelancers and businesses.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {seoTopics.map((topic) => (
            <button
              key={topic.slug}
              onClick={() => onOpenSeoTopic(topic.slug)}
              className="p-3.5 rounded-xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] text-left hover:border-[#2E6B57]/50 dark:hover:border-[#52B788]/50 transition-colors group flex items-center justify-between cursor-pointer shadow-2xs"
            >
              <span className="text-sm font-medium text-[#18181B] dark:text-[#F4F4F5] group-hover:text-[#2E6B57] dark:group-hover:text-[#52B788]">
                {topic.title}
              </span>
              <ExternalLink className="w-3.5 h-3.5 text-[#71717A] dark:text-[#A1A1AA] group-hover:translate-x-0.5 transition-transform shrink-0" />
            </button>
          ))}
        </div>
      </section>

      {/* Footer is rendered here for Landing view */}
      <Footer onOpenSeoTopic={onOpenSeoTopic} />
    </div>
  );
};
