/**
 * Internationalization (i18n) Engine
 * Clean, fast, and lightweight dual-language support: English & Hindi (हिन्दी)
 * Designed specifically for non-tech Indian business owners, freelancers, and shopkeepers.
 */

export type Language = 'en' | 'hi';

export interface Translations {
  // Common Navigation & Actions
  navInvoices: string;
  navLibrary: string;
  navSettings: string;
  navAbout: string;
  newInvoice: string;
  quickNewInvoice: string;
  privacyBadge: string;
  lightMode: string;
  darkMode: string;
  language: string;
  switchToHindi: string;
  switchToEnglish: string;
  back: string;
  cancel: string;
  save: string;
  saveDraft: string;
  previewAndIssue: string;
  previewBill: string;
  downloadPdf: string;
  shareWhatsApp: string;
  print: string;
  delete: string;
  edit: string;
  view: string;
  duplicate: string;
  markPaid: string;
  paid: string;
  unpaid: string;
  close: string;

  // Landing Page
  heroPill: string;
  heroTitle: string;
  heroHindiSubtitle: string;
  heroDescription: string;
  createInvoiceBtn: string;
  seeSampleBtn: string;
  valueCard1Title: string;
  valueCard1Desc: string;
  valueCard2Title: string;
  valueCard2Desc: string;
  valueCard3Title: string;
  valueCard3Desc: string;
  livePreviewTitle: string;
  livePreviewDesc: string;
  stepGuideTitle: string;
  stepGuideSubtitle: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  faqTitle: string;
  faqSubtitle: string;

  // Builder Steps & Sections
  step1Seller: string;
  step2Customer: string;
  step3Items: string;
  step1SellerHelper: string;
  step2CustomerHelper: string;
  step3ItemsHelper: string;

  // Seller Details Form
  businessNameLabel: string;
  businessNamePlaceholder: string;
  businessModeLabel: string;
  modeRegular: string;
  modeRegularHelp: string;
  modeComposition: string;
  modeCompositionHelp: string;
  modeUnregistered: string;
  modeUnregisteredHelp: string;
  gstinLabel: string;
  gstinPlaceholder: string;
  gstinOptionalNote: string;
  upiIdLabel: string;
  upiIdPlaceholder: string;
  upiIdHelper: string;
  stateLabel: string;
  selectState: string;
  addressLabel: string;
  addressPlaceholder: string;
  cityLabel: string;
  pincodeLabel: string;
  phoneLabel: string;
  emailLabel: string;

  // Customer Details Form
  customerNameLabel: string;
  customerNamePlaceholder: string;
  customerTypeLabel: string;
  customerIndividual: string;
  customerBusiness: string;
  customerGstinLabel: string;
  customerStateLabel: string;
  sameStateNotice: string;
  otherStateNotice: string;

  // Items Section
  itemsHeading: string;
  itemsHelper: string;
  addItemBtn: string;
  itemDescriptionLabel: string;
  itemDescriptionPlaceholder: string;
  hsnLabel: string;
  hsnHelper: string;
  quantityLabel: string;
  rateLabel: string;
  gstRateLabel: string;
  totalLabel: string;
  remove: string;

  // Calculations & Totals
  subtotalLabel: string;
  taxableAmountLabel: string;
  cgstLabel: string;
  sgstLabel: string;
  igstLabel: string;
  roundOffLabel: string;
  totalPayableLabel: string;
  balanceDueLabel: string;
  advanceReceivedLabel: string;

  // Finalize / Issuance
  invoiceIssuedSuccess: string;
  scanToPayPrompt: string;
  invoiceNumberLabel: string;
  dateLabel: string;
  createAnotherInvoice: string;
  backToInvoiceList: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    navInvoices: "Invoices",
    navLibrary: "Customers & Items",
    navSettings: "Settings",
    navAbout: "About",
    newInvoice: "New Invoice",
    quickNewInvoice: "+ Create Bill",
    privacyBadge: "100% Private (On Device)",
    lightMode: "Light Theme",
    darkMode: "Dark Theme",
    language: "Language",
    switchToHindi: "हिन्दी",
    switchToEnglish: "English",
    back: "Back",
    cancel: "Cancel",
    save: "Save",
    saveDraft: "Save Draft",
    previewAndIssue: "Finalize & Issue Bill",
    previewBill: "Preview Invoice",
    downloadPdf: "Download PDF",
    shareWhatsApp: "Share on WhatsApp",
    print: "Print Bill",
    delete: "Delete",
    edit: "Edit",
    view: "View",
    duplicate: "Duplicate",
    markPaid: "Mark as Paid",
    paid: "Paid",
    unpaid: "Pending",
    close: "Close",

