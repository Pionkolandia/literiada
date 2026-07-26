import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://literiada.vercel.app"),
  title: "Literiada — gra słowna dla klasy i rodziny",
  description:
    "Jedna litera, pięć kategorii i czas start. Inteligentna gra słowna dla dzieci, dorosłych, klas i rodzin.",
  openGraph: {
    title: "Literiada",
    description: "Jedna litera. Pięć kategorii. Czas start!",
    type: "website",
    locale: "pl_PL",
    images: [{ url: "/og.png", width: 1731, height: 909, alt: "Literiada — gra słowna" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Literiada",
    description: "Jedna litera. Pięć kategorii. Czas start!",
    images: ["/og.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
