// A demo in the visitor's language: Playground's setSiteLanguage step, added last so it also translates every plugin
// the demo installs (Playground's own ?language= runs first and reaches WordPress alone).

/** A WordPress locale or language code from a link (es, es_MX, es-MX, de_DE_formal), or "browser"; US English is no change. */
const LANG = /^(browser|[a-z]{2,3}(_[A-Z]{2})?(_[a-z0-9]+)?)$/;

export function askedLanguage(value: string | null | undefined): string | null {
  const lang = (value ?? "").replace("-", "_");
  return LANG.test(lang) && !/^en(_US)?$/.test(lang) ? lang : null;
}

/** wordpress.org's list of the languages WordPress is translated into. */
export type CoreTranslations = { translations?: { language: string }[] } | null;

/**
 * The step that puts the demo into a language. Playground stops the whole demo on a language WordPress has no
 * translation for, so a code is checked against wordpress.org's list first; an unknown language, or no list, leaves
 * the demo in English. "browser" can't fail: Playground picks from the visitor's own languages, else English.
 */
export function languageStep(lang: string | null, list: CoreTranslations) {
  if (!lang) return null;
  const known = Array.isArray(list?.translations) ? list.translations : [];
  if (lang !== "browser" && !known.some((entry) => typeof entry?.language === "string" && (entry.language === lang || entry.language.startsWith(`${lang}_`)))) return null;
  return { step: "setSiteLanguage", language: lang, progress: { caption: "Translating the site" } };
}

/** wordpress.org's translations list (any site may read it). */
export const CORE_TRANSLATIONS_URL = "https://api.wordpress.org/translations/core/1.0/";
