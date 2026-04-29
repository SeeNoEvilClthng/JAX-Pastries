import { NextResponse } from "next/server";

import { createOrder } from "@/lib/store";
import type { CartItem } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      phone?: string;
      fulfillmentType?: "pickup" | "delivery";
      fulfillmentDetails?: string;
      notes?: string;
      paymentMethod?: "payAtPickup" | "cardApplePay" | "cashApp";
      items?: CartItem[];
    };

    if (!body.customerName || !body.phone || !body.fulfillmentType || !body.fulfillmentDetails || !body.paymentMethod) {
      return NextResponse.json({ error: "Please complete the checkout form before placing the order." }, { status: 400 });
    }

    if (body.paymentMethod !== "payAtPickup") {
      return NextResponse.json({ error: "Online payments must go through Stripe checkout." }, { status: 400 });
    }

    const order = await createOrder({
      customerName: body.customerName,
      phone: body.phone,
      fulfillmentType: body.fulfillmentType,
      fulfillmentDetails: body.fulfillmentDetails,
      notes: body.notes || "",
      paymentMethod: body.paymentMethod,
      items: body.items || []
    });

    return NextResponse.json({ ok: true, orderId: order.id });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to place order right now." },
      { status: 400 }
    );
  }
}
