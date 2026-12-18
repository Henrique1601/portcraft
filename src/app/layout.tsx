import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "PortCraft — Construtor de Portfólio via GitHub",
  description:
    "Transforme qualquer perfil do GitHub em um portfólio técnico limpo e orientado a impacto. Leia READMEs, edite ao vivo e exporte HTML/ZIP em 1 clique.",
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
  openGraph: {
    title: "PortCraft — Construtor de Portfólio via GitHub",
    description:
      "Conecte seu @username do GitHub, gere descrições de impacto e exporte seu portfólio estático em 1 clique.",
    type: "website",
    images: [{ url: "/og-image.svg", width: 1200, height: 630, alt: "PortCraft" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "PortCraft — Construtor de Portfólio via GitHub",
    description:
      "Transforme seus repositórios do GitHub em um portfólio técnico pronto para recrutadores.",
    images: ["/og-image.svg"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#090B10] text-zinc-100 selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
      </body>
    </html>
  );
}
