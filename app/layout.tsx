import { Plus_Jakarta_Sans } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
import ChristmasThemeOverlay from "@/components/common/ChristmasThemeOverlay";
import PageScrollbar from "@/components/common/PageScrollbar";
import "./globals.css";
import React from "react";
import type { Metadata, Viewport } from "next";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
});

export const viewport: Viewport = {
  themeColor: "#ffffff",
  colorScheme: "light",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://www.fixvil.com"),
  icons: {
    icon: { url: "/logo/fixvil-icon.png", type: "image/png" },
  },
  title: {
    default: "Fixvil - WhatsApp & Instagram Automation Platform",
    template: "%s | Fixvil",
  },
  description:
    "Fixvil provides WhatsApp Business API automation, Instagram DM automation, AI chatbots, team inbox, and booking workflows for growing businesses.",
  keywords: [
    "Fixvil",
    "WhatsApp Automation",
    "WhatsApp Business API",
    "Instagram Automation",
    "AI Chatbot",
    "Customer Support Automation",
    "Booking Automation",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.fixvil.com",
    siteName: "Fixvil",
    title: "Fixvil - WhatsApp & Instagram Automation Platform",
    description:
      "Transform customer conversations into scalable revenue with Fixvil's WhatsApp Business API and Instagram automation.",
    images: [
      {
        url: "/logo/Logo.png",
        width: 512,
        height: 512,
        alt: "Fixvil Logo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Fixvil - WhatsApp & Instagram Automation Platform",
    description:
      "Transform customer conversations into scalable revenue with Fixvil's WhatsApp Business API and Instagram automation.",
    images: ["/logo/Logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  other: {
    "color-scheme": "light",
    "darkreader-lock": "true",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="light" style={{ colorScheme: "light" }} data-scroll-behavior="smooth">
      <head>
        <meta name="color-scheme" content="light" />
        <meta name="darkreader-lock" content="true" />
      </head>
      <body
        className={`bg-gray-50 text-gray-900 ${plusJakartaSans.variable} font-sans`}
        style={{ colorScheme: "light" }}
      >
        <AuthProvider>
          <ChristmasThemeOverlay />
          {children}
        </AuthProvider>
        <PageScrollbar />
      </body>
    </html>
  );
}
