import React, { useEffect, useState } from "react";
import confetti from "canvas-confetti";
import {
  Download,
  Share2,
  CheckCircle2,
  Plus,
  ArrowLeft,
  Printer,
  Copy,
  ExternalLink,
} from "lucide-react";
import type { InvoiceRecord } from "../../db/database";
import { calculateInvoice } from "../../lib/gst/tax";
import { downloadInvoicePdf, shareInvoicePdf } from "../../lib/pdf/generatePdf";
import { buildUpiPayUrl, generateUpiQrDataUrl } from "../../lib/upi";
import { InvoiceA4Preview } from "../invoice/InvoiceA4Preview";
import { APP_NAME } from "../../config/app";
import { type Language, translations } from "../../lib/i18n";

interface Props {
  invoice: InvoiceRecord;
  onBackToInvoices: () => void;
  onCreateAnother: () => void;
  lang?: Language;
}

export const FinalizeModal: React.FC<Props> = ({
  invoice,
  onBackToInvoices,
  onCreateAnother,
  lang = "en",
}) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const t = translations[lang];

  const computed = calculateInvoice({
    supplierMode: invoice.sellerSnapshot.supplierMode,
    sellerStateCode: invoice.sellerSnapshot.stateCode,
    placeOfSupplyStateCode: invoice.placeOfSupplyStateCode,
    lines: invoice.lines,
    invoiceDiscount: invoice.invoiceDiscount,
    pricesIncludeTax: invoice.pricesIncludeTax,
    roundOffEnabled: invoice.roundOffEnabled,
    advanceReceivedPaise: invoice.advanceReceivedPaise,
  });

  useEffect(() => {
    // Fire celebratory confetti on finalize
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 },
      colors: ["#2E6B57", "#52B788", "#FAF8F5", "#FBBF24"],
    });

    // Generate QR
    async function loadQr() {
      if (!invoice.sellerSnapshot.upiId || computed.totals.balanceDuePaise <= 0) return;
      const upi = buildUpiPayUrl({
        vpa: invoice.sellerSnapshot.upiId,
        payeeName: invoice.sellerSnapshot.upiPayeeName || invoice.sellerSnapshot.name,
        balanceDuePaise: computed.totals.balanceDuePaise,
        invoiceNumber: invoice.number,
      });
      if (upi.isValid && upi.upiUrl) {
        try {
          const url = await generateUpiQrDataUrl(upi.upiUrl, 240);
          setQrDataUrl(url);
        } catch (e) {
          console.error(e);
        }
      }
    }
    loadQr();
  }, [invoice, computed.totals.balanceDuePaise]);

  const handleDownload = async () => {
    setIsGeneratingPdf(true);
    try {
      await downloadInvoicePdf(invoice);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleShare = async () => {
    setIsGeneratingPdf(true);
    try {
      await shareInvoicePdf(invoice);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-6">
      {/* Success banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] shadow-sm text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-[#EAF3EF] dark:bg-[#1B2E24] text-[#2E6B57] dark:text-[#52B788] flex items-center justify-center mx-auto shadow-2xs">
          <CheckCircle2 className="w-7 h-7" />
        </div>

        <div className="space-y-1.5">
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#18181B] dark:text-[#F4F4F5]">
            {lang === "hi"
              ? `बिल ${invoice.number || ""} तैयार है!`
              : `Invoice ${invoice.number || ""} is ready!`}
          </h1>
          <p className="text-sm text-[#71717A] dark:text-[#A1A1AA]">
            {t.invoiceIssuedSuccess}
          </p>
        </div>

        {/* Primary Action Buttons - Standard accessible sizing */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={handleDownload}
            disabled={isGeneratingPdf}
            className="px-6 py-3 rounded-full bg-[#2E6B57] hover:bg-[#245746] dark:bg-[#52B788] dark:hover:bg-[#409c73] text-white dark:text-[#0F1011] font-semibold text-sm shadow-2xs hover:shadow transition-all flex items-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{isGeneratingPdf ? "Generating PDF..." : t.downloadPdf}</span>
          </button>

          <button
            onClick={handleShare}
            disabled={isGeneratingPdf}
            className="px-5 py-3 rounded-full bg-white dark:bg-[#27272A] hover:bg-[#FAF8F5] dark:hover:bg-[#323338] border border-[#E4E4E7] dark:border-[#27272A] text-[#18181B] dark:text-[#F4F4F5] font-semibold text-sm transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
          >
            <Share2 className="w-4 h-4" />
            <span>{t.shareWhatsApp}</span>
          </button>

          <button
            onClick={handlePrint}
            className="px-5 py-3 rounded-full border border-[#E4E4E7] dark:border-[#27272A] text-[#18181B] dark:text-[#F4F4F5] font-medium text-sm hover:bg-[#FAF8F5] dark:hover:bg-[#27272A] transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{t.print}</span>
          </button>
        </div>

        <div className="pt-3 flex items-center justify-center gap-4 text-sm">
          <button
            onClick={onCreateAnother}
            className="text-[#2E6B57] dark:text-[#52B788] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t.createAnotherInvoice}</span>
          </button>
          <span className="text-[#A1A1AA]">•</span>
          <button
            onClick={onBackToInvoices}
            className="text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] cursor-pointer"
          >
            {t.backToInvoiceList}
          </button>
        </div>
      </div>

      {/* Rendered A4 Document for preview and PDF export */}
      <div className="bg-[#F4EFE6]/50 dark:bg-[#18191B]/50 p-4 sm:p-8 rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden flex justify-center">
        <div className="w-full max-w-[794px]">
          <InvoiceA4Preview
            invoice={invoice}
            computed={computed}
            qrDataUrl={qrDataUrl}
          />
        </div>
      </div>
    </div>
  );
};
