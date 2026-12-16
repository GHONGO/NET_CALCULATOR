import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kenyan Net Pay Calculator",
  description:
    "Estimate Kenyan take-home pay with current statutory deductions and workplace-specific contributions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-KE">
      <body>{children}</body>
    </html>
  );
}
