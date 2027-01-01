import { cookies } from "next/headers";
import { LANG_COOKIE, translate, type Key, type Lang, type Vars } from "@/lib/i18n";

export async function getLang(): Promise<Lang> {
  const v = (await cookies()).get(LANG_COOKIE)?.value;
  return v === "ur" ? "ur" : "en";
}

export async function getT() {
  const lang = await getLang();
  const t = (key: Key, vars?: Vars) => translate(lang, key, vars);
  return { lang, t };
}
