import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Space_Grotesk } from "next/font/google";
import "./globals.css";

const heading = Space_Grotesk({
  subsets: ["latin", "latin-ext"],
  variable: "--font-heading",
  display: "swap",
});

const body = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext"],
  variable: "--font-body",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RoboBala — Bakıda uşaqlar üçün robototexnika və STEM akademiyası (7–14 yaş)",
  description:
    "RoboBala: 7–14 yaşlı uşaqlar üçün Arduino, robototexnika, kodlaşdırma və süni intellekt kursları. Əyani (Bakı) və online dərslər, kiçik qruplar, pulsuz sınaq dərsi.",
  openGraph: {
    title: "RoboBala — Oyuncaq yox, öz robotunu qur!",
    description: "Bakıda 7–14 yaşlı uşaqlar üçün robototexnika və STEM akademiyası.",
    locale: "az_AZ",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0F172A",
  width: "device-width",
  initialScale: 1,
};

const NOSCRIPT_STYLE = "<style>.domino-item{opacity:1!important;transform:none!important}</style>";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="az" className={`${heading.variable} ${body.variable}`}>
      <head>
        <noscript dangerouslySetInnerHTML={{ __html: NOSCRIPT_STYLE }} />
      </head>
      <body className="font-body">{children}</body>
    </html>
  );
}
