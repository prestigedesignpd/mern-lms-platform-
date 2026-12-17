import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import arCommon from "@/i18n/locales/ar/common.json";
import enCommon from "@/i18n/locales/en/common.json";
import esCommon from "@/i18n/locales/es/common.json";
import frCommon from "@/i18n/locales/fr/common.json";

export type SupportedLanguage = "en" | "fr" | "es" | "ar";

export const SUPPORTED_LANGUAGES: {
  code: SupportedLanguage;
  shortLabel: string;
  nativeLabel: string;
  dir: "ltr" | "rtl";
}[] = [
  { code: "en", shortLabel: "EN", nativeLabel: "English", dir: "ltr" },
  { code: "fr", shortLabel: "FR", nativeLabel: "Français", dir: "ltr" },
  { code: "es", shortLabel: "ES", nativeLabel: "Español", dir: "ltr" },
  { code: "ar", shortLabel: "AR", nativeLabel: "العربية", dir: "rtl" },
];

export function applyDocumentDirection(languageCode: string) {
  const normalized = languageCode.split("-")[0] as SupportedLanguage;
  const meta =
    SUPPORTED_LANGUAGES.find((lang) => lang.code === normalized) ??
    SUPPORTED_LANGUAGES[0];

  if (typeof document !== "undefined") {
    document.documentElement.lang = meta.code;
    document.documentElement.dir = meta.dir;
  }
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { common: enCommon },
      fr: { common: frCommon },
      es: { common: esCommon },
      ar: { common: arCommon },
    },
    fallbackLng: "en",
    defaultNS: "common",
    ns: ["common"],
    supportedLngs: ["en", "fr", "es", "ar"],
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "lms_language",
    },
    interpolation: {
      escapeValue: false,
    },
  });

applyDocumentDirection(i18n.language || "en");
i18n.on("languageChanged", (lng) => {
  applyDocumentDirection(lng);
});

export default i18n;
