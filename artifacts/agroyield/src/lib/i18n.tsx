import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { storage } from "./storage";

// Using simple dynamic imports for locales
import en from "../locales/en.json";
import hi from "../locales/hi.json";
import ta from "../locales/ta.json";
import te from "../locales/te.json";

const translations: Record<string, any> = { en, hi, ta, te };

interface I18nContextType {
  lang: string;
  setLang: (lang: string) => void;
  t: (key: string) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<string>(storage.getLang());

  useEffect(() => {
    storage.setLang(lang);
  }, [lang]);

  const t = (key: string): string => {
    const keys = key.split(".");
    let value = translations[lang];
    for (const k of keys) {
      if (value && typeof value === "object" && k in value) {
        value = value[k];
      } else {
        // Fallback to English if not found
        let enValue = translations["en"];
        for (const enK of keys) {
           if (enValue && typeof enValue === "object" && enK in enValue) {
             enValue = enValue[enK];
           } else {
             return key;
           }
        }
        return typeof enValue === "string" ? enValue : key;
      }
    }
    return typeof value === "string" ? value : key;
  };

  const setLang = (newLang: string) => {
    if (["en", "hi", "ta", "te"].includes(newLang)) {
      setLangState(newLang);
    }
  };

  return (
    <I18nContext.Provider value={{ lang, setLang, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useT() {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error("useT must be used within LanguageProvider");
  }
  return context;
}
