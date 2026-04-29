"use client";

import Link from "next/link";

import { useCart } from "@/components/CartProvider";

function CartPill() {
  const { totalItems } = useCart();

  return (
    <Link className="cart-pill" href="/cart">
      Cart
      <span>{totalItems}</span>
    </Link>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="shell nav-shell">
        <Link className="brand-lockup" href="/">
          <span className="brand-mark">JAX</span>
          <span className="brand-name">Pastries</span>
        </Link>
        <nav className="main-nav">
          <Link href="/">Home</Link>
          <Link href="/weekly-drop">Weekly Drop</Link>
          <Link href="/admin">Admin</Link>
          <CartPill />
        </nav>
      </div>
    </header>
  );
}
