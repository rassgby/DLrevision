import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import "katex/dist/katex.min.css";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";

const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-grotesk", display: "swap" });
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], weight: ["500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Deep learning pas à pas", template: "%s · Deep learning pas à pas" },
  description:
    "Cours interactif de deep learning en français : sept séances et une quarantaine de leçons pas à pas, du perceptron aux réseaux profonds, à l’optimisation, à la régularisation et à la conduite de projet. Schémas animés, défis en QCM et bac à sable de descente de gradient.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f2eee6" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${grotesk.variable} ${inter.variable} ${mono.variable}`}>
      <body>
        <SiteHeader />
        {children}
        <footer className="foot">Made by <strong>rassgby</strong></footer>
      </body>
    </html>
  );
}
