import type { Metadata } from "next";

import { CartProvider } from "@/components/CartProvider";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { getStoreData } from "@/lib/store";

import "./globals.css";

export const metadata: Metadata = {
  title: "JAX Pastries",
  description: "Weekly drop bakery storefront for cookies and cinnamon rolls."
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { settings } = await getStoreData();

  return (
    <html lang="en">
      <body>
        <CartProvider>
          <div className="site-frame">
            <SiteHeader />
            <main>{children}</main>
            <SiteFooter settings={settings} />
          </div>
        </CartProvider>
      </body>
    </html>
  );
}

