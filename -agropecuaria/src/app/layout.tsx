// ARCHIVO: src/app/layout.tsx

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext"; // <-- IMPORTAMOS EL PROVEEDOR

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "App Agropecuaria",
  description: "Gestión de Órdenes de Trabajo",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className={inter.className}>
        {/* Envolvemos todo con el AuthProvider */}
        <AuthProvider>
          <main className="min-h-screen">
            {children}
          </main>
        </AuthProvider>
      </body>
    </html>
  );
}
