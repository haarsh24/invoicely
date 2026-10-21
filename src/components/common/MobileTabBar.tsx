import React from "react";
import { FileText, PlusCircle, Bookmark, Settings } from "lucide-react";
import { type Language, translations } from "../../lib/i18n";

interface Props {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onNewInvoice: () => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  lang: Language;
  setLang: (lang: Language) => void;
}

export const MobileTabBar: React.FC<Props> = ({
  activeTab,
  setActiveTab,
  onNewInvoice,
  darkMode,
  setDarkMode,
  lang,
  setLang,
}) => {
  const t = translations[lang];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#FAF8F5]/95 dark:bg-[#0F1011]/95 backdrop-blur-lg border-t border-[#E4E4E7] dark:border-[#27272A] px-2 py-2 flex items-center justify-around transition-colors">
      <button
        onClick={() => setActiveTab("invoices")}
        className={`flex flex-col items-center py-1 px-2 rounded-xl text-xs transition-colors cursor-pointer ${
          activeTab === "invoices"
            ? "text-[#2E6B57] dark:text-[#52B788] font-semibold"
            : "text-[#71717A] dark:text-[#A1A1AA] font-medium"
        }`}
      >
        <FileText className="w-5 h-5 mb-0.5" />
        <span>{lang === "hi" ? "बिल" : "Invoices"}</span>
      </button>

      <button
        onClick={onNewInvoice}
        className="flex flex-col items-center py-1 px-2.5 rounded-xl text-xs font-semibold text-[#2E6B57] dark:text-[#52B788] cursor-pointer"
      >
        <PlusCircle className="w-6 h-6 mb-0.5 fill-[#2E6B57]/15 dark:fill-[#52B788]/20" />
        <span>{lang === "hi" ? "नया बिल" : "New"}</span>
      </button>

      <button
        onClick={() => setActiveTab("library")}
        className={`flex flex-col items-center py-1 px-2 rounded-xl text-xs transition-colors cursor-pointer ${
          activeTab === "library"
            ? "text-[#2E6B57] dark:text-[#52B788] font-semibold"
            : "text-[#71717A] dark:text-[#A1A1AA] font-medium"
        }`}
      >
        <Bookmark className="w-5 h-5 mb-0.5" />
        <span>{lang === "hi" ? "ग्राहक/सामान" : "Library"}</span>
      </button>

      <button
        onClick={() => setActiveTab("settings")}
        className={`flex flex-col items-center py-1 px-2 rounded-xl text-xs transition-colors cursor-pointer ${
          activeTab === "settings"
            ? "text-[#2E6B57] dark:text-[#52B788] font-semibold"
            : "text-[#71717A] dark:text-[#A1A1AA] font-medium"
        }`}
      >
        <Settings className="w-5 h-5 mb-0.5" />
        <span>{lang === "hi" ? "सेटिंग्स" : "Settings"}</span>
      </button>

      <div className="flex flex-col items-center justify-center py-1 px-1">
        <div
          role="group"
          aria-label="Language selection"
          className="flex items-center rounded-full border border-[#E4E4E7] dark:border-[#27272A] bg-white dark:bg-[#18191B] p-0.5 text-[11px] font-semibold shadow-2xs"
        >
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
              lang === "en"
                ? "bg-[#2E6B57] text-white dark:bg-[#52B788] dark:text-[#0F1011] font-bold"
                : "text-[#71717A] dark:text-[#A1A1AA]"
            }`}
            aria-pressed={lang === "en"}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("hi")}
            className={`px-2 py-0.5 rounded-full transition-all cursor-pointer ${
              lang === "hi"
                ? "bg-[#2E6B57] text-white dark:bg-[#52B788] dark:text-[#0F1011] font-bold"
                : "text-[#71717A] dark:text-[#A1A1AA]"
            }`}
            aria-pressed={lang === "hi"}
          >
            हिन्दी
          </button>
        </div>
      </div>
    </nav>
  );
};
