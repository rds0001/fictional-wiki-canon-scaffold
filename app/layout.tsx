import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Fictional Wiki Canon Scaffold",
  description: "AI-generated fictional wikis with structured canon facts and conflict repair"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
