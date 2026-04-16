import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "ZD Legal Services | Compliance y Debida Diligencia en Panamá",
    template: "%s | ZD Legal Services",
  },
  description:
    "ZD Legal Services - Plataforma líder en debida diligencia, compliance, reportería UAF y gestión de riesgo en Panamá. Soluciones legales de prevención de blanqueo de capitales.",
  keywords: [
    "debida diligencia Panamá",
    "compliance Panamá",
    "UAF Panamá",
    "prevención blanqueo capitales",
    "matriz de riesgo",
    "KYC Panamá",
    "sujeto obligado",
    "ZD Legal Services",
    "servicios legales Panamá",
    "reporte operación sospechosa",
  ],
  authors: [{ name: "ZD Legal Services" }],
  openGraph: {
    type: "website",
    locale: "es_PA",
    url: "https://zdlegalservices.com",
    siteName: "ZD Legal Services",
    title: "ZD Legal Services | Compliance y Debida Diligencia en Panamá",
    description:
      "Plataforma integral de debida diligencia, compliance y reportería UAF para sujetos obligados en Panamá.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ZD Legal Services | Compliance y Debida Diligencia",
    description:
      "Plataforma integral de compliance y debida diligencia en Panamá.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className={`${inter.className} h-full antialiased`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LegalService",
              name: "ZD Legal Services",
              description:
                "Servicios de compliance, debida diligencia y reportería UAF en Panamá",
              areaServed: "PA",
              serviceType: [
                "Debida Diligencia",
                "Compliance",
                "Reportería UAF",
                "Gestión de Riesgo",
              ],
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <SessionProvider>{children}</SessionProvider>
      </body>
    </html>
  );
}
