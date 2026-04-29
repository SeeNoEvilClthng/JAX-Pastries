import { cookies } from "next/headers";

import { AdminClient } from "@/components/AdminClient";
import { isAdminSession } from "@/lib/auth";
import { getOrders, getStoreData } from "@/lib/store";

export default async function AdminPage() {
  const cookieStore = await cookies();
  const loggedIn = isAdminSession(cookieStore.get("jax_admin_session")?.value);

  if (!loggedIn) {
    return <AdminClient initialLoggedIn={false} initialOrders={[]} initialProducts={[]} initialSettings={null} />;
  }

  const { products, settings } = await getStoreData();
  const orders = await getOrders();

  return (
    <AdminClient
      initialLoggedIn
      initialOrders={orders}
      initialProducts={products}
      initialSettings={settings}
    />
  );
}

