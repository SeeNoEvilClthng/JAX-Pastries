import { WeeklyDropClient } from "@/components/WeeklyDropClient";
import { getStoreData } from "@/lib/store";

export default async function WeeklyDropPage() {
  const { products, settings } = await getStoreData();

  return <WeeklyDropClient products={products} settings={settings} />;
}

