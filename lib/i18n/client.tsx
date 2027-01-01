"use client";

import { createContext, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Languages } from "lucide-react";
import { LANG_COOKIE, translate, type Lang, type TFn } from "@/lib/i18n";

type Ctx = { lang: Lang; t: TFn };

const LangContext = createContext<Ctx>({
  lang: "en",
  t: (key, vars) => translate("en", key, vars),
});

export function LangProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const value = useMemo<Ctx>(() => ({ lang, t: (key, vars) => translate(lang, key, vars) }), [lang]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export function useT() {
  return useContext(LangContext);
}

export function LangToggle() {
  const { lang, t } = useT();
  const router = useRouter();

  function switchLang() {
    const next: Lang = lang === "ur" ? "en" : "ur";
    document.cookie = `${LANG_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <button
      onClick={switchLang}
      className="flex items-center gap-1.5 rounded-lg border border-outline-variant px-3 py-1.5 text-sm transition-colors hover:bg-surface-low"
    >
      <Languages size={16} />
      {t("lang.switch")}
    </button>
  );
}
