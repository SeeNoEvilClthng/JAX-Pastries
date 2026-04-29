import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { isAdminSession } from "@/lib/auth";
import { getStoreData, saveProducts } from "@/lib/store";
import type { Product } from "@/lib/types";

async function assertAdmin() {
  const cookieStore = await cookies();
  const loggedIn = isAdminSession(cookieStore.get("jax_admin_session")?.value);

  if (!loggedIn) {
    throw new Error("Unauthorized");
  }
}

export async function GET() {
  try {
    await assertAdmin();
    const store = await getStoreData();
    return NextResponse.json(store.products);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}

export async function PUT(request: Request) {
  try {
    await assertAdmin();
    const payload = (await request.json()) as Product[];
    await saveProducts(payload);
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to save products." },
      { status: 400 }
    );
  }
}

