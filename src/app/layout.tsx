import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GridShift — Clean-Energy Microgrid & Carbon Dispatch Simulator",
  description:
    "Interactive 24-hour solar, wind, and battery microgrid physics simulator comparing naive vs. carbon-aware peak-shaving dispatch."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#070b12] font-sans text-slate-100 antialiased">
        {children}
      </body>
    </html>
  );
}
