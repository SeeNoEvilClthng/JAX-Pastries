import Link from "next/link";

import type { SiteSettings } from "@/lib/types";

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div>
          <p className="eyebrow">JAX Pastries</p>
          <h3>Made for the weekly drop.</h3>
          <p>{settings.pickupWindow}</p>
        </div>
        <div>
          <p className="eyebrow">Contact</p>
          <p>{settings.contactEmail}</p>
          <p>{settings.contactPhone}</p>
        </div>
        <div>
          <p className="eyebrow">Social</p>
          <p>{settings.instagram}</p>
          <p>{settings.tiktok}</p>
          <Link href="/admin">Admin portal</Link>
        </div>
      </div>
    </footer>
  );
}

