"use client";

import { useEffect } from "react";
import Link from "next/link";

import { useCart } from "@/components/CartProvider";
import type { OrderRecord } from "@/lib/types";

export function CheckoutSuccessClient({ order }: { order: OrderRecord }) {
  const { clearCart } = useCart();

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <div className="shell success-layout">
      <section className="success-card">
        <p className="eyebrow">Payment Complete</p>
        <h1>Order confirmed</h1>
        <p>Your payment went through and your weekly drop order is locked in.</p>
        <div className="success-grid">
          <div>
            <strong>Order number</strong>
            <p>{order.id}</p>
          </div>
          <div>
            <strong>Total</strong>
            <p>${order.total.toFixed(2)}</p>
          </div>
          <div>
            <strong>Customer</strong>
            <p>{order.customerName}</p>
          </div>
          <div>
            <strong>Phone</strong>
            <p>{order.phone}</p>
          </div>
        </div>
        <p>{order.fulfillmentDetails}</p>
        <div className="hero-actions">
          <Link className="button-primary" href="/weekly-drop">
            Back to weekly drop
          </Link>
          <Link className="button-secondary" href="/">
            Return home
          </Link>
        </div>
      </section>
    </div>
  );
}
