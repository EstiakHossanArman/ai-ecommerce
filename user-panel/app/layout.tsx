import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import "./user-prototype.css";
import "./polish.css";
import Header from "./components/header";
import Footer from "./components/footer";

export const metadata: Metadata = {
  title: "ShopMart | User Panel",
  description: "ShopMart ecommerce customer experience",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Suspense fallback={<header className="header" aria-hidden="true" />}>
          <Header />
        </Suspense>
        <div className="site-content">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
