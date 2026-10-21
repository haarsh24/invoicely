import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  Building2,
  User,
  FileSpreadsheet,
  Check,
  Eye,
  ArrowRight,
  Info,
  Edit3,
  Sparkles,
  ArrowLeft,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import type {
  BusinessProfile,
  Customer,
  Item,
  InvoiceRecord,
} from "../../db/database";
import {
  calculateInvoice,
  type SupplierMode,
  type TaxTreatment,
  type DiscountMode,
} from "../../lib/gst/tax";
import {
  STATE_LIST,
  getStateName,
  getStateLabel,
} from "../../lib/gst/states";
import {
  STANDARD_GST_RATES,
  DEFAULT_GST_RATE,
  COMMON_HSN_SAC_PRESETS,
  STANDARD_UNITS,
} from "../../lib/gst/rates";
import {
  validateGstin,
  normalizeGstin,
} from "../../lib/gst/gstin";
import { formatPaise, rupeesToPaise } from "../../lib/gst/money";
import { getFinancialYear } from "../../lib/gst/numbering";
import { buildUpiPayUrl, generateUpiQrDataUrl } from "../../lib/upi";
import { InvoiceA4Preview } from "../invoice/InvoiceA4Preview";
import { type Language, translations } from "../../lib/i18n";

interface Props {
  initialInvoice?: InvoiceRecord;
  profile: BusinessProfile;
  customers: Customer[];
  items: Item[];
  onSaveProfile: (profile: Partial<BusinessProfile>) => Promise<BusinessProfile>;
  onSaveDraft: (invoice: InvoiceRecord) => Promise<void>;
  onFinalize: (invoice: InvoiceRecord) => void;
  onCancelDraft: () => void;
  lang?: Language;
}

