import type { Metadata } from "next";
import { Red_Hat_Text, Radio_Canada_Big, Source_Code_Pro, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { LangProvider } from "@/lib/i18n/client";
import { getLang } from "@/lib/i18n/server";

const redHat = Red_Hat_Text({ subsets: ["latin"], variable: "--font-red-hat" });
const radio = Radio_Canada_Big({ subsets: ["latin"], variable: "--font-radio-canada" });
const sourceCode = Source_Code_Pro({ subsets: ["latin"], variable: "--font-source-code" });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--font-urdu" });

export const instant = false;

export const metadata: Metadata = {
  title: "Remindly",
  description: "Remindly: A Smart Reminder and Expiry Alert Platform",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const lang = await getLang();
  return (
    <html
      lang={lang}
      dir={lang === "ur" ? "rtl" : "ltr"}
      className={`${redHat.variable} ${radio.variable} ${sourceCode.variable} ${naskh.variable}`}
    >
      <body className="min-h-screen antialiased">
        <LangProvider lang={lang}>{children}</LangProvider>
      </body>
    </html>
  );
}
