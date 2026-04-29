"use client";

import { ChangeEvent, FormEvent, useMemo, useState } from "react";

import type { OrderRecord, Product, SiteSettings } from "@/lib/types";

type AdminClientProps = {
  initialLoggedIn: boolean;
  initialProducts: Product[];
  initialSettings: SiteSettings | null;
  initialOrders: OrderRecord[];
};

function normalizeProduct(product: Product): Product {
  const gallery = Array.from(new Set([...(product.images || []), product.image].filter(Boolean)));

  return {
    ...product,
    images: gallery
  };
}

export function AdminClient({ initialLoggedIn, initialProducts, initialSettings, initialOrders }: AdminClientProps) {
  const [loggedIn, setLoggedIn] = useState(initialLoggedIn);
  const [products, setProducts] = useState(initialProducts.map(normalizeProduct));
  const [settings, setSettings] = useState<SiteSettings | null>(initialSettings);
  const [orders] = useState(initialOrders);
  const [login, setLogin] = useState({ username: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [selectedProductId, setSelectedProductId] = useState(initialProducts[0]?.id || "");
  const [isUploadingImages, setIsUploadingImages] = useState(false);

  const selectedProductIndex = useMemo(
    () => products.findIndex((product) => product.id === selectedProductId),
    [products, selectedProductId]
  );
  const selectedProduct = selectedProductIndex >= 0 ? products[selectedProductIndex] : products[0] || null;

  function updateSelectedProduct(nextProduct: Product) {
    setProducts((current) =>
      current.map((product, index) => (index === selectedProductIndex ? normalizeProduct(nextProduct) : product))
    );
  }

  function createBlankProduct() {
    const stamp = Date.now().toString();

    return {
      id: `product-${stamp}`,
      slug: `new-item-${stamp}`,
      name: "New weekly item",
      category: "Cookies",
      description: "Describe the flavor, texture, and what makes it special this week.",
      price: 5,
      inventory: 12,
      soldOut: false,
      featured: false,
      image: "/products/cookie-drop.svg",
      images: ["/products/cookie-drop.svg"]
    } satisfies Product;
  }

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(login)
    });
    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setError(payload.error || "Login failed.");
      return;
    }

    window.location.reload();
  }

  async function saveSettings() {
    setError("");
    setMessage("");

    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings)
    });

    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setError(payload.error || "Unable to save settings.");
      return;
    }

    setMessage("Store settings updated.");
  }

  async function saveProducts() {
    setError("");
    setMessage("");

    const response = await fetch("/api/admin/products", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(products.map(normalizeProduct))
    });

    const payload = (await response.json()) as { error?: string };

    if (!response.ok) {
      setError(payload.error || "Unable to save products.");
      return;
    }

    setMessage("Weekly drop products updated.");
  }

  async function handleProductImageUpload(event: ChangeEvent<HTMLInputElement>) {
    if (!selectedProduct) {
      return;
    }

    const files = Array.from(event.target.files || []);

    if (!files.length) {
      return;
    }

    setError("");
    setMessage("");
    setIsUploadingImages(true);

    try {
      const formData = new FormData();

      files.forEach((file) => {
        formData.append("images", file);
      });

      const response = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData
      });

      const payload = (await response.json()) as { error?: string; urls?: string[] };

      if (!response.ok || !payload.urls?.length) {
        throw new Error(payload.error || "Unable to upload product images.");
      }

      const nextImages = Array.from(new Set([...(selectedProduct.images || []), ...payload.urls]));
      updateSelectedProduct({
        ...selectedProduct,
        image: selectedProduct.image || payload.urls[0],
        images: nextImages
      });
      setMessage(`${payload.urls.length} image${payload.urls.length === 1 ? "" : "s"} uploaded.`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Unable to upload product images.");
    } finally {
      setIsUploadingImages(false);
      event.target.value = "";
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setLoggedIn(false);
    window.location.reload();
  }

  if (!loggedIn || !settings) {
    return (
      <div className="shell admin-layout">
        <section className="admin-login-card">
          <p className="eyebrow">Admin Portal</p>
          <h1>Sign in to manage the weekly drop</h1>
          <p>Update products, pricing, inventory, sold-out status, payment options, and photos from one place.</p>
          <form className="admin-login-form" onSubmit={handleLogin}>
            <label>
              Username
              <input value={login.username} onChange={(event) => setLogin((current) => ({ ...current, username: event.target.value }))} />
            </label>
            <label>
              Password
              <input
                type="password"
                value={login.password}
                onChange={(event) => setLogin((current) => ({ ...current, password: event.target.value }))}
              />
            </label>
            {error ? <p className="form-error">{error}</p> : null}
            <button className="button-primary" type="submit">
              Enter admin
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="shell admin-layout">
      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <p className="eyebrow">Store Controls</p>
            <h1>Weekly drop settings</h1>
          </div>
          <button className="text-button" type="button" onClick={handleLogout}>
            Log out
          </button>
        </div>

        <div className="admin-form-grid">
          <label>
            Homepage tagline
            <input
              value={settings.homepageTagline}
              onChange={(event) => setSettings({ ...settings, homepageTagline: event.target.value })}
            />
          </label>
          <label>
            Announcement
            <input value={settings.announcement} onChange={(event) => setSettings({ ...settings, announcement: event.target.value })} />
          </label>
          <label>
            Drop title
            <input value={settings.dropTitle} onChange={(event) => setSettings({ ...settings, dropTitle: event.target.value })} />
          </label>
          <label>
            Drop subtitle
            <input value={settings.dropSubtitle} onChange={(event) => setSettings({ ...settings, dropSubtitle: event.target.value })} />
          </label>
          <label>
            Pickup window
            <input value={settings.pickupWindow} onChange={(event) => setSettings({ ...settings, pickupWindow: event.target.value })} />
          </label>
          <label>
            Pickup location
            <input value={settings.pickupLocation} onChange={(event) => setSettings({ ...settings, pickupLocation: event.target.value })} />
          </label>
          <label>
            Cash App handle
            <input value={settings.cashAppHandle} onChange={(event) => setSettings({ ...settings, cashAppHandle: event.target.value })} />
          </label>
          <label>
            Contact phone
            <input value={settings.contactPhone} onChange={(event) => setSettings({ ...settings, contactPhone: event.target.value })} />
          </label>
          <label className="toggle-row">
            <span>Ordering open</span>
            <input
              checked={settings.orderingOpen}
              type="checkbox"
              onChange={(event) => setSettings({ ...settings, orderingOpen: event.target.checked })}
            />
          </label>
          <label className="toggle-row">
            <span>Pay at pickup</span>
            <input
              checked={settings.paymentMethods.payAtPickup}
              type="checkbox"
              onChange={(event) =>
                setSettings({
                  ...settings,
                  paymentMethods: { ...settings.paymentMethods, payAtPickup: event.target.checked }
                })
              }
            />
          </label>
          <label className="toggle-row">
            <span>Card / Apple Pay</span>
            <input
              checked={settings.paymentMethods.cardApplePay}
              type="checkbox"
              onChange={(event) =>
                setSettings({
                  ...settings,
                  paymentMethods: { ...settings.paymentMethods, cardApplePay: event.target.checked }
                })
              }
            />
          </label>
          <label className="toggle-row">
            <span>Cash App Pay</span>
            <input
              checked={settings.paymentMethods.cashApp}
              type="checkbox"
              onChange={(event) =>
                setSettings({
                  ...settings,
                  paymentMethods: { ...settings.paymentMethods, cashApp: event.target.checked }
                })
              }
            />
          </label>
        </div>

        <button className="button-primary" type="button" onClick={saveSettings}>
          Save settings
        </button>
      </section>

      <section className="admin-section">
        <div className="admin-section-heading">
          <div>
            <p className="eyebrow">Products</p>
            <h2>Store-style product editor</h2>
          </div>
          <button
            className="button-secondary"
            type="button"
            onClick={() => {
              const nextProduct = createBlankProduct();
              setProducts((current) => [...current, nextProduct]);
              setSelectedProductId(nextProduct.id);
            }}
          >
            Add item
          </button>
        </div>

        <div className="admin-product-workspace">
          <aside className="product-sidebar">
            <div className="product-sidebar-list">
              {products.map((product) => (
                <button
                  className={`product-summary-card ${product.id === selectedProduct?.id ? "is-active" : ""}`}
                  key={product.id}
                  type="button"
                  onClick={() => setSelectedProductId(product.id)}
                >
                  <div>
                    <strong>{product.name}</strong>
                    <p>{product.category}</p>
                  </div>
                  <div className="product-summary-meta">
                    <span>${product.price.toFixed(2)}</span>
                    <span>{product.soldOut || product.inventory <= 0 ? "Sold out" : `${product.inventory} left`}</span>
                  </div>
                </button>
              ))}
            </div>
          </aside>

          <div className="product-editor">
            {selectedProduct ? (
              <>
                <div className="product-editor-toolbar">
                  <div>
                    <p className="eyebrow">Editing Product</p>
                    <h3>{selectedProduct.name}</h3>
                  </div>
                  <div className="editor-button-row">
                    <button
                      className="button-secondary"
                      type="button"
                      onClick={() => {
                        const stamp = Date.now().toString();
                        const duplicate = normalizeProduct({
                          ...selectedProduct,
                          id: `product-${stamp}`,
                          slug: `${selectedProduct.slug}-${stamp.slice(-4)}`,
                          name: `${selectedProduct.name} Copy`
                        });
                        setProducts((current) => [...current, duplicate]);
                        setSelectedProductId(duplicate.id);
                      }}
                    >
                      Duplicate
                    </button>
                    <button
                      className="text-button danger-button"
                      type="button"
                      onClick={() => {
                        const nextProducts = products.filter((product) => product.id !== selectedProduct.id);
                        setProducts(nextProducts);
                        setSelectedProductId(nextProducts[0]?.id || "");
                      }}
                    >
                      Delete product
                    </button>
                  </div>
                </div>

                <div className="product-image-manager">
                  <div className="product-image-manager-head">
                    <div>
                      <p className="eyebrow">Photos</p>
                      <h4>Main product image and gallery</h4>
                    </div>
                    <label className="upload-button">
                      <input accept="image/*" multiple type="file" onChange={handleProductImageUpload} />
                      {isUploadingImages ? "Uploading..." : "Upload photo"}
                    </label>
                  </div>

                  <div className="product-image-preview">
                    <img alt={selectedProduct.name} src={selectedProduct.image} />
                    <div>
                      <strong>Main storefront image</strong>
                      <p>{selectedProduct.image}</p>
                    </div>
                  </div>

                  <div className="product-image-grid">
                    {(selectedProduct.images || []).map((imageUrl) => (
                      <article className={`product-image-card ${imageUrl === selectedProduct.image ? "is-primary" : ""}`} key={imageUrl}>
                        <img alt={`${selectedProduct.name} option`} src={imageUrl} />
                        <div className="product-image-card-actions">
                          <button
                            className="button-secondary"
                            type="button"
                            onClick={() =>
                              updateSelectedProduct({
                                ...selectedProduct,
                                image: imageUrl,
                                images: selectedProduct.images || []
                              })
                            }
                          >
                            {imageUrl === selectedProduct.image ? "Main image" : "Set as main"}
                          </button>
                          <button
                            className="text-button danger-button"
                            type="button"
                            onClick={() => {
                              const remainingImages = (selectedProduct.images || []).filter((entry) => entry !== imageUrl);
                              updateSelectedProduct({
                                ...selectedProduct,
                                image:
                                  selectedProduct.image === imageUrl
                                    ? remainingImages[0] || "/products/cookie-drop.svg"
                                    : selectedProduct.image,
                                images: remainingImages
                              });
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                <div className="admin-product-grid">
                  <label>
                    Product name
                    <input
                      value={selectedProduct.name}
                      onChange={(event) => updateSelectedProduct({ ...selectedProduct, name: event.target.value })}
                    />
                  </label>
                  <label>
                    Slug
                    <input
                      value={selectedProduct.slug}
                      onChange={(event) => updateSelectedProduct({ ...selectedProduct, slug: event.target.value })}
                    />
                  </label>
                  <label>
                    Category
                    <input
                      value={selectedProduct.category}
                      onChange={(event) => updateSelectedProduct({ ...selectedProduct, category: event.target.value })}
                    />
                  </label>
                  <label>
                    Main image path
                    <input
                      value={selectedProduct.image}
                      onChange={(event) => updateSelectedProduct({ ...selectedProduct, image: event.target.value })}
                    />
                  </label>
                  <label>
                    Price
                    <input
                      min="0"
                      step="0.01"
                      type="number"
                      value={selectedProduct.price}
                      onChange={(event) => updateSelectedProduct({ ...selectedProduct, price: Number(event.target.value) })}
                    />
                  </label>
                  <label>
                    Inventory available
                    <input
                      min="0"
                      type="number"
                      value={selectedProduct.inventory}
                      onChange={(event) => updateSelectedProduct({ ...selectedProduct, inventory: Number(event.target.value) })}
                    />
                  </label>
                  <label className="admin-span-full">
                    Description
                    <textarea
                      rows={5}
                      value={selectedProduct.description}
                      onChange={(event) => updateSelectedProduct({ ...selectedProduct, description: event.target.value })}
                    />
                  </label>
                  <label className="toggle-row">
                    <span>Feature on homepage</span>
                    <input
                      checked={selectedProduct.featured}
                      type="checkbox"
                      onChange={(event) => updateSelectedProduct({ ...selectedProduct, featured: event.target.checked })}
                    />
                  </label>
                  <label className="toggle-row">
                    <span>Mark sold out</span>
                    <input
                      checked={selectedProduct.soldOut}
                      type="checkbox"
                      onChange={(event) => updateSelectedProduct({ ...selectedProduct, soldOut: event.target.checked })}
                    />
                  </label>
                </div>

                <div className="product-editor-note">
                  <p>Tip: upload one or more photos, then click `Set as main` on the one you want customers to see first on the storefront.</p>
                </div>
              </>
            ) : (
              <p>Add a product to start building the weekly drop.</p>
            )}
          </div>
        </div>

        <button className="button-primary" type="button" onClick={saveProducts}>
          Save products
        </button>
      </section>

      <section className="admin-section">
        <p className="eyebrow">Orders</p>
        <h2>Recent orders</h2>
        <div className="orders-list">
          {orders.length ? (
            orders.map((order) => (
              <article className="order-card" key={order.id}>
                <div className="order-card-head">
                  <strong>{order.id}</strong>
                  <span>{new Date(order.createdAt).toLocaleString()}</span>
                </div>
                <p>
                  {order.customerName} · {order.phone}
                </p>
                <p>
                  {order.fulfillmentType} · {order.paymentMethod} · {order.paymentStatus}
                </p>
                <p>{order.fulfillmentDetails}</p>
                <p>{order.items.map((item) => `${item.quantity}x ${item.name}`).join(", ")}</p>
                <strong>${order.total.toFixed(2)}</strong>
              </article>
            ))
          ) : (
            <p>No orders yet.</p>
          )}
        </div>
        {message ? <p className="form-success">{message}</p> : null}
        {error ? <p className="form-error">{error}</p> : null}
      </section>
    </div>
  );
}
