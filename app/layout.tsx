import { Plus_Jakarta_Sans } from "next/font/google";
import AuthProvider from "@/components/AuthProvider";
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
  title: "Fixvil - WhatsApp Automation Platform",
  description:
    "Fixvil provides WhatsApp automation, AI solutions, customer engagement tools, and workflow automation services for businesses.",
  keywords: [
    "Fixvil",
    "WhatsApp Automation",
    "AI Solutions",
    "WhatsApp Business API",
    "Customer Support Automation",
  ],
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
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
