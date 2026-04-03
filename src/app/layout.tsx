import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PetroHub — Gas & Petroleum Knowledge Platform",
    template: "%s | PetroHub",
  },
  description:
    "The StackOverflow for Gas & Petroleum professionals. Ask questions, share solutions, and get AI-powered answers on upstream, midstream, downstream, and HSE topics.",
  keywords: [
    "petroleum engineering",
    "oil and gas",
    "upstream",
    "midstream",
    "downstream",
    "HSE",
    "knowledge platform",
    "community Q&A",
  ],
  authors: [{ name: "PetroHub Team" }],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://petrohub.io",
    siteName: "PetroHub",
    title: "PetroHub — Gas & Petroleum Knowledge Platform",
    description:
      "Community-driven Q&A for Gas & Petroleum professionals, enhanced by AI.",
  },
  twitter: {
    card: "summary_large_image",
    title: "PetroHub — Gas & Petroleum Knowledge Platform",
    description:
      "Community-driven Q&A for Gas & Petroleum professionals, enhanced by AI.",
  },
};

import { Providers } from "@/components/providers";

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col antialiased bg-background text-foreground" suppressHydrationWarning>
        <Providers>
          <Header />
          <div className="flex flex-1 w-full">
            {children}
          </div>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
