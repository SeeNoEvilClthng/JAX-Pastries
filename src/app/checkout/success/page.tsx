import { CheckoutSuccessClient } from "@/components/CheckoutSuccessClient";
import { finalizeStripeCheckoutOrder, getOrderByStripeSessionId } from "@/lib/store";
import { getStripeServer } from "@/lib/stripe";

type CheckoutSuccessPageProps = {
  searchParams: Promise<{
    session_id?: string;
  }>;
};

export default async function CheckoutSuccessPage({ searchParams }: CheckoutSuccessPageProps) {
  const { session_id: sessionId } = await searchParams;

  if (!sessionId) {
    return (
      <div className="shell success-layout">
        <section className="success-card">
          <p className="eyebrow">Missing session</p>
          <h1>We could not verify this payment.</h1>
          <p>Try returning to checkout, or confirm the order inside the admin portal.</p>
        </section>
      </div>
    );
  }

  let order = await getOrderByStripeSessionId(sessionId);

  if (!order) {
    const stripe = getStripeServer();
    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid") {
      order = await finalizeStripeCheckoutOrder({
        sessionId,
        paymentIntentId: typeof session.payment_intent === "string" ? session.payment_intent : null
      });
    }
  }

  if (!order) {
    return (
      <div className="shell success-layout">
        <section className="success-card">
          <p className="eyebrow">Payment pending</p>
          <h1>Your payment is still being confirmed.</h1>
          <p>Refresh this page in a moment, or check the admin portal for the order record.</p>
        </section>
      </div>
    );
  }

  return <CheckoutSuccessClient order={order} />;
}
