import Image from "next/image";
import Link from "next/link";

import { getStoreData } from "@/lib/store";

export default async function HomePage() {
  const { settings, products } = await getStoreData();
  const featuredProducts = products.filter((product) => product.featured).slice(0, 3);

  return (
    <div className="homepage">
      <section className="hero-section">
        <div className="shell hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">JAXpastries branding</p>
            <h1>Simple ordering for the weekly cookie and cinnamon roll drop.</h1>
            <p>{settings.homepageTagline}</p>
            <p className="hero-announcement">{settings.announcement}</p>
            <div className="hero-actions">
              <Link className="button-primary" href="/weekly-drop">
                Order This Week
              </Link>
              <Link className="button-secondary" href="/admin">
                Manage the drop
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-card hero-logo-card">
              <Image alt="JAX Pastries logo" height={820} src="/branding/logo.png" width={820} />
            </div>
            <div className="hero-card hero-contact-card">
              <Image alt="JAX Pastries contact card" height={540} src="/branding/contact-card.png" width={960} />
            </div>
          </div>
        </div>
      </section>

      <section className="shell spotlight-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Featured This Week</p>
            <h2>Cookies and cinnamon rolls ready for mobile-first ordering.</h2>
          </div>
          <p>Swap in your real pastry photos whenever you are ready. The layout is already built to show them beautifully.</p>
        </div>

        <div className="feature-grid">
          {featuredProducts.map((product) => (
            <article className="feature-card" key={product.id}>
              <div className="feature-image-wrap">
                <Image alt={product.name} className="feature-image" height={480} src={product.image} width={480} />
              </div>
              <div className="feature-copy">
                <p className="eyebrow">{product.category}</p>
                <h3>{product.name}</h3>
                <p>{product.description}</p>
                <strong>${product.price.toFixed(2)}</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="shell info-section">
        <div className="info-card">
          <p className="eyebrow">How it works</p>
          <h2>Open the drop, set the item limits, and let the site handle the sold-out flow.</h2>
          <ul className="info-list">
            <li>Customers add items to cart and submit pickup or delivery details.</li>
            <li>Inventory drops automatically whenever an order is placed.</li>
            <li>You can pause ordering, change prices, and mark items sold out from the admin portal.</li>
          </ul>
        </div>
        <div className="info-card accent-card">
          <p className="eyebrow">Contact</p>
          <h2>Easy for your customers to reach you.</h2>
          <p>{settings.contactEmail}</p>
          <p>{settings.contactPhone}</p>
          <p>{settings.instagram}</p>
          <p>{settings.tiktok}</p>
        </div>
      </section>
    </div>
  );
}

