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
  title: "Monster x OXXO - Promoción",
  description: "¡Participa en la promoción de Monster x OXXO y gana increíbles premios!",
  // AGREGAMOS EL ICONO AQUÍ
  icons: {
    icon: "/monstericon.png",
    // Opcional: puedes agregar el apple-touch-icon si lo deseas
    apple: "/monstericon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}