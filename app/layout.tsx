import type { Metadata } from "next";
import { baseMetadata } from "@/lib/metadata";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Header } from "@/components/navbar/header";
import { Footer } from "@/components/footer";
import { SiteChrome } from "@/components/site/site-chrome";
import { ChatWidget } from "@/components/chatbot/ChatWidget";
import { JsonLd } from "@/components/json-ld";
import { getSiteStructuredData } from "@/lib/structured-data";
import { PremiumProvider } from "@/components/premium/PremiumProvider";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";

export const metadata: Metadata = {
  ...baseMetadata,
  title: {
    default: "SEU CampusMate - Academic Companion for Southeast University",
    template: "%s | SEU CampusMate",
  },
  description:
    "Track attendance, calculate CGPA, manage routines, and stay connected with your SEU community. Everything you need for academic success.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable}`}
      style={
        {
          "--font-sans": GeistSans.style.fontFamily,
          "--font-geist-sans": GeistSans.style.fontFamily,
          "--font-geist-mono": GeistMono.style.fontFamily,
        } as Record<string, string>
      }
    >
      <head />
      <body
        className="antialiased"
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider>
            <PremiumProvider>
              <SiteChrome
                jsonLd={<JsonLd nodes={getSiteStructuredData()} />}
                header={<Header />}
                footer={<Footer />}
                chat={<ChatWidget />}
              >
                {children}
              </SiteChrome>
              <Toaster richColors position="top-right" />
            </PremiumProvider>
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
