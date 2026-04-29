"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";

import { QuantityPicker } from "@/components/QuantityPicker";
import { useCart } from "@/components/CartProvider";
import type { PaymentMethodKey, Product, SiteSettings } from "@/lib/types";

type CartPageClientProps = {
  products: Product[];
  settings: SiteSettings;
  checkoutCancelled: boolean;
};

export function CartPageClient({ products, settings, checkoutCancelled }: CartPageClientProps) {
  const { items, updateQuantity, removeItem, clearCart } = useCart();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [form, setForm] = useState<{
    customerName: string;
    phone: string;
    fulfillmentType: "pickup" | "delivery";
    fulfillmentDetails: string;
    notes: string;
    paymentMethod: PaymentMethodKey;
  }>({
    customerName: "",
    phone: "",
    fulfillmentType: "pickup",
    fulfillmentDetails: "",
    notes: "",
    paymentMethod: settings.paymentMethods.payAtPickup
      ? "payAtPickup"
      : settings.paymentMethods.cashApp
        ? "cashApp"
        : "cardApplePay"
  });

  const lineItems = useMemo(() => {
    return items
      .map((item) => {
        const product = products.find((entry) => entry.id === item.productId);

        if (!product) {
          return null;
        }

        return {
          ...product,
          quantity: item.quantity,
          subtotal: product.price * item.quantity
        };
      })
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [items, products]);

  const total = lineItems.reduce((sum, item) => sum + item.subtotal, 0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setIsSubmitting(true);

    try {
      const endpoint = form.paymentMethod === "payAtPickup" ? "/api/orders" : "/api/checkout/session";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          items
        })
      });

      const payload = (await response.json()) as { error?: string; orderId?: string; url?: string };

      if (!response.ok) {
        throw new Error(payload.error || "Unable to place order.");
      }

      if (payload.url) {
        window.location.assign(payload.url);
        return;
      }

      clearCart();
      setSuccess(`Order placed successfully. Confirmation number: ${payload.orderId}`);
      setForm({
        customerName: "",
        phone: "",
        fulfillmentType: "pickup",
        fulfillmentDetails: "",
        notes: "",
        paymentMethod: form.paymentMethod
      });
    } catch (submissionError) {
      setError(submissionError instanceof Error ? submissionError.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function paymentLabel(method: PaymentMethodKey) {
    if (method === "payAtPickup") {
      return "Place order";
    }

    if (method === "cashApp") {
      return "Continue to Cash App checkout";
    }

    return "Continue to secure Stripe checkout";
  }

  return (
    <div className="shell cart-layout">
      <section className="cart-panel">
        <p className="eyebrow">Cart</p>
        <h1>Review your order</h1>
        {!lineItems.length ? (
          <div className="empty-state">
            <p>Your cart is empty right now.</p>
            <Link className="button-primary" href="/weekly-drop">
              Shop the weekly drop
            </Link>
          </div>
        ) : (
          <div className="cart-list">
            {lineItems.map((item) => (
              <article className="cart-item" key={item.id}>
                <div>
                  <h2>{item.name}</h2>
                  <p>${item.price.toFixed(2)} each</p>
                </div>
                <div className="cart-item-actions">
                  <QuantityPicker
                    max={Math.max(1, item.inventory)}
                    onChange={(quantity) => updateQuantity(item.id, quantity)}
                    value={item.quantity}
                  />
                  <strong>${item.subtotal.toFixed(2)}</strong>
                  <button className="text-button" type="button" onClick={() => removeItem(item.id)}>
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <aside className="checkout-panel">
        <div className="checkout-summary">
          <p className="eyebrow">Checkout</p>
          <h2>Total: ${total.toFixed(2)}</h2>
          <p>{settings.pickupWindow}</p>
          <p>{settings.pickupLocation}</p>
        </div>

        <form className="checkout-form" onSubmit={handleSubmit}>
          {checkoutCancelled ? <p className="form-error">Stripe checkout was canceled. Your cart is still here.</p> : null}

          <label>
            Name
            <input
              required
              value={form.customerName}
              onChange={(event) => setForm((current) => ({ ...current, customerName: event.target.value }))}
            />
          </label>

          <label>
            Phone
            <input required value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} />
          </label>

          <label>
            Pickup or delivery
            <select
              value={form.fulfillmentType}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  fulfillmentType: event.target.value as "pickup" | "delivery"
                }))
              }
            >
              <option value="pickup">Pickup</option>
              <option value="delivery">Delivery</option>
            </select>
          </label>

          <label>
            Pickup or delivery details
            <textarea
              required
              placeholder="Pickup preferences, address, or best delivery notes"
              rows={4}
              value={form.fulfillmentDetails}
              onChange={(event) => setForm((current) => ({ ...current, fulfillmentDetails: event.target.value }))}
            />
          </label>

          <fieldset>
            <legend>Payment</legend>
            <label className="radio-row">
              <input
                checked={form.paymentMethod === "payAtPickup"}
                disabled={!settings.paymentMethods.payAtPickup}
                name="paymentMethod"
                type="radio"
                onChange={() => setForm((current) => ({ ...current, paymentMethod: "payAtPickup" }))}
              />
              Pay at pickup
            </label>
            <label className="radio-row">
              <input
                checked={form.paymentMethod === "cardApplePay"}
                disabled={!settings.paymentMethods.cardApplePay}
                name="paymentMethod"
                type="radio"
                onChange={() => setForm((current) => ({ ...current, paymentMethod: "cardApplePay" }))}
              />
              Card / Apple Pay {!settings.paymentMethods.cardApplePay ? "(currently off)" : "(powered by Stripe)"}
            </label>
            <label className="radio-row">
              <input
                checked={form.paymentMethod === "cashApp"}
                disabled={!settings.paymentMethods.cashApp}
                name="paymentMethod"
                type="radio"
                onChange={() => setForm((current) => ({ ...current, paymentMethod: "cashApp" }))}
              />
              Cash App Pay {!settings.paymentMethods.cashApp ? "(currently off)" : "(via Stripe)"}
            </label>
          </fieldset>

          <label>
            Order notes
            <textarea rows={3} value={form.notes} onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))} />
          </label>

          {error ? <p className="form-error">{error}</p> : null}
          {success ? <p className="form-success">{success}</p> : null}

          <button className="button-primary" disabled={!items.length || isSubmitting} type="submit">
            {isSubmitting ? "Working..." : paymentLabel(form.paymentMethod)}
          </button>
        </form>
      </aside>
    </div>
  );
}
