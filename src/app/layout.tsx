import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { GameProvider } from "@/lib/game/store";

export const metadata: Metadata = {
  title: "CASEFILE — Efterforskningssystem",
  description: "Interaktiv kriminalefterforskning. Pre-alpha.",
};

export const viewport: Viewport = { themeColor: "#08090b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="da">
      <body className="min-h-screen font-sans">
        <GameProvider>{children}</GameProvider>
      </body>
    </html>
  );
}
