import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GrowEasy CSV Importer — AI-Powered CRM Lead Import",
  description:
    "Upload any CSV file and let AI intelligently map your data into GrowEasy CRM format. Supports Facebook leads, Google Ads exports, custom spreadsheets, and more.",
  keywords: ["GrowEasy", "CSV", "CRM", "AI", "lead import", "data mapping"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📊</text></svg>" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
