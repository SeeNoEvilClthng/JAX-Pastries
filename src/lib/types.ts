export type PaymentMethodKey = "payAtPickup" | "cardApplePay" | "cashApp";

export type PaymentMethods = {
  payAtPickup: boolean;
  cardApplePay: boolean;
  cashApp: boolean;
};

export type SiteSettings = {
  brandName: string;
  homepageTagline: string;
  announcement: string;
  dropTitle: string;
  dropSubtitle: string;
  orderingOpen: boolean;
  pickupWindow: string;
  pickupLocation: string;
  contactEmail: string;
  contactPhone: string;
  instagram: string;
  tiktok: string;
  cashAppHandle: string;
  paymentMethods: PaymentMethods;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number;
  inventory: number;
  soldOut: boolean;
  featured: boolean;
  image: string;
  images?: string[];
};

export type StoreData = {
  settings: SiteSettings;
  products: Product[];
};

export type CartItem = {
  productId: string;
  quantity: number;
};

export type OrderItem = {
  productId: string;
  name: string;
  price: number;
  quantity: number;
};

export type OrderRecord = {
  id: string;
  createdAt: string;
  customerName: string;
  phone: string;
  fulfillmentType: "pickup" | "delivery";
  fulfillmentDetails: string;
  notes: string;
  paymentMethod: PaymentMethodKey;
  items: OrderItem[];
  total: number;
  status: "placed";
  paymentStatus: "awaiting_pickup_payment" | "paid";
  paymentReference?: string;
  stripeCheckoutSessionId?: string;
  stripePaymentIntentId?: string;
  source: "manual" | "stripe";
};

export type CheckoutDraft = {
  sessionId: string;
  createdAt: string;
  customerName: string;
  phone: string;
  fulfillmentType: "pickup" | "delivery";
  fulfillmentDetails: string;
  notes: string;
  paymentMethod: Exclude<PaymentMethodKey, "payAtPickup">;
  items: CartItem[];
};
