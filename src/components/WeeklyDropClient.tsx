"use client";

import { useState } from "react";
import Image from "next/image";

import { useCart } from "@/components/CartProvider";
import { QuantityPicker } from "@/components/QuantityPicker";
import type { Product, SiteSettings } from "@/lib/types";

export function WeeklyDropClient({ products, settings }: { products: Product[]; settings: SiteSettings }) {
  const { addItem } = useCart();
  const [quantities, setQuantities] = useState<Record<string, number>>(
    Object.fromEntries(products.map((product) => [product.id, 1]))
  );
  const [message, setMessage] = useState<string>("");

  return (
    <div className="shell drop-layout">
      <section className="drop-hero">
        <p className="eyebrow">Weekly Drop</p>
        <h1>{settings.dropTitle}</h1>
        <p>{settings.dropSubtitle}</p>
        <div className="drop-meta">
          <span className={settings.orderingOpen ? "status-open" : "status-closed"}>
            {settings.orderingOpen ? "Ordering open" : "Ordering paused"}
          </span>
          <p>{settings.pickupWindow}</p>
        </div>
      </section>

      {message ? <p className="toast-message">{message}</p> : null}

      <section className="product-grid">
        {products.map((product) => {
          const isUnavailable = product.soldOut || product.inventory <= 0;
          const quantity = quantities[product.id] || 1;
          const maxQuantity = Math.max(1, product.inventory);

          return (
            <article className="product-card" key={product.id}>
              <div className="product-image-wrap">
                <Image alt={product.name} className="product-image" height={420} src={product.image} width={420} />
                {isUnavailable ? <span className="badge sold-out">Sold out</span> : <span className="badge">{product.category}</span>}
              </div>
              <div className="product-copy">
                <div className="product-heading">
                  <h2>{product.name}</h2>
                  <p>${product.price.toFixed(2)}</p>
                </div>
                <p>{product.description}</p>
                <div className="product-actions">
                  <QuantityPicker
                    max={maxQuantity}
                    onChange={(nextQuantity) => setQuantities((current) => ({ ...current, [product.id]: nextQuantity }))}
                    value={quantity}
                  />
                  <button
                    className="button-primary"
                    disabled={!settings.orderingOpen || isUnavailable}
                    type="button"
                    onClick={() => {
                      addItem(product.id, quantity);
                      setMessage(`${product.name} added to cart.`);
                      window.setTimeout(() => setMessage(""), 2200);
                    }}
                  >
                    {isUnavailable ? "Sold Out" : "Add to Cart"}
                  </button>
                </div>
                <p className="inventory-note">
                  {isUnavailable ? "This item is sold out." : `${product.inventory} remaining this week`}
                </p>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