    heroPill: "Simple & Clean GST Invoicing for India",
    heroTitle: "Create GST invoices with instant UPI scan-to-pay in 60 seconds.",
    heroHindiSubtitle: "जीएसटी बिल बनाएं बिना किसी परेशानी के — तुरंत UPI QR कोड के साथ",
    heroDescription:
      "Easy bill maker for freelancers, shopkeepers, and small businesses. Automatic GST tax calculation, scannable UPI QR codes, and 100% private offline storage.",
    createInvoiceBtn: "Create an Invoice",
    seeSampleBtn: "See Sample Invoice",
    valueCard1Title: "Instant UPI QR Code",
    valueCard1Desc:
      "Clients scan with GPay, PhonePe, or Paytm to pay the exact amount directly to your bank account.",
    valueCard2Title: "100% Private & Free",
    valueCard2Desc:
      "Your data stays safely in your browser. No login, no cloud leaks, no subscription fees.",
    valueCard3Title: "Automatic GST Tax",
    valueCard3Desc:
      "Auto-detects CGST + SGST or IGST based on customer's state. Supports 0%, 5%, 18%, 40% and non-taxable bills.",
    livePreviewTitle: "Live A4 Bill Preview",
    livePreviewDesc: "Standard Indian GST format (Rule 46 compliant) with dynamic UPI QR code",
    stepGuideTitle: "How to make a bill in 3 easy steps",
    stepGuideSubtitle: "No accounting knowledge required. Simple, fast, and clean.",
    step1Title: "1. Enter Your Details",
    step1Desc: "Your business name and UPI ID. If you don't have GST, simply choose 'No GST'.",
    step2Title: "2. Add Customer Details",
    step2Desc: "Enter customer's name and select their state to apply the correct tax rate.",
    step3Title: "3. Add Items & Download",
    step3Desc: "Type your product or service name, price, and click Download PDF or Share.",
    faqTitle: "Frequently Asked Questions",
    faqSubtitle: "Everything you need to know about GST bills and UPI payments",

    step1Seller: "1. Your Business Details",
    step2Customer: "2. Customer Details",
    step3Items: "3. Items, Services & Tax",
    step1SellerHelper: "Your business name, UPI ID for receiving payments, and address",
    step2CustomerHelper: "Who is this bill for? Select their state for automatic tax calculation",
    step3ItemsHelper: "List of products or services provided, price, and GST percentage",

    businessNameLabel: "Business / Your Name *",
    businessNamePlaceholder: "e.g., Sharma Electronics, Harsh Studio",
    businessModeLabel: "Your GST Status",
    modeRegular: "Regular GST (18%, 5%, etc.)",
    modeRegularHelp: "For registered GST taxpayers collecting CGST/SGST/IGST",
    modeComposition: "Composition Scheme",
    modeCompositionHelp: "For small traders paying quarterly flat GST (Bill of Supply)",
    modeUnregistered: "No GST / Small Business",
    modeUnregisteredHelp: "No GST number? Create a clean bill with UPI QR code",
    gstinLabel: "GSTIN Number",
    gstinPlaceholder: "e.g., 29ABCDE1234F1Z5 (15 characters)",
    gstinOptionalNote: "Leave blank if you don't have a GST number",
    upiIdLabel: "Your UPI ID (VPA) for Payment *",
    upiIdPlaceholder: "e.g., yourname@okaxis or 9876543210@paytm",
    upiIdHelper: "Clients scan the QR code to pay directly to this UPI address",
    stateLabel: "Your State *",
    selectState: "Select your state",
    addressLabel: "Address (Optional)",
    addressPlaceholder: "Shop / Office / Street address",
    cityLabel: "City",
    pincodeLabel: "PIN Code",
    phoneLabel: "Phone Number (Optional)",
    emailLabel: "Email (Optional)",