export const InvoiceBuilderView: React.FC<Props> = ({
  initialInvoice,
  profile,
  customers,
  items,
  onSaveProfile,
  onSaveDraft,
  onFinalize,
  onCancelDraft,
  lang = "en",
}) => {
  const t = translations[lang];

  // Mobile tab: "form" vs "preview"
  const [mobileTab, setMobileTab] = useState<"form" | "preview">("form");

  // Local form state
  const [sellerProfile, setSellerProfile] = useState<BusinessProfile>(
    initialInvoice?.sellerSnapshot || profile
  );
  const [expandSellerDetails, setExpandSellerDetails] = useState<boolean>(
    !profile.name || !profile.stateCode
  );

  // Customer state
  const [customerName, setCustomerName] = useState(
    initialInvoice?.customerSnapshot?.name || ""
  );
  const [isBusinessCustomer, setIsBusinessCustomer] = useState(
    initialInvoice?.customerSnapshot?.isBusiness || false
  );
  const [customerGstin, setCustomerGstin] = useState(
    initialInvoice?.customerSnapshot?.gstin || ""
  );
  const [customerAddress, setCustomerAddress] = useState(
    initialInvoice?.customerSnapshot?.addressLine1 || ""
  );
  const [customerCity, setCustomerCity] = useState(
    initialInvoice?.customerSnapshot?.city || ""
  );
  const [customerStateCode, setCustomerStateCode] = useState(
    initialInvoice?.customerSnapshot?.stateCode || sellerProfile.stateCode || "29"
  );
  const [customerPincode, setCustomerPincode] = useState(
    initialInvoice?.customerSnapshot?.pincode || ""
  );
  const [customerPhone, setCustomerPhone] = useState(
    initialInvoice?.customerSnapshot?.phone || ""
  );
  const [customerEmail, setCustomerEmail] = useState(
    initialInvoice?.customerSnapshot?.email || ""
  );

  // Invoice parameters
  const [issueDate, setIssueDate] = useState(
    initialInvoice?.issueDate || new Date().toISOString().slice(0, 10)
  );
  const [dueDate, setDueDate] = useState(initialInvoice?.dueDate || "");
  const [paymentTerms, setPaymentTerms] = useState(
    initialInvoice?.paymentTerms || "Due on receipt"
  );
  const [placeOfSupplyStateCode, setPlaceOfSupplyStateCode] = useState(
    initialInvoice?.placeOfSupplyStateCode || customerStateCode || sellerProfile.stateCode || "29"
  );
  const [pricesIncludeTax, setPricesIncludeTax] = useState(
    initialInvoice?.pricesIncludeTax || false
  );
  const [roundOffEnabled, setRoundOffEnabled] = useState(
    initialInvoice?.roundOffEnabled ?? sellerProfile.roundOffEnabled
  );
  const [advanceReceivedRupees, setAdvanceReceivedRupees] = useState(
    initialInvoice?.advanceReceivedPaise ? (initialInvoice.advanceReceivedPaise / 100).toString() : ""
  );
  const [invoiceDiscountMode, setInvoiceDiscountMode] = useState<DiscountMode>(
    initialInvoice?.invoiceDiscount?.mode || "amount"
  );
  const [invoiceDiscountVal, setInvoiceDiscountVal] = useState(
    initialInvoice?.invoiceDiscount?.value?.toString() || ""
  );
  const [additionalNotes, setAdditionalNotes] = useState(
    initialInvoice?.additionalNotes ?? sellerProfile.defaultNotes
  );
  const [terms, setTerms] = useState(
    initialInvoice?.terms ?? sellerProfile.defaultTerms
  );

  // Line items
  const [lines, setLines] = useState<
    Array<{
      id: string;
      description: string;
      hsnSac: string;
      unit: string;
      quantity: string;
      rateRupees: string;
      discountMode: DiscountMode;
      discountVal: string;
      gstRate: number;
      taxTreatment: TaxTreatment;
      isExpanded: boolean;
    }>
  >(() => {
    if (initialInvoice?.lines && initialInvoice.lines.length > 0) {
      return initialInvoice.lines.map((l) => ({
        id: l.id,
        description: l.description,
        hsnSac: l.hsnSac || "",
        unit: l.unit || "NOS",
        quantity: l.quantity.toString(),
        rateRupees: (l.ratePaise / 100).toString(),
        discountMode: l.discount?.mode || "percent",
        discountVal: l.discount?.value?.toString() || "",
        gstRate: l.gstRate,
        taxTreatment: l.taxTreatment,
        isExpanded: false,
      }));
    }
    return [
      {
        id: "line-1",
        description: "",
        hsnSac: sellerProfile.showHsnColumn ? "998314" : "",
        unit: "NOS",
        quantity: "1",
        rateRupees: "",
        discountMode: "percent",
        discountVal: "",
        gstRate: sellerProfile.defaultGstRate || DEFAULT_GST_RATE,
        taxTreatment: "taxable",
        isExpanded: false,
      },
    ];
  });

  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  // Sync place of supply when customer GSTIN or customer state changes
  const handleGstinChange = (val: string) => {
    const clean = normalizeGstin(val);
    setCustomerGstin(clean);
    if (clean.length >= 2) {
      const stateFromGstin = clean.slice(0, 2);
      if (STATE_LIST.some((s) => s.code === stateFromGstin)) {
        setCustomerStateCode(stateFromGstin);
        setPlaceOfSupplyStateCode(stateFromGstin);
      }
    }
  };

  // Convert lines for calculation engine
  const calculationLines = useMemo(() => {
    return lines.map((l) => {
      const qty = parseFloat(l.quantity) || 0;
      const ratePaise = rupeesToPaise(parseFloat(l.rateRupees) || 0);
      const discVal = parseFloat(l.discountVal) || 0;

      return {
        id: l.id,
        description: l.description,
        hsnSac: l.hsnSac,
        unit: l.unit,
        quantity: qty,
        ratePaise,
        discount: discVal > 0 ? { mode: l.discountMode, value: discVal } : undefined,
        gstRate: l.gstRate,
        taxTreatment: l.taxTreatment,
      };
    });
  }, [lines]);

  const invDiscount = useMemo(() => {
    const val = parseFloat(invoiceDiscountVal) || 0;
    if (val <= 0) return undefined;
    return { mode: invoiceDiscountMode, value: val };
  }, [invoiceDiscountMode, invoiceDiscountVal]);

  const advancePaise = useMemo(() => {
    const v = parseFloat(advanceReceivedRupees) || 0;
    return rupeesToPaise(v);
  }, [advanceReceivedRupees]);

  // Pure Calculation Engine output
  const computed = useMemo(() => {
    return calculateInvoice({
      supplierMode: sellerProfile.supplierMode,
      sellerStateCode: sellerProfile.stateCode || "29",
      placeOfSupplyStateCode: placeOfSupplyStateCode || sellerProfile.stateCode || "29",
      lines: calculationLines,
      invoiceDiscount: invDiscount,
      pricesIncludeTax,
      roundOffEnabled,
      advanceReceivedPaise: advancePaise,
    });
  }, [
    sellerProfile.supplierMode,
    sellerProfile.stateCode,
    placeOfSupplyStateCode,
    calculationLines,
    invDiscount,
    pricesIncludeTax,
    roundOffEnabled,
    advancePaise,
  ]);

  // Unified Draft representation
  const currentInvoiceDraft: InvoiceRecord = useMemo(() => {
    return {
      id: initialInvoice?.id || `draft-${Date.now()}`,
      status: initialInvoice?.status || "draft",
      docType: computed.documentType,
      taxType: computed.taxType,
      number: initialInvoice?.number,
      sequenceNumber: initialInvoice?.sequenceNumber,
      financialYear: initialInvoice?.financialYear || getFinancialYear(new Date(issueDate)),
      issueDate,
      dueDate: dueDate || undefined,
      paymentTerms,
      sellerSnapshot: sellerProfile,
      customerSnapshot: {
        id: initialInvoice?.customerSnapshot?.id || "temp-cust",
        name: customerName,
        isBusiness: isBusinessCustomer,
        gstin: customerGstin || undefined,
        addressLine1: customerAddress,
        city: customerCity,
        stateCode: customerStateCode,
        pincode: customerPincode,
        phone: customerPhone || undefined,
        email: customerEmail || undefined,
        createdAt: new Date().toISOString(),
      },
      placeOfSupplyStateCode,
      pricesIncludeTax,
      roundOffEnabled,
      lines: computed.lines.map((l) => ({
        id: l.id,
        description: l.description,
        hsnSac: l.hsnSac,
        unit: l.unit,
        quantity: l.quantity,
        ratePaise: l.ratePaise,
        discount: l.totalDiscountPaise > 0 ? { mode: "amount", value: l.totalDiscountPaise / 100 } : undefined,
        gstRate: l.gstRate,
        taxTreatment: l.taxTreatment,
        grossPaise: l.grossPaise,
        lineDiscountPaise: l.lineDiscountPaise,
        allocatedInvoiceDiscountPaise: l.allocatedInvoiceDiscountPaise,
        taxablePaise: l.taxablePaise,
        cgstPaise: l.cgstPaise,
        sgstPaise: l.sgstPaise,
        utgstPaise: l.utgstPaise,
        igstPaise: l.igstPaise,
        taxTotalPaise: l.taxTotalPaise,
        lineTotalPaise: l.lineTotalPaise,
      })),
      invoiceDiscount: invDiscount,
      additionalNotes,
      terms,
      advanceReceivedPaise: advancePaise,
      totals: computed.totals,
      taxSummaryByRate: computed.taxSummaryByRate,
      hsnSummary: computed.hsnSummary,
      amountInWords: computed.amountInWords,
      currency: "INR",
      reverseCharge: false,
      createdAt: initialInvoice?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }, [
    initialInvoice,
    computed,
    issueDate,
    dueDate,
    paymentTerms,
    sellerProfile,
    customerName,
    isBusinessCustomer,
    customerGstin,
    customerAddress,
    customerCity,
    customerStateCode,
    customerPincode,
    customerPhone,
    customerEmail,
    placeOfSupplyStateCode,
    pricesIncludeTax,
    roundOffEnabled,
    invDiscount,
    additionalNotes,
    terms,
    advancePaise,
  ]);

  // Generate UPI QR code
  useEffect(() => {
    async function updateQr() {
      if (!sellerProfile.upiId || computed.totals.balanceDuePaise <= 0) {
        setQrDataUrl("");
        return;
      }
      const upi = buildUpiPayUrl({
        vpa: sellerProfile.upiId,
        payeeName: sellerProfile.upiPayeeName || sellerProfile.name || "Merchant",
        balanceDuePaise: computed.totals.balanceDuePaise,
        invoiceNumber: initialInvoice?.number || "DRAFT",
      });
      if (upi.isValid && upi.upiUrl) {
        try {
          const url = await generateUpiQrDataUrl(upi.upiUrl, 240);
          setQrDataUrl(url);
        } catch {
          setQrDataUrl("");
        }
      } else {
        setQrDataUrl("");
      }
    }
    updateQr();
  }, [
    sellerProfile.upiId,
    sellerProfile.upiPayeeName,
    sellerProfile.name,
    computed.totals.balanceDuePaise,
    initialInvoice?.number,
  ]);

  // Autosave draft debounce
  const draftSaveTimeout = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    if (initialInvoice?.status === "issued" || initialInvoice?.status === "paid" || initialInvoice?.status === "cancelled") {
      return;
    }
    if (draftSaveTimeout.current) clearTimeout(draftSaveTimeout.current);
    draftSaveTimeout.current = setTimeout(() => {
      onSaveDraft(currentInvoiceDraft);
    }, 1200);

    return () => {
      if (draftSaveTimeout.current) clearTimeout(draftSaveTimeout.current);
    };
  }, [currentInvoiceDraft, initialInvoice?.status, onSaveDraft]);

  const addLine = () => {
    setLines((prev) => [
      ...prev,
      {
        id: `line-${Date.now()}`,
        description: "",
        hsnSac: sellerProfile.showHsnColumn ? "998314" : "",
        unit: "NOS",
        quantity: "1",
        rateRupees: "",
        discountMode: "percent",
        discountVal: "",
        gstRate: sellerProfile.defaultGstRate || DEFAULT_GST_RATE,
        taxTreatment: "taxable",
        isExpanded: false,
      },
    ]);
  };

  const removeLine = (idx: number) => {
    if (lines.length <= 1) return;
    setLines((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateLine = (idx: number, patch: Partial<(typeof lines)[0]>) => {
    setLines((prev) =>
      prev.map((l, i) => (i === idx ? { ...l, ...patch } : l))
    );
  };

  return (
    <div className="max-w-7xl mx-auto py-4 sm:py-6 px-3 sm:px-6 pb-36">
      {/* Top Header & Breadcrumbs */}
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E4E4E7] dark:border-[#27272A]">
        <div className="flex items-center gap-2">
          <button
            onClick={onCancelDraft}
            className="p-1.5 rounded-full hover:bg-[#F4EFE6] dark:hover:bg-[#27272A] text-[#71717A] dark:text-[#A1A1AA] cursor-pointer"
            title={t.back}
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-serif text-lg sm:text-xl font-medium tracking-tight text-[#18181B] dark:text-[#F4F4F5]">
              {initialInvoice?.number
                ? `${lang === "hi" ? "बदलें" : "Edit"} ${initialInvoice.number}`
                : t.newInvoice}
            </h1>
            <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
              {lang === "hi"
                ? "आपके डिवाइस पर तुरंत ऑटो-सेव होता है"
                : "Autosaves locally to your device"}
            </p>
          </div>
        </div>

        <button
          onClick={onCancelDraft}
          className="text-xs sm:text-sm font-medium text-[#71717A] dark:text-[#A1A1AA] hover:text-[#18181B] dark:hover:text-[#F4F4F5] px-3.5 py-1.5 rounded-full border border-[#E4E4E7] dark:border-[#27272A] cursor-pointer"
        >
          {t.close}
        </button>
      </div>

      {/* 3-Step Guidance Pill Bar for Non-Tech Users */}
      <div className="p-3 mb-5 rounded-2xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] shadow-2xs">
        <div className="grid grid-cols-3 gap-2 text-center text-xs sm:text-sm">
          <div className="p-2 rounded-xl bg-[#EAF3EF] dark:bg-[#1B2E24] text-[#2E6B57] dark:text-[#52B788] font-semibold border border-[#2E6B57]/15">
            <span className="block truncate">{t.step1Seller}</span>
          </div>
          <div className="p-2 rounded-xl bg-[#FAF8F5] dark:bg-[#202124] text-[#71717A] dark:text-[#A1A1AA] font-medium border border-[#E4E4E7]/60">
            <span className="block truncate">{t.step2Customer}</span>
          </div>
          <div className="p-2 rounded-xl bg-[#FAF8F5] dark:bg-[#202124] text-[#71717A] dark:text-[#A1A1AA] font-medium border border-[#E4E4E7]/60">
            <span className="block truncate">{t.step3Items}</span>
          </div>
        </div>
      </div>

      {/* Mobile-First Segmented Switcher (Visible on mobile/tablet) */}
      <div className="lg:hidden flex items-center bg-[#F4EFE6]/70 dark:bg-[#18191B] p-1 rounded-full border border-[#E4E4E7] dark:border-[#27272A] mb-5 shadow-2xs">
        <button
          type="button"
          onClick={() => setMobileTab("form")}
          className={`flex-1 py-2 rounded-full text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === "form"
              ? "bg-white dark:bg-[#27272A] text-[#2E6B57] dark:text-[#52B788] shadow-2xs font-semibold"
              : "text-[#71717A] dark:text-[#A1A1AA]"
          }`}
        >
          <Edit3 className="w-4 h-4" />
          <span>{lang === "hi" ? "फॉर्म भरें" : "Edit Form"}</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`flex-1 py-2 rounded-full text-xs sm:text-sm font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            mobileTab === "preview"
              ? "bg-white dark:bg-[#27272A] text-[#2E6B57] dark:text-[#52B788] shadow-2xs font-semibold"
              : "text-[#71717A] dark:text-[#A1A1AA]"
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>{t.previewBill}</span>
        </button>
      </div>

      {/* Main Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form Column (Left - 7 cols on desktop) */}
        <div
          className={`lg:col-span-7 space-y-6 max-w-2xl ${
            mobileTab === "preview" ? "hidden lg:block" : "block"
          }`}
        >
          {/* 1. From (Your Business) Card */}
          <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#2E6B57] dark:text-[#52B788]" />
                <div>
                  <h2 className="font-semibold text-sm sm:text-base text-[#18181B] dark:text-[#F4F4F5]">
                    {t.step1Seller}
                  </h2>
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                    {t.step1SellerHelper}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setExpandSellerDetails(!expandSellerDetails)}
                className="text-xs sm:text-sm text-[#2E6B57] dark:text-[#52B788] hover:underline flex items-center gap-1 font-semibold cursor-pointer"
              >
                <span>{expandSellerDetails ? (lang === "hi" ? "छुपाएं" : "Fold") : (lang === "hi" ? "बदलें" : "Edit")}</span>
                {expandSellerDetails ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            </div>

            {/* Quick Summary when folded */}
            {!expandSellerDetails && (
              <div className="text-sm text-[#71717A] dark:text-[#A1A1AA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 bg-[#FAF8F5] dark:bg-[#202124] p-3.5 rounded-xl border border-[#E4E4E7]/60">
                <div>
                  <p className="font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {sellerProfile.name || (lang === "hi" ? "नाम दर्ज नहीं है" : "Business name not set")}
                  </p>
                  <p className="text-xs">
                    {sellerProfile.supplierMode === "regular"
                      ? `${lang === "hi" ? "जीएसटी रजिस्टर्ड" : "GST Registered"} (${sellerProfile.gstin || "No GSTIN"})`
                      : sellerProfile.supplierMode === "composition"
                      ? (lang === "hi" ? "कंपोजीशन स्कीम" : "Composition Scheme")
                      : (lang === "hi" ? "बिना जीएसटी" : "Not registered under GST")}
                    {sellerProfile.upiId && ` • UPI: ${sellerProfile.upiId}`}
                  </p>
                </div>
                <span className="text-xs font-mono bg-white dark:bg-[#18191B] px-2.5 py-1 rounded border border-[#E4E4E7] dark:border-[#27272A]">
                  State: {getStateName(sellerProfile.stateCode || "29")}
                </span>
              </div>
            )}

            {/* Expanded fields */}
            {expandSellerDetails && (
              <div className="space-y-4 pt-2 border-t border-[#E4E4E7]/60 dark:border-[#27272A]/60">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {t.businessNameLabel}
                  </label>
                  <input
                    type="text"
                    value={sellerProfile.name}
                    onChange={(e) => {
                      const updated = { ...sellerProfile, name: e.target.value };
                      setSellerProfile(updated);
                      onSaveProfile({ name: e.target.value });
                    }}
                    placeholder={t.businessNamePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:ring-2 focus:ring-[#2E6B57]/30"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {t.businessModeLabel}
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: "regular", label: t.modeRegular, desc: t.modeRegularHelp },
                      { id: "composition", label: t.modeComposition, desc: t.modeCompositionHelp },
                      { id: "unregistered", label: t.modeUnregistered, desc: t.modeUnregisteredHelp },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          const updated = {
                            ...sellerProfile,
                            supplierMode: opt.id as SupplierMode,
                          };
                          setSellerProfile(updated);
                          onSaveProfile({ supplierMode: opt.id as SupplierMode });
                        }}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          sellerProfile.supplierMode === opt.id
                            ? "border-[#2E6B57] dark:border-[#52B788] bg-[#EAF3EF] dark:bg-[#1B2E24] font-semibold"
                            : "border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B]"
                        }`}
                      >
                        <p className="text-xs sm:text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                          {opt.label}
                        </p>
                        <p className="text-xs text-[#71717A] dark:text-[#A1A1AA] mt-0.5">
                          {opt.desc}
                        </p>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {t.stateLabel}
                    </label>
                    <select
                      value={sellerProfile.stateCode}
                      onChange={(e) => {
                        const code = e.target.value;
                        const updated = { ...sellerProfile, stateCode: code };
                        setSellerProfile(updated);
                        onSaveProfile({ stateCode: code });
                      }}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
                    >
                      {STATE_LIST.map((s) => (
                        <option key={s.code} value={s.code}>
                          {s.name} ({s.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  {sellerProfile.supplierMode === "regular" && (
                    <div className="space-y-1.5">
                      <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        {t.gstinLabel}
                      </label>
                      <input
                        type="text"
                        value={sellerProfile.gstin || ""}
                        onChange={(e) => {
                          const val = normalizeGstin(e.target.value);
                          setSellerProfile({ ...sellerProfile, gstin: val });
                          onSaveProfile({ gstin: val });
                        }}
                        placeholder={t.gstinPlaceholder}
                        maxLength={15}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm font-mono uppercase text-[#18181B] dark:text-[#F4F4F5]"
                      />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5] flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-[#2E6B57] dark:text-[#52B788]" />
                      <span>{t.upiIdLabel}</span>
                    </label>
                    <input
                      type="text"
                      value={sellerProfile.upiId || ""}
                      onChange={(e) => {
                        const val = e.target.value.trim();
                        setSellerProfile({ ...sellerProfile, upiId: val });
                        onSaveProfile({ upiId: val });
                      }}
                      placeholder={t.upiIdPlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
                    />
                    <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                      {t.upiIdHelper}
                    </p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {t.addressLabel}
                    </label>
                    <input
                      type="text"
                      value={sellerProfile.addressLine1 || ""}
                      onChange={(e) => {
                        setSellerProfile({ ...sellerProfile, addressLine1: e.target.value });
                        onSaveProfile({ addressLine1: e.target.value });
                      }}
                      placeholder={t.addressPlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>

          {/* 2. Bill To (Customer) Card */}
          <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-[#2E6B57] dark:text-[#52B788]" />
                <div>
                  <h2 className="font-semibold text-sm sm:text-base text-[#18181B] dark:text-[#F4F4F5]">
                    {t.step2Customer}
                  </h2>
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                    {t.step2CustomerHelper}
                  </p>
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs sm:text-sm text-[#71717A] dark:text-[#A1A1AA] cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBusinessCustomer}
                  onChange={(e) => setIsBusinessCustomer(e.target.checked)}
                  className="rounded text-[#2E6B57] focus:ring-0 w-4 h-4 cursor-pointer"
                />
                <span>{t.customerBusiness}</span>
              </label>
            </div>

            {/* Quick customer pick */}
            {customers.length > 0 && !customerName && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
                <span className="text-xs text-[#71717A] shrink-0">Saved:</span>
                {customers.slice(0, 4).map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setCustomerName(c.name);
                      setIsBusinessCustomer(c.isBusiness);
                      setCustomerGstin(c.gstin || "");
                      setCustomerAddress(c.addressLine1);
                      setCustomerCity(c.city);
                      setCustomerStateCode(c.stateCode);
                      setPlaceOfSupplyStateCode(c.stateCode);
                    }}
                    className="px-3 py-1 rounded-full bg-[#FAF8F5] dark:bg-[#202124] hover:bg-[#EAF3EF] dark:hover:bg-[#1B2E24] text-xs text-[#18181B] dark:text-[#F4F4F5] shrink-0 transition-colors border border-[#E4E4E7] dark:border-[#27272A] cursor-pointer"
                  >
                    + {c.name}
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {t.customerNameLabel}
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder={t.customerNamePlaceholder}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5] focus:outline-none focus:ring-2 focus:ring-[#2E6B57]/30"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                    {t.customerStateLabel}
                  </label>
                  <select
                    value={placeOfSupplyStateCode}
                    onChange={(e) => {
                      setPlaceOfSupplyStateCode(e.target.value);
                      setCustomerStateCode(e.target.value);
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
                  >
                    {STATE_LIST.map((s) => (
                      <option key={s.code} value={s.code}>
                        {s.name} ({s.code})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-[#2E6B57] dark:text-[#52B788] font-medium">
                    {placeOfSupplyStateCode === sellerProfile.stateCode
                      ? `✓ ${t.sameStateNotice}`
                      : `✓ ${t.otherStateNotice}`}
                  </p>
                </div>

                {isBusinessCustomer && (
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                      {t.customerGstinLabel}
                    </label>
                    <input
                      type="text"
                      value={customerGstin}
                      onChange={(e) => handleGstinChange(e.target.value)}
                      placeholder="e.g. 29XYZAB5678C1Z2"
                      maxLength={15}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm font-mono uppercase text-[#18181B] dark:text-[#F4F4F5]"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* 3. Line Items Card */}
          <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-[#2E6B57] dark:text-[#52B788]" />
                <div>
                  <h2 className="font-semibold text-sm sm:text-base text-[#18181B] dark:text-[#F4F4F5]">
                    {t.step3Items} ({lines.length})
                  </h2>
                  <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
                    {t.step3ItemsHelper}
                  </p>
                </div>
              </div>
              {sellerProfile.supplierMode === "regular" && (
                <label className="flex items-center gap-1.5 text-xs sm:text-sm text-[#71717A] dark:text-[#A1A1AA] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pricesIncludeTax}
                    onChange={(e) => setPricesIncludeTax(e.target.checked)}
                    className="rounded text-[#2E6B57] focus:ring-0 w-4 h-4 cursor-pointer"
                  />
                  <span>{lang === "hi" ? "दाम में जीएसटी शामिल है" : "Prices include GST"}</span>
                </label>
              )}
            </div>

            {/* Line items list with clear, standard inputs */}
            <div className="space-y-3.5">
              {lines.map((line, idx) => (
                <div
                  key={line.id}
                  className="p-4 rounded-2xl border border-[#E4E4E7] dark:border-[#27272A] bg-[#FAF8F5]/60 dark:bg-[#1F2023]/60 space-y-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs sm:text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                        #{idx + 1} {t.itemDescriptionLabel}
                      </label>
                      {lines.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeLine(idx)}
                          className="text-xs text-[#EF4444] hover:underline flex items-center gap-1 cursor-pointer font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{t.remove}</span>
                        </button>
                      )}
                    </div>
                    <input
                      type="text"
                      value={line.description}
                      onChange={(e) => updateLine(idx, { description: e.target.value })}
                      placeholder={t.itemDescriptionPlaceholder}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
                    />
                  </div>

                  <div className="grid grid-cols-12 gap-3 items-end">
                    <div className="col-span-4 sm:col-span-3 space-y-1">
                      <label className="text-xs font-semibold text-[#71717A] dark:text-[#A1A1AA]">
                        {t.quantityLabel}
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={line.quantity}
                        onChange={(e) => updateLine(idx, { quantity: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
                      />
                    </div>

                    <div className="col-span-4 sm:col-span-4 space-y-1">
                      <label className="text-xs font-semibold text-[#71717A] dark:text-[#A1A1AA]">
                        {t.rateLabel}
                      </label>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={line.rateRupees}
                        onChange={(e) => updateLine(idx, { rateRupees: e.target.value })}
                        placeholder="0.00"
                        className="w-full px-3 py-2 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
                      />
                    </div>

                    {sellerProfile.supplierMode === "regular" && (
                      <div className="col-span-4 sm:col-span-3 space-y-1">
                        <label className="text-xs font-semibold text-[#71717A] dark:text-[#A1A1AA]">
                          {t.gstRateLabel}
                        </label>
                        <select
                          value={line.gstRate}
                          onChange={(e) => updateLine(idx, { gstRate: parseFloat(e.target.value) })}
                          className="w-full px-2.5 py-2 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
                        >
                          <option value="0">0%</option>
                          <option value="5">5%</option>
                          <option value="12">12%</option>
                          <option value="18">18%</option>
                          <option value="28">28%</option>
                          <option value="40">40%</option>
                        </select>
                      </div>
                    )}

                    <div className="col-span-12 sm:col-span-2 text-right self-center pt-2 sm:pt-0">
                      <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">{t.totalLabel}</p>
                      <p className="font-serif font-bold text-sm sm:text-base text-[#18181B] dark:text-[#F4F4F5]">
                        ₹{((parseFloat(line.quantity) || 0) * (parseFloat(line.rateRupees) || 0)).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={addLine}
              className="w-full py-2.5 rounded-xl border border-dashed border-[#2E6B57]/40 dark:border-[#52B788]/40 hover:bg-[#EAF3EF]/50 dark:hover:bg-[#1B2E24]/50 text-[#2E6B57] dark:text-[#52B788] text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              <span>{t.addItemBtn}</span>
            </button>
          </section>

          {/* 4. Payment Notes & Advance */}
          <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#18191B] border border-[#E4E4E7] dark:border-[#27272A] shadow-2xs space-y-4">
            <h2 className="font-semibold text-sm sm:text-base text-[#18181B] dark:text-[#F4F4F5]">
              {lang === "hi" ? "एडवांस व भुगतान निर्देश" : "Advance Paid & Payment Notes"}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {t.advanceReceivedLabel}
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={advanceReceivedRupees}
                  onChange={(e) => setAdvanceReceivedRupees(e.target.value)}
                  placeholder="0.00"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                  {lang === "hi" ? "भुगतान की शर्तें" : "Payment Terms"}
                </label>
                <input
                  type="text"
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  placeholder="Due on receipt"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-[#18181B] dark:text-[#F4F4F5]">
                {lang === "hi" ? "बिल पर संदेश / निर्देश" : "Notes / Instructions on Bill"}
              </label>
              <textarea
                rows={2}
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                placeholder={lang === "hi" ? "कृपया तुरंत UPI QR कोड स्कैन करके भुगतान करें।" : "Please scan the UPI QR code to pay directly."}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] text-sm text-[#18181B] dark:text-[#F4F4F5]"
              />
            </div>
          </section>
        </div>

        {/* Live A4 Preview Column (Right on Desktop, or Active tab on Mobile) */}
        <div
          className={`lg:col-span-5 space-y-4 ${
            mobileTab === "preview" ? "block" : "hidden lg:block lg:sticky lg:top-20"
          }`}
        >
          <div className="flex items-center justify-between px-1">
            <span className="text-xs sm:text-sm font-bold text-[#71717A] dark:text-[#A1A1AA] uppercase tracking-wider">
              {t.livePreviewTitle}
            </span>
            <span className="text-xs text-[#2E6B57] dark:text-[#52B788] font-semibold">
              {lang === "hi" ? "तुरंत अपडेट" : "Real-time updates"}
            </span>
          </div>

          <div className="bg-[#F4EFE6]/50 dark:bg-[#18191B]/50 p-2 sm:p-4 rounded-3xl border border-[#E4E4E7] dark:border-[#27272A] overflow-hidden max-h-[calc(100vh-140px)] overflow-y-auto">
            <div className="transform scale-[0.85] sm:scale-[0.9] lg:scale-[0.78] origin-top">
              <InvoiceA4Preview
                invoice={currentInvoiceDraft}
                computed={computed}
                qrDataUrl={qrDataUrl}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Actions Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-30 bg-white/95 dark:bg-[#18191B]/95 backdrop-blur-md border-t border-[#E4E4E7] dark:border-[#27272A] px-3 sm:px-6 py-3 shadow-lg">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#71717A] dark:text-[#A1A1AA]">
              {t.totalPayableLabel}:{" "}
              <span className="font-serif text-base sm:text-lg font-bold text-[#18181B] dark:text-[#F4F4F5] ml-1">
                {formatPaise(computed.totals.grandTotalPaise, true)}
              </span>
            </p>
            {computed.totals.balanceDuePaise !== computed.totals.grandTotalPaise && (
              <p className="text-xs text-[#D97706] dark:text-[#FBBF24] font-medium">
                {t.balanceDueLabel}: {formatPaise(computed.totals.balanceDuePaise, true)}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileTab(mobileTab === "form" ? "preview" : "form")}
              className="lg:hidden px-3.5 py-2 rounded-full border border-[#E4E4E7] dark:border-[#27272A] text-xs sm:text-sm font-medium text-[#18181B] dark:text-[#F4F4F5] hover:bg-[#FAF8F5] dark:hover:bg-[#27272A] cursor-pointer"
            >
              {mobileTab === "form" ? t.previewBill : (lang === "hi" ? "फॉर्म भरें" : "Edit Form")}
            </button>

            <button
              type="button"
              onClick={() => onFinalize(currentInvoiceDraft)}
              className="px-5 sm:px-6 py-2.5 rounded-full bg-[#2E6B57] hover:bg-[#245746] dark:bg-[#52B788] dark:hover:bg-[#409c73] text-white dark:text-[#0F1011] font-semibold text-xs sm:text-sm shadow-2xs hover:shadow-xs flex items-center gap-2 cursor-pointer transition-all"
            >
              <span>{t.previewAndIssue}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
