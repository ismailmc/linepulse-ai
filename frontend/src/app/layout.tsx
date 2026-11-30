import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "LinePulse AI — Autonomous CNC Predictive Maintenance & Schedule Recovery",
  description:
    "2036 Spatial Ceramic Industrial OS. Predict CNC tool wear drift, auto-reroute batches in <150ms with Google OR-Tools CP-SAT, and generate IATF 16949 8D audit dossiers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#F4F6FA] text-[#0F172A] font-sans text-[17px] leading-[1.65] selection:bg-[#D1FAE5] selection:text-[#065F46]">
        {children}
      </body>
    </html>
  );
}