    customerNameLabel: "Customer / Client Name *",
    customerNamePlaceholder: "e.g., Rahul Verma or ABC Enterprises",
    customerTypeLabel: "Customer Type",
    customerIndividual: "Individual / Consumer (B2C)",
    customerBusiness: "Registered Business (B2B)",
    customerGstinLabel: "Customer's GSTIN (Optional)",
    customerStateLabel: "Customer's State (Place of Supply) *",
    sameStateNotice: "Same state: CGST + SGST applied automatically",
    otherStateNotice: "Different state: IGST applied automatically",

    itemsHeading: "Line Items",
    itemsHelper: "Add the goods or services you sold",
    addItemBtn: "+ Add Another Item",
    itemDescriptionLabel: "Item / Service Description *",
    itemDescriptionPlaceholder: "e.g., Web Design, Rice 25kg, Consulting",
    hsnLabel: "HSN / SAC Code (Optional)",
    hsnHelper: "Leave blank if you don't know it",
    quantityLabel: "Qty",
    rateLabel: "Price (₹)",
    gstRateLabel: "GST %",
    totalLabel: "Total (₹)",
    remove: "Remove",

    subtotalLabel: "Subtotal",
    taxableAmountLabel: "Taxable Amount",
    cgstLabel: "Central GST (CGST)",
    sgstLabel: "State GST (SGST)",
    igstLabel: "Integrated GST (IGST)",
    roundOffLabel: "Round Off",
    totalPayableLabel: "Total Bill Amount",
    balanceDueLabel: "Balance Due (QR Code Amount)",
    advanceReceivedLabel: "Advance Paid (₹)",

