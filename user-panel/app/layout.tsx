import type { Metadata } from "next";
import { Suspense } from "react";
import "./tailwind.css";
import Header from "./components/header";
import Footer from "./components/footer";
import { Toaster } from "@/components/ui/sonner";

export const metadata: Metadata = {
  title: "NextMerce",
  description: "NextMerce ecommerce customer experience",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen flex-col">
        <Suspense fallback={<header className="h-16 border-b" aria-hidden="true" />}>
          <Header />
        </Suspense>
        <div className="flex-1">{children}</div>
        <Footer />
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
