import { promises as fs } from "node:fs";
import path from "node:path";

import type {
  CartItem,
  CheckoutDraft,
  OrderItem,
  OrderRecord,
  PaymentMethodKey,
  Product,
  SiteSettings,
  StoreData
} from "@/lib/types";

const storePath = path.join(process.cwd(), "src/data/store.json");
const ordersPath = path.join(process.cwd(), "src/data/orders.json");
const checkoutSessionsPath = path.join(process.cwd(), "src/data/checkout-sessions.json");

async function readJsonFile<T>(filePath: string): Promise<T> {
  const raw = await fs.readFile(filePath, "utf8");
  return JSON.parse(raw) as T;
}

async function writeJsonFile<T>(filePath: string, data: T) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}

export async function getStoreData(): Promise<StoreData> {
  return readJsonFile<StoreData>(storePath);
}

export async function getOrders(): Promise<OrderRecord[]> {
  return readJsonFile<OrderRecord[]>(ordersPath);
}

export async function getCheckoutDrafts(): Promise<CheckoutDraft[]> {
  return readJsonFile<CheckoutDraft[]>(checkoutSessionsPath);
}

export async function saveProducts(products: Product[]) {
  const store = await getStoreData();
  await writeJsonFile(storePath, { ...store, products });
}

export async function saveSettings(settings: SiteSettings) {
  const store = await getStoreData();
  await writeJsonFile(storePath, { ...store, settings });
}

function getPaymentStatus(paymentMethod: PaymentMethodKey) {
  return paymentMethod === "payAtPickup" ? "awaiting_pickup_payment" : "paid";
}

async function buildValidatedOrder(input: {
  customerName: string;
  phone: string;
  fulfillmentType: "pickup" | "delivery";
  fulfillmentDetails: string;
  notes: string;
  paymentMethod: PaymentMethodKey;
  items: CartItem[];
}) {
  const store = await getStoreData();

  if (!store.settings.orderingOpen) {
    throw new Error("Ordering is currently closed.");
  }

  if (!input.items.length) {
    throw new Error("Your cart is empty.");
  }

  if (!store.settings.paymentMethods[input.paymentMethod]) {
    throw new Error("That payment method is not currently available.");
  }

  const lineItems: OrderItem[] = input.items.map((item) => {
    if (item.quantity <= 0) {
      throw new Error("Each order item must have a quantity of at least 1.");
    }

    const product = store.products.find((entry) => entry.id === item.productId);

    if (!product) {
      throw new Error("One of the selected products no longer exists.");
    }

    if (product.soldOut || product.inventory <= 0 || product.inventory < item.quantity) {
      throw new Error(`${product.name} no longer has enough inventory available.`);
    }

    return {
      productId: product.id,
      name: product.name,
      price: product.price,
      quantity: item.quantity
    };
  });

  const updatedProducts = store.products.map((product) => {
    const orderedItem = input.items.find((item) => item.productId === product.id);

    if (!orderedItem) {
      return product;
    }

    const nextInventory = Math.max(product.inventory - orderedItem.quantity, 0);

    return {
      ...product,
      inventory: nextInventory,
      soldOut: nextInventory === 0 ? true : product.soldOut
    };
  });

  return {
    store,
    lineItems,
    updatedProducts,
    total: lineItems.reduce((sum, item) => sum + item.price * item.quantity, 0)
  };
}

export async function createOrder(
  input: {
    customerName: string;
    phone: string;
    fulfillmentType: "pickup" | "delivery";
    fulfillmentDetails: string;
    notes: string;
    paymentMethod: PaymentMethodKey;
    items: CartItem[];
  },
  options?: {
    source?: "manual" | "stripe";
    paymentReference?: string;
    stripeCheckoutSessionId?: string;
    stripePaymentIntentId?: string;
  }
) {
  const { store, lineItems, updatedProducts, total } = await buildValidatedOrder(input);
  const orders = await getOrders();

  if (options?.stripeCheckoutSessionId) {
    const existingOrder = orders.find((order) => order.stripeCheckoutSessionId === options.stripeCheckoutSessionId);

    if (existingOrder) {
      return existingOrder;
    }
  }

  const order: OrderRecord = {
    id: `JAX-${Date.now().toString().slice(-6)}`,
    createdAt: new Date().toISOString(),
    customerName: input.customerName,
    phone: input.phone,
    fulfillmentType: input.fulfillmentType,
    fulfillmentDetails: input.fulfillmentDetails,
    notes: input.notes,
    paymentMethod: input.paymentMethod,
    items: lineItems,
    total,
    status: "placed",
    paymentStatus: getPaymentStatus(input.paymentMethod),
    paymentReference: options?.paymentReference,
    stripeCheckoutSessionId: options?.stripeCheckoutSessionId,
    stripePaymentIntentId: options?.stripePaymentIntentId,
    source: options?.source || "manual"
  };

  await writeJsonFile(storePath, { ...store, products: updatedProducts });
  await writeJsonFile(ordersPath, [order, ...orders]);

  return order;
}

export async function createCheckoutDraft(draft: CheckoutDraft) {
  const drafts = await getCheckoutDrafts();
  const withoutCurrent = drafts.filter((entry) => entry.sessionId !== draft.sessionId);
  await writeJsonFile(checkoutSessionsPath, [draft, ...withoutCurrent]);
}

export async function getCheckoutDraft(sessionId: string) {
  const drafts = await getCheckoutDrafts();
  return drafts.find((entry) => entry.sessionId === sessionId);
}

export async function removeCheckoutDraft(sessionId: string) {
  const drafts = await getCheckoutDrafts();
  await writeJsonFile(
    checkoutSessionsPath,
    drafts.filter((entry) => entry.sessionId !== sessionId)
  );
}

export async function getOrderByStripeSessionId(sessionId: string) {
  const orders = await getOrders();
  return orders.find((order) => order.stripeCheckoutSessionId === sessionId);
}

export async function finalizeStripeCheckoutOrder(input: { sessionId: string; paymentIntentId?: string | null }) {
  const existingOrder = await getOrderByStripeSessionId(input.sessionId);

  if (existingOrder) {
    return existingOrder;
  }

  const draft = await getCheckoutDraft(input.sessionId);

  if (!draft) {
    throw new Error("No checkout draft was found for this payment session.");
  }

  const order = await createOrder(
    {
      customerName: draft.customerName,
      phone: draft.phone,
      fulfillmentType: draft.fulfillmentType,
      fulfillmentDetails: draft.fulfillmentDetails,
      notes: draft.notes,
      paymentMethod: draft.paymentMethod,
      items: draft.items
    },
    {
      source: "stripe",
      paymentReference: input.sessionId,
      stripeCheckoutSessionId: input.sessionId,
      stripePaymentIntentId: input.paymentIntentId || undefined
    }
  );

  await removeCheckoutDraft(input.sessionId);

  return order;
}
