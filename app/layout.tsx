import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Chat } from "@/components/Chat";
import { RouteGuard } from "@/components/RouteGuard";
import { Toaster } from "@/components/ui/toaster";

// "wdth" lets us use the same font in a wide style for headings.
const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
});

export const metadata: Metadata = {
  title: "Offerside: understand your college soccer offer",
  description:
    "See what an American college soccer scholarship really costs your family over four years.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${archivo.variable} min-h-screen font-sans antialiased`}>
        <div className="flex min-h-screen flex-col">
          <Header />
          <main className="flex-grow">
            <RouteGuard>{children}</RouteGuard>
          </main>
          <Footer />
        </div>
        <Chat />
        <Toaster />
      </body>
    </html>
  );
}
