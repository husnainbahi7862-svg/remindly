import type { Metadata } from "next";
import { Red_Hat_Text, Radio_Canada_Big, Source_Code_Pro } from "next/font/google";
import "./globals.css";

const redHat = Red_Hat_Text({ subsets: ["latin"], variable: "--font-red-hat" });
const radio = Radio_Canada_Big({ subsets: ["latin"], variable: "--font-radio-canada" });
const sourceCode = Source_Code_Pro({ subsets: ["latin"], variable: "--font-source-code" });

export const metadata: Metadata = {
  title: "Remindly",
  description: "Remindly: A Smart Reminder and Expiry Alert Platform",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${redHat.variable} ${radio.variable} ${sourceCode.variable}`}
    >
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}