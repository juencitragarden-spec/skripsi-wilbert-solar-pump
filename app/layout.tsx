import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Solar Pump Monitor",
  description: "Monitoring and control dashboard for solar pump system",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="id"><body>{children}</body></html>;
}
