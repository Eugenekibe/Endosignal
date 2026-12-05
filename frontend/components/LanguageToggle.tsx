"use client";

import { useLanguage } from "../app/providers";

export default function LanguageToggle() {
  const { language, setLanguage } = useLanguage();
  return (
    <div className="flex rounded-full border border-rose-200 bg-white p-1 text-sm" aria-label="Language">
      <button type="button" onClick={() => setLanguage("en")} className={`rounded-full px-3 py-1 ${language === "en" ? "bg-plum text-white" : "text-plum"}`}>EN</button>
      <button type="button" onClick={() => setLanguage("sw")} className={`rounded-full px-3 py-1 ${language === "sw" ? "bg-plum text-white" : "text-plum"}`}>SW</button>
    </div>
  );
}
