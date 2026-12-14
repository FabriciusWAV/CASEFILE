import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { GameProvider } from "@/lib/game/store";
import { AuthProvider } from "@/lib/cloud/AuthProvider";
import { CloudSync } from "@/lib/cloud/CloudSync";
import { ErrorReporter } from "@/lib/cloud/ErrorReporter";
import { Telemetry } from "@/lib/cloud/Telemetry";

export const metadata: Metadata = {
  title: "CASEFILE — Efterforskningssystem",
  description: "Interaktiv kriminalefterforskning i browseren – alene eller som hold. Alpha.",
};

export const viewport: Viewport = { themeColor: "#08090b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="da">
      <body className="min-h-screen font-sans">
        <ErrorReporter />
        <AuthProvider>
          <GameProvider>
            <Telemetry />
            <CloudSync>{children}</CloudSync>
          </GameProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