    invoiceIssuedSuccess: "Invoice issued successfully! Ready to print or share.",
    scanToPayPrompt: "Scan this UPI QR code using any UPI app to pay",
    invoiceNumberLabel: "Invoice Number",
    dateLabel: "Date",
    createAnotherInvoice: "+ Create Another Bill",
    backToInvoiceList: "Back to Bills List",
  },
  hi: {
    navInvoices: "बिल सूची",
    navLibrary: "ग्राहक और सामान",
    navSettings: "सेटिंग्स",
    navAbout: "परिचय",
    newInvoice: "नया बिल बनाएं",
    quickNewInvoice: "+ नया बिल",
    privacyBadge: "100% सुरक्षित (डिवाइस पर)",
    lightMode: "लाइट थीम",
    darkMode: "डार्क थीम",
    language: "भाषा",
    switchToHindi: "हिन्दी",
    switchToEnglish: "English",
    back: "वापस जाएं",
    cancel: "रद्द करें",
    save: "सेव करें",
    saveDraft: "ड्राफ्ट सेव करें",
    previewAndIssue: "बिल जारी करें (Finalize)",
    previewBill: "बिल देखें (Preview)",
    downloadPdf: "PDF डाउनलोड करें",
    shareWhatsApp: "व्हाट्सएप पर भेजें",
    print: "प्रिंट करें",
    delete: "हटाएं",
    edit: "बदलें",
    view: "देखें",
    duplicate: "कॉपी बनाएं",
    markPaid: "भुगतान हो गया मार्क करें",
    paid: "भुगतान प्राप्त",
    unpaid: "बाकी (पेंडिंग)",
    close: "बंद करें",

    heroPill: "भारत के लिए सरल व साफ जीएसटी बिल मेकर",
    heroTitle: "बिना किसी झंझट के जीएसटी बिल बनाएं — तुरंत UPI QR कोड के साथ।",
    heroHindiSubtitle: "दुकानदारों, व्यापारियों और फ्रीलांसर्स के लिए सबसे आसान बिलिंग ऐप",
    heroDescription:
      "सरल और सीधा बिल मेकर। टैक्स अपने आप कैलकुलेट होगा, ग्राहक तुरंत QR कोड स्कैन करके पेमेंट कर सकेंगे, और सारा डेटा आपके फ़ोन या कंप्यूटर पर सुरक्षित रहेगा।",
    createInvoiceBtn: "नया बिल बनाएं",
    seeSampleBtn: "सैंपल बिल देखें",
    valueCard1Title: "तुरंत UPI QR कोड",
    valueCard1Desc:
      "ग्राहक Google Pay, PhonePe, या Paytm से QR कोड स्कैन करके सीधे आपके खाते में सही रुपये भेज सकते हैं।",
    valueCard2Title: "100% सुरक्षित और मुफ्त",
    valueCard2Desc:
      "आपका कोई भी डेटा किसी सर्वर पर नहीं जाता। बिना किसी लॉगिन या फीस के कभी भी इस्तेमाल करें।",
    valueCard3Title: "ऑटोमैटिक जीएसटी टैक्स",
    valueCard3Desc:
      "ग्राहक का राज्य चुनते ही CGST+SGST या IGST खुद-ब-खुद जुड़ जाता है। बिना जीएसटी वाले भी बिल बना सकते हैं।",
    livePreviewTitle: "लाइव A4 बिल प्रीव्यू",
    livePreviewDesc: "मानक भारतीय जीएसटी फॉर्मेट (Rule 46) डायनामिक UPI QR कोड के साथ",
    stepGuideTitle: "बिल बनाना केवल 3 आसान स्टेप्स में",
    stepGuideSubtitle: "अकाउंटिंग की कोई जानकारी ज़रूरी नहीं। एकदम सरल और साफ।",
    step1Title: "1. अपनी जानकारी डालें",
    step1Desc: "अपना या फर्म का नाम और UPI ID लिखें। अगर जीएसटी नहीं है, तो 'बिना जीएसटी' चुनें।",
    step2Title: "2. ग्राहक की जानकारी",
    step2Desc: "ग्राहक का नाम लिखें और उनका राज्य चुनें ताकि टैक्स सही जुड़े।",
    step3Title: "3. सामान/सर्विस जोड़ें और डाउनलोड करें",
    step3Desc: "सामान का नाम, रेट लिखें और तुरंत PDF डाउनलोड करें या व्हाट्सएप पर शेयर करें।",
    faqTitle: "अक्सर पूछे जाने वाले सवाल",
    faqSubtitle: "जीएसटी बिल और UPI पेमेंट से जुड़ी हर ज़रूरी जानकारी",

    step1Seller: "1. आपकी जानकारी (दुकान / व्यवसाय)",
    step2Customer: "2. ग्राहक की जानकारी",
    step3Items: "3. सामान, सेवा और टैक्स",
    step1SellerHelper: "आपका नाम, पैसे लेने के लिए UPI ID और पता",
    step2CustomerHelper: "यह बिल किसके नाम पर बन रहा है? सही टैक्स के लिए राज्य चुनें",
    step3ItemsHelper: "बेचे गए सामान या दी गई सर्विस का नाम, दाम और जीएसटी दर",

    businessNameLabel: "आपका या फर्म का नाम *",
    businessNamePlaceholder: "उदा. शर्मा इलेक्ट्रॉनिक्स, राज ट्रेडर्स",
    businessModeLabel: "जीएसटी स्टेटस",
    modeRegular: "जीएसटी रजिस्टर्ड (Regular GST)",
    modeRegularHelp: "जिनके पास 15 अंकों का जीएसटी नंबर है और टैक्स वसूलते हैं",
    modeComposition: "कंपोजीशन स्कीम (Composition)",
    modeCompositionHelp: "कंपोजीशन व्यापारी जो बिल ऑफ सप्लाई (Bill of Supply) देते हैं",
    modeUnregistered: "बिना जीएसटी / छोटा व्यवसाय (No GST)",
    modeUnregisteredHelp: "जीएसटी नंबर नहीं है? साफ और सुंदर बिल बनाएं QR कोड के साथ",
    gstinLabel: "जीएसटी नंबर (GSTIN)",
    gstinPlaceholder: "उदा. 29ABCDE1234F1Z5 (15 अक्षर)",
    gstinOptionalNote: "यदि जीएसटी नंबर नहीं है, तो इसे खाली छोड़ दें",
    upiIdLabel: "पैसे पाने के लिए आपकी UPI ID *",
    upiIdPlaceholder: "उदा. 9876543210@paytm या name@okaxis",
    upiIdHelper: "ग्राहक इसी UPI ID पर QR कोड स्कैन करके पेमेंट करेंगे",
    stateLabel: "आपका राज्य *",
    selectState: "अपना राज्य चुनें",
    addressLabel: "पता (वैकल्पिक)",
    addressPlaceholder: "दुकान / ऑफिस का पता",
    cityLabel: "शहर",
    pincodeLabel: "पिन कोड",
    phoneLabel: "फ़ोन नंबर (वैकल्पिक)",
    emailLabel: "ईमेल (वैकल्पिक)",

    customerNameLabel: "ग्राहक का नाम *",
    customerNamePlaceholder: "उदा. राहुल वर्मा या एबीसी इंटरप्राइजेज",
    customerTypeLabel: "ग्राहक का प्रकार",
    customerIndividual: "आम ग्राहक (Individual / B2C)",
    customerBusiness: "व्यापारी (Business / B2B)",
    customerGstinLabel: "ग्राहक का जीएसटी नंबर (यदि हो)",
    customerStateLabel: "ग्राहक का राज्य (Place of Supply) *",
    sameStateNotice: "एक ही राज्य: CGST + SGST अपने आप जुड़ेगा",
    otherStateNotice: "दूसरा राज्य: IGST अपने आप जुड़ेगा",

    itemsHeading: "सामान या सेवाओं की सूची",
    itemsHelper: "जो सामान बेचा है या काम किया है उसे यहाँ जोड़ें",
    addItemBtn: "+ और सामान जोड़ें",
    itemDescriptionLabel: "सामान या सेवा का नाम *",
    itemDescriptionPlaceholder: "उदा. वेबसाइट डिज़ाइन, चावल 25 किलो, रिपेयरिंग",
    hsnLabel: "HSN / SAC कोड (वैकल्पिक)",
    hsnHelper: "नहीं पता तो खाली छोड़ सकते हैं",
    quantityLabel: "मात्रा (Qty)",
    rateLabel: "कीमत (₹)",
    gstRateLabel: "जीएसटी %",
    totalLabel: "कुल (₹)",
    remove: "हटाएं",

    subtotalLabel: "कुल मूल्य (Subtotal)",
    taxableAmountLabel: "टैक्सेबल अमाउंट",
    cgstLabel: "केंद्रीय टैक्स (CGST)",
    sgstLabel: "राज्य टैक्स (SGST)",
    igstLabel: "इंटीग्रेटेड टैक्स (IGST)",
    roundOffLabel: "राउंड ऑफ (Round Off)",
    totalPayableLabel: "कुल देय राशि (Total Amount)",
    balanceDueLabel: "बाकी राशि (QR कोड का मूल्य)",
    advanceReceivedLabel: "एडवांस मिला (₹)",

    invoiceIssuedSuccess: "बिल सफलतापूर्वक तैयार हो गया है! अब आप इसे डाउनलोड या शेयर कर सकते हैं।",
    scanToPayPrompt: "पेमेंट करने के लिए किसी भी UPI ऐप से यह QR कोड स्कैन करें",
    invoiceNumberLabel: "बिल नंबर",
    dateLabel: "तारीख",
    createAnotherInvoice: "+ दूसरा बिल बनाएं",
    backToInvoiceList: "सभी बिलों की सूची पर जाएं",
  },
};

const LANG_STORAGE_KEY = "invoicely_lang";
let inMemoryLang: Language = "en";

export function getSavedLanguage(): Language {
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved === "hi" || saved === "en") return saved;
    } catch {
      // ignore
    }
  }
  return inMemoryLang;
}

export function saveLanguage(lang: Language): void {
  inMemoryLang = lang;
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }
}
