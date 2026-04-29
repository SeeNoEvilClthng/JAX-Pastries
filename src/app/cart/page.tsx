import { CartPageClient } from "@/components/CartPageClient";
import { getStoreData } from "@/lib/store";

type CartPageProps = {
  searchParams: Promise<{
    canceled?: string;
  }>;
};

export default async function CartPage({ searchParams }: CartPageProps) {
  const { products, settings } = await getStoreData();
  const { canceled } = await searchParams;

  return <CartPageClient checkoutCancelled={canceled === "1"} products={products} settings={settings} />;
}
