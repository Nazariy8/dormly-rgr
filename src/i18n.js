import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

import translationUK from "./locales/uk.json";
import translationEN from "./locales/en.json";

const resources = {
  uk: {
    translation: translationUK,
  },
  en: {
    translation: translationEN,
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem("i18nextLng") || "uk",
    fallbackLng: "uk",
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
    },
    interpolation: {
      escapeValue: false,
    },
  });

const syncHtmlLang = (lng) => {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lng?.startsWith("en") ? "en" : "uk";
  }
};

syncHtmlLang(i18n.language);
i18n.on("languageChanged", syncHtmlLang);

export default i18n;
