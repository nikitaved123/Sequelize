import { Manrope, Newsreader } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin", "cyrillic"],
});

export const metadata = {
  title: "Городской вестник",
  description: "Новостная лента: рубрики и материалы на Sequelize.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru" className={`${manrope.variable} ${newsreader.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
