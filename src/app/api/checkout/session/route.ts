import { NextResponse } from "next/server";

import { createCheckoutDraft, getStoreData } from "@/lib/store";
import { getSiteUrl, getStripeServer } from "@/lib/stripe";
import type { CartItem } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      phone?: string;
      fulfillmentType?: "pickup" | "delivery";
      fulfillmentDetails?: string;
      notes?: string;
      paymentMethod?: "cardApplePay" | "cashApp";
      items?: CartItem[];
    };

    if (!body.customerName || !body.phone || !body.fulfillmentType || !body.fulfillmentDetails || !body.paymentMethod) {
      return NextResponse.json({ error: "Please complete the checkout form before paying." }, { status: 400 });
    }

    if (!body.items?.length) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const stripe = getStripeServer();
    const store = await getStoreData();

    if (!store.settings.orderingOpen) {
      return NextResponse.json({ error: "Ordering is currently closed." }, { status: 400 });
    }

    if (!store.settings.paymentMethods[body.paymentMethod]) {
      return NextResponse.json({ error: "That payment method is not currently enabled." }, { status: 400 });
    }

    const lineItems = body.items.map((item) => {
      const product = store.products.find((entry) => entry.id === item.productId);

      if (!product) {
        throw new Error("One of the selected products no longer exists.");
      }

      if (product.soldOut || product.inventory <= 0 || product.inventory < item.quantity) {
        throw new Error(`${product.name} no longer has enough inventory available.`);
      }

      return {
        price_data: {
          currency: "usd",
          product_data: {
            name: product.name,
            description: product.description
          },
          unit_amount: Math.round(product.price * 100)
        },
        quantity: item.quantity
      };
    });

    const paymentMethodTypes: Array<"card" | "cashapp"> = body.paymentMethod === "cashApp" ? ["cashapp"] : ["card"];
    const siteUrl = getSiteUrl(new URL(request.url).origin);
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      line_items: lineItems,
      payment_method_types: paymentMethodTypes,
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/cart?canceled=1`,
      phone_number_collection: {
        enabled: true
      },
      customer_creation: "always",
      metadata: {
        brand: "JAX Pastries",
        fulfillmentType: body.fulfillmentType,
        paymentMethod: body.paymentMethod
      }
    });

    await createCheckoutDraft({
      sessionId: session.id,
      createdAt: new Date().toISOString(),
      customerName: body.customerName,
      phone: body.phone,
      fulfillmentType: body.fulfillmentType,
      fulfillmentDetails: body.fulfillmentDetails,
      notes: body.notes || "",
      paymentMethod: body.paymentMethod,
      items: body.items
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to start Stripe checkout." },
      { status: 400 }
    );
  }
}
