import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ArrowDown, ArrowLeft, ArrowRight, BadgeCheck, Check, ChevronRight, CircleHelp,
  Clock3, Heart, Leaf, LockKeyhole, Mail, MapPin, Minus, PackageCheck, Plus,
  ShieldCheck, ShoppingBag, Snowflake, Sparkles, Truck, Upload, X
} from "lucide-react";
import { commerce, money } from "../data/products.js";
import { useCart } from "../context/CartContext.jsx";
import { api, assetUrl, loadRazorpay } from "../lib/api.js";
import { ProductCard } from "../components/Storefront.jsx";
import { useCatalog } from "../context/CatalogContext.jsx";

function PageIntro({ eyebrow, title, copy, light = false }) {
  return <section className={`page-intro ${light ? "intro-light" : ""}`}><div className="container"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{copy && <p>{copy}</p>}</div></section>;
}

function SectionHeading({ eyebrow, title, copy, link, linkLabel = "Explore the shop" }) {
  return <div className="section-heading"><div><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy && <p>{copy}</p>}</div>{link && <Link className="inline-link" to={link}>{linkLabel} <ArrowRight size={16} /></Link>}</div>;
}

function PriceNote() {
  return <span className="price-note">{commerce.pricingNotice}</span>;
}

export function HomePage() {
  const catalog = useCatalog();
  return <>
    <section className="hero">
      <div className="hero-copy"><span className="eyebrow hero-eyebrow"><span /> THE EVERYDAY TABLE, REIMAGINED</span><h1>Pure goodness.<br /><em>Freshly made.</em></h1><p>Discover the goodness of quality paneer, made for everyday moments.</p><div className="hero-actions"><Link to="/shop" className="button button-primary">Shop fresh paneer <ArrowRight size={16} /></Link><Link to="/story" className="button button-text">Discover our story <ArrowRight size={16} /></Link></div><div className="hero-footnote"><span className="hero-line" />Thoughtfully imagined for Chandigarh, Mohali & Tricity</div></div>
      <div className="hero-art"><div className="hero-art-halo" /><img src="/images/paneer-500.svg" alt="Illustrated NIVA paneer packaging concept and paneer cubes, not a photograph of final manufactured packaging" /><span className="hero-seal"><span>PURELY</span><strong>GOOD</strong><span>SIMPLY FRESH</span></span><span className="hero-art-note">A packaging concept, made with care.</span></div>
      <div className="hero-bottom"><span>01 — A FRESH POINT OF VIEW</span><span>Scroll to discover <ArrowDown size={15} /></span></div>
    </section>
    <section className="trust-strip"><div className="container trust-grid">{[[Leaf, "Quality-minded", "A thoughtful approach to sourcing."], [ShieldCheck, "Care in every detail", "Designed around careful handling."], [Snowflake, "Freshness-conscious", "Refrigerated delivery is the goal."], [PackageCheck, "Made for everyday", "Simple goodness for your table."]].map(([Icon, title, copy]) => <div className="trust-item" key={title}><span className="trust-icon"><Icon size={20} /></span><div><strong>{title}</strong><p>{copy}</p></div></div>)}</div></section>
    <section className="section container featured-section"><SectionHeading eyebrow="A LITTLE SOMETHING GOOD" title="Meet your new everyday." copy="Three considered pack sizes. One versatile favourite. Concept launch prices shown for easy planning." link="/shop" /><div className="product-grid">{catalog.map((product) => <ProductCard key={product.id} product={product} />)}</div><PriceNote /></section>
    <section className="story-band">    <div className="story-band-art"><div className="story-circle"><span>N</span><small>SIMPLY<br />NIVA</small></div><span className="story-art-caption">Good things begin with intention.</span></div><div className="story-band-copy"><span className="eyebrow">A BRAND WITH A POINT OF VIEW</span><h2>Everyday goodness,<br /><em>thoughtfully considered.</em></h2><p>NIVA Dairy Co. is a young idea rooted in a simple belief: the food we bring to our tables deserves our attention. We’re shaping a dairy brand around care, clarity and the everyday joy of sharing.</p><Link className="button button-outline" to="/story">A little more about us <ArrowRight size={16} /></Link><span className="story-disclaimer">Our story is a work in progress. We’ll share verified sourcing and production details as they’re confirmed.</span></div></section>
    <section className="section container why-section"><SectionHeading eyebrow="THE NIVA APPROACH" title="Goodness, without the guesswork." copy="We want the details to be clear. Here’s what matters to us—and what we’re still working to confirm." link="/quality" linkLabel="Our quality approach" /><div className="why-grid"><div className="why-card"><span>01</span><Heart /><h3>Care comes first</h3><p>From the first ingredient to the moment a pack reaches your kitchen, care is the standard we’re working toward.</p></div><div className="why-card"><span>02</span><BadgeCheck /><h3>Clarity over claims</h3><p>We won’t print a number, certification or promise until we can stand behind it with verified details.</p></div><div className="why-card"><span>03</span><Sparkles /><h3>Made for real life</h3><p>A familiar favourite, ready to make quick weeknight meals and unhurried family dinners feel special.</p></div></div></section>
    <section className="review-section"><div className="container review-inner"><span className="eyebrow">NOTES FROM THE TABLE</span><h2>Good food brings us together.</h2><p>Customer stories are on their way. When genuine reviews are collected, they’ll find a home here.</p><span className="demo-review-label">Sample section · no customer reviews or ratings published yet</span></div></section>
    <Newsletter />
  </>;
}

function Newsletter() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await api("/newsletter", { method: "POST", body: JSON.stringify({ email }) });
      setMessage("Thank you — you’re on the list.");
      setEmail("");
    } catch (error) {
      setMessage(error.message);
    } finally { setBusy(false); }
  };
  return <section className="newsletter"><div className="container newsletter-inner"><div><span className="eyebrow">A NOTE FROM NIVA</span><h2>Good things, occasionally.</h2><p>Be the first to hear when we have something fresh to share.</p></div><form onSubmit={submit}><label className="sr-only" htmlFor="newsletter-email">Your email address</label><div className="newsletter-field"><input required type="email" id="newsletter-email" placeholder="Your email address" value={email} onChange={(event) => setEmail(event.target.value)} /><button type="submit" disabled={busy} aria-label="Subscribe"><ArrowRight size={18} /></button></div><span className="newsletter-note">{message || "Occasional notes from NIVA. No inbox clutter."}</span></form></div></section>;
}

export function ShopPage() {
  const catalog = useCatalog();
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const filtered = useMemo(() => catalog.filter((product) => `${product.name} ${product.weight}`.toLowerCase().includes(search.toLowerCase())), [catalog, search]);
  return <>
    <PageIntro eyebrow="THE NIVA PANTRY" title="A fresh favourite, your way." copy="Explore our paneer concepts in three considered pack sizes. Prices are illustrative launch placeholders." />
    <section className="container shop-section"><div className="shop-toolbar"><div><span className="eyebrow">THE PANEER COLLECTION</span><span>{filtered.length} thoughtfully sized options</span></div><label className="shop-search"><span className="sr-only">Search products</span><input placeholder="Find your pack size…" value={search} onChange={(event) => { setSearch(event.target.value); setParams(event.target.value ? { search: event.target.value } : {}); }} /><X size={15} onClick={() => { setSearch(""); setParams({}); }} /></label></div>{filtered.length ? <div className="product-grid">{filtered.map((product) => <ProductCard key={product.id} product={product} />)}</div> : <div className="empty-search"><h2>No matches just yet.</h2><p>Try a different search, or browse all of our paneer concepts.</p><button className="button button-outline" onClick={() => { setSearch(""); setParams({}); }}>Clear search</button></div>}<div className="shop-notice"><Sparkles size={16} /><span>Product illustrations are original concept mockups—not photographs of final manufactured goods. Final packs and commercial details are to be confirmed.</span></div></section>
  </>;
}

function Quantity({ value, onChange, label = "Quantity" }) {
  return <div className="quantity-picker" aria-label={label}><button type="button" onClick={() => onChange(Math.max(1, value - 1))} aria-label="Decrease quantity"><Minus size={15} /></button><span>{value}</span><button type="button" onClick={() => onChange(Math.min(50, value + 1))} aria-label="Increase quantity"><Plus size={15} /></button></div>;
}

export function ProductPage() {
  const catalog = useCatalog();
  const { slug } = useParams();
  const product = catalog.find((entry) => entry.slug === slug);
  const [quantity, setQuantity] = useState(1);
  const { add } = useCart();
  const navigate = useNavigate();
  if (!product) return <NotFoundPage />;
  const buyNow = () => { add(product, quantity, false); navigate("/checkout"); };
  return <div className="container product-detail"><div className="breadcrumbs"><Link to="/">Home</Link><ChevronRight size={14} /><Link to="/shop">Shop</Link><ChevronRight size={14} /><span>{product.weight}</span></div><div className="product-detail-grid"><div className="product-gallery"><div className="product-large-image"><img src={assetUrl(product.image)} alt={product.alt} /><span className="concept-badge">Illustrated packaging concept</span></div><p className="image-disclaimer">Original concept illustration—not a photograph of final product packaging.</p></div><div className="product-detail-copy"><span className="eyebrow">NIVA PANEER COLLECTION</span><h1>{product.name}</h1><span className="product-detail-weight">{product.weight} · pack size concept</span><div className="detail-price">{money(product.price)} <span>launch placeholder</span></div><PriceNote /><p className="detail-description">{product.description}</p><div className="weight-select"><span>Choose your pack size</span><div>{catalog.map((item) => <Link key={item.id} className={item.id === product.id ? "weight-pill selected" : "weight-pill"} to={`/product/${item.slug}`}>{item.weight}</Link>)}</div></div><div className="detail-cart-row"><Quantity value={quantity} onChange={setQuantity} /><button className="button button-primary" onClick={() => add(product, quantity)}><ShoppingBag size={17} /> Add to basket</button></div><button className="button button-dark full-button" onClick={buyNow}>Buy now <ArrowRight size={16} /></button><div className="product-details-list"><details open><summary>About this concept <ChevronRight size={16} /></summary><p>{product.description} This listing is an early concept; final product specifications will be confirmed before commercial sale.</p></details><details><summary>Ingredients & nutrition <ChevronRight size={16} /></summary><p>{product.ingredients} {product.nutrition} No nutrition values have been invented.</p></details><details><summary>Storage & maker details <ChevronRight size={16} /></summary><p>{product.storage} Manufacturer and FSSAI details: to be confirmed by the business before sale.</p></details><details><summary>Delivery information <ChevronRight size={16} /></summary><p>Delivery availability and timing for Chandigarh, Mohali and Tricity are to be confirmed at launch. <Link to="/delivery">Read the delivery note.</Link></p></details></div><div className="safe-note"><ShieldCheck size={17} /><span>Clear information, with no unverified certification or nutrition claims.</span></div></div></div><section className="related-products"><SectionHeading eyebrow="A SIZE FOR EVERY TABLE" title="Find your just-right pack." /><div className="product-grid">{catalog.filter((item) => item.id !== product.id).map((item) => <ProductCard key={item.id} product={item} compact />)}</div></section></div>;
}

function NotFoundPage() {
  return <section className="not-found"><span className="eyebrow">A LITTLE TURN IN THE ROAD</span><h1>This page isn’t here.</h1><p>Let’s find your way back to something good.</p><Link to="/shop" className="button button-primary">Browse the collection <ArrowRight size={16} /></Link></section>;
}

function CartLine({ item }) {
  const { remove, updateQuantity } = useCart();
  return <article className="cart-line"><Link to={`/product/${item.slug}`} className="cart-line-image"><img src={assetUrl(item.image)} alt={item.alt} /></Link><div className="cart-line-details"><Link className="product-title" to={`/product/${item.slug}`}>{item.name}</Link><span>{item.weight}</span><span>{money(item.price)} each</span><button className="remove-line" onClick={() => remove(item.id)}>Remove</button></div><Quantity value={item.quantity} onChange={(quantity) => updateQuantity(item.id, quantity)} /><strong>{money(item.price * item.quantity)}</strong></article>;
}

function OrderSummary({ checkoutLabel, onCheckout, busy = false }) {
  const { subtotal, discount, deliveryFee, total, coupon, applyCoupon } = useCart();
  const [code, setCode] = useState(coupon);
  const [message, setMessage] = useState("");
  const submitCoupon = async (event) => { event.preventDefault(); const result = await applyCoupon(code); setMessage(result.message); };
  return <aside className="order-summary"><span className="eyebrow">A LITTLE RECAP</span><h2>Order summary</h2><form className="summary-coupon" onSubmit={submitCoupon}><label htmlFor="coupon-code">Coupon code</label><div><input id="coupon-code" value={code} onChange={(event) => setCode(event.target.value)} placeholder="Try NIVA10" /><button type="submit">Apply</button></div>{message && <span>{message}</span>}</form><div className="summary-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>{discount > 0 && <div className="summary-row discount"><span>Demo discount</span><span>−{money(discount)}</span></div>}<div className="summary-row"><span>Delivery <small>(demo)</small></span><span>{deliveryFee ? money(deliveryFee) : subtotal ? "Complimentary" : money(0)}</span></div><p className="delivery-demo-note">Delivery fee and complimentary-delivery threshold are launch placeholders.</p><div className="summary-row summary-total"><span>Total payable</span><strong>{money(total)}</strong></div><PriceNote />{checkoutLabel && <button className="button button-primary full-button" disabled={busy} onClick={onCheckout}>{busy ? "One moment…" : checkoutLabel} {!busy && <ArrowRight size={16} />}</button>}<p className="secure-line"><LockKeyhole size={14} /> Payment is only confirmed after server verification.</p></aside>;
}

export function CartPage() {
  const { items } = useCart();
  const navigate = useNavigate();
  return <><PageIntro eyebrow="YOUR LITTLE CORNER OF NIVA" title="The basket." copy="A considered selection for moments around your table." /><section className="container cart-page">{items.length ? <><div className="cart-lines">{items.map((item) => <CartLine key={item.id} item={item} />)}<Link to="/shop" className="inline-link"><ArrowLeft size={15} /> Keep exploring</Link></div><OrderSummary checkoutLabel="Continue to checkout" onCheckout={() => navigate("/checkout")} /></> : <div className="empty-cart-page"><div className="empty-icon"><ShoppingBag /></div><h2>Your basket is taking a breather.</h2><p>Explore paneer concepts and add something good to your everyday.</p><Link className="button button-primary" to="/shop">Explore the shop <ArrowRight size={16} /></Link></div>}</section></>;
}

export function CheckoutPage() {
  const { items, lines, discount, coupon, clear } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (!items.length) return <div className="container empty-cart-page checkout-empty"><h1>Your basket is empty.</h1><p>Add a product before heading to checkout.</p><Link to="/shop" className="button button-primary">Shop paneer <ArrowRight size={16} /></Link></div>;

  const placeOrder = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const customer = Object.fromEntries(form.entries());
    try {
      const order = await api("/orders", {
        method: "POST",
        body: JSON.stringify({ customer, items: lines.map((line) => ({ productId: line.id, quantity: line.quantity })), couponCode: coupon })
      });
      if (order.paymentMode === "demo") {
        navigate(`/payment/demo/${order.orderId}`);
        return;
      }
      const ready = await loadRazorpay();
      if (!ready) {
        await api(`/orders/${order.orderId}/payment-failed`, { method: "POST", body: JSON.stringify({}) });
        throw new Error("Razorpay checkout could not load. Your order was not charged; you can retry checkout.");
      }
      const checkout = new window.Razorpay({
        key: order.razorpay.keyId,
        amount: order.razorpay.amount,
        currency: order.razorpay.currency,
        name: "NIVA Dairy Co.",
        description: "NIVA paneer order",
        order_id: order.razorpay.orderId,
        prefill: { name: customer.name, email: customer.email, contact: customer.phone },
        theme: { color: "#173c32" },
        handler: async (response) => {
          try {
            await api(`/orders/${order.orderId}/verify-payment`, { method: "POST", body: JSON.stringify(response) });
            clear();
            navigate(`/payment/success/${order.orderId}`);
          } catch (paymentError) {
            setError(paymentError.message);
          }
        },
        modal: { ondismiss: async () => {
          await api(`/orders/${order.orderId}/payment-failed`, { method: "POST", body: JSON.stringify({}) }).catch(() => {});
          setBusy(false);
          setError("Payment window closed. Your order remains unpaid; you can retry checkout.");
        } }
      });
      checkout.on("payment.failed", async () => {
        await api(`/orders/${order.orderId}/payment-failed`, { method: "POST", body: JSON.stringify({}) }).catch(() => {});
        navigate(`/payment/failure/${order.orderId}`);
      });
      checkout.open();
      return;
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setBusy(false);
    }
  };

  return <><PageIntro eyebrow="A FEW DETAILS" title="Let’s bring it home." copy="Tell us where your NIVA moment should land. We’ll confirm your order securely." /><section className="container checkout-layout"><form className="checkout-form" onSubmit={placeOrder}><div className="checkout-step"><span className="step-number">01</span><div><span className="eyebrow">DELIVERY DETAILS</span><h2>Where should we send it?</h2></div></div>  <div className="form-grid"><label className="field full"><span>Full name *</span><input name="name" autoComplete="name" required maxLength="100" /></label><label className="field"><span>Mobile number *</span><input name="phone" type="tel" autoComplete="tel" required pattern="[0-9+() -]{10,20}" title="Enter a valid phone number" /></label><label className="field"><span>Email address *</span><input name="email" type="email" autoComplete="email" required maxLength="254" /></label><label className="field full"><span>Delivery address *</span><textarea name="address" autoComplete="street-address" rows="2" required maxLength="300" /></label><label className="field"><span>City *</span><input name="city" autoComplete="address-level2" required /></label><label className="field"><span>State / Union Territory *</span><input name="state" autoComplete="address-level1" required /></label><label className="field"><span>PIN code *</span><input name="pinCode" autoComplete="postal-code" required inputMode="numeric" pattern="[0-9]{6}" maxLength="6" /></label><label className="field full"><span>Delivery instructions <small>Optional</small></span><textarea name="instructions" rows="2" maxLength="500" placeholder="Anything helpful for your delivery?" /></label></div><div className="checkout-step payment-step"><span className="step-number">02</span><div><span className="eyebrow">PAYMENT</span><h2>Simple, secure checkout.</h2><p>Cards, UPI and netbanking are available through Razorpay when configured. Without live credentials, checkout is clearly marked demo mode.</p><div className="payment-chips"><span>UPI</span><span>Cards</span><span>Net banking</span><span>Razorpay checkout</span></div></div></div>{error && <div className="form-error" role="alert">{error}</div>}<button className="button button-primary full-button checkout-submit" type="submit" disabled={busy}>{busy ? "Creating secure order…" : "Continue to payment"} {!busy && <ArrowRight size={16} />}</button><p className="secure-line checkout-security"><LockKeyhole size={14} /> Your payment isn’t marked complete until the server confirms it.</p></form><div className="checkout-side"><OrderSummary /><div className="checkout-commitment"><PackageCheck /><div><strong>Thoughtful delivery</strong><p>Service area and delivery time to be confirmed by the NIVA team.</p></div></div><div className="checkout-commitment"><CircleHelp /><div><strong>Need a hand?</strong><p>Contact details are placeholders until verified business information is supplied.</p></div></div></div></section></>;
}

export function PaymentResultPage() {
  const { result, orderId } = useParams();
  const { clear } = useCart();
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const demo = result === "demo";
  const successful = result === "success" || status === "paid";

  useEffect(() => {
    if (successful) clear();
  }, [result, orderId, status]);

  const completeDemo = async () => {
    setBusy(true);
    setError("");
    try {
      const response = await api(`/orders/${orderId}/demo-payment`, { method: "POST", body: JSON.stringify({}) });
      setStatus(response.paymentStatus);
    } catch (paymentError) {
      setError(paymentError.message);
    } finally { setBusy(false); }
  };

  if (demo && !successful) return <section className="payment-state container"><div className="payment-state-icon demo"><Sparkles /></div><span className="eyebrow">DEMO MODE · NO REAL PAYMENT</span><h1>One last little step.</h1><p>Your demo order <strong>{orderId}</strong> was saved with pending payment status. You can simulate a successful test payment below; no money will be collected.</p>{error && <div className="form-error">{error}</div>}<button className="button button-primary" onClick={completeDemo} disabled={busy}>{busy ? "Confirming demo…" : "Simulate successful demo payment"} {!busy && <Check size={16} />}</button><Link className="payment-retry" to="/shop">Back to the shop</Link></section>;

  return <section className="payment-state container"><div className={`payment-state-icon ${successful ? "success" : "failure"}`}>{successful ? <Check /> : <X />}</div><span className="eyebrow">{successful ? "ORDER RECEIVED" : "PAYMENT NOT COMPLETED"}</span><h1>{successful ? "A good choice." : "No worries. Try again."}</h1><p>{successful ? <>Your order <strong>{orderId}</strong> is confirmed. This is a demo storefront; please verify product and delivery details with the business before treating it as a live order.</> : <>Order <strong>{orderId}</strong> remains unpaid. You can return to your basket and retry with a configured payment method.</>}</p>{demo && <span className="demo-review-label">Demo payment simulated · no funds moved</span>}<div className="payment-result-actions"><Link className="button button-primary" to="/orders">View order history <ArrowRight size={16} /></Link>{!successful && <Link className="button button-outline" to="/checkout">Retry checkout</Link>}</div></section>;
}

export function OrdersPage() {
  const [form, setForm] = useState({ email: "", phone: "" });
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const search = async (event) => {
    event.preventDefault();
    setBusy(true); setError(""); setOrders([]);
    try {
      const result = await api(`/orders/history?email=${encodeURIComponent(form.email)}&phone=${encodeURIComponent(form.phone)}`);
      setOrders(result);
      if (!result.length) setError("No matching orders yet. Check those details and try again.");
    } catch (lookupError) { setError(lookupError.message); }
    finally { setBusy(false); }
  };
  return <><PageIntro eyebrow="YOUR NIVA MOMENTS" title="Order history." copy="Look up orders with the email and mobile number used at checkout." /><section className="container orders-page"><form className="order-lookup" onSubmit={search}><div className="order-lookup-heading"><span className="order-lookup-icon"><PackageCheck /></span><div><h2>Find your order</h2><p>Your details are only used to find matching orders.</p></div></div><div className="form-grid"><label className="field"><span>Email address</span><input type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} /></label><label className="field"><span>Mobile number</span><input type="tel" required value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label></div>{error && <p className={orders.length ? "success-message" : "form-error"}>{error}</p>}<button className="button button-primary" disabled={busy}>{busy ? "Looking…" : "Look up orders"} <ArrowRight size={16} /></button></form>{orders.map((order) => <article className="order-result" key={order.orderId}><div className="order-result-top"><div><span className="eyebrow">ORDER {order.orderId}</span><h3>{new Date(order.createdAt).toLocaleDateString("en-IN", { dateStyle: "long" })}</h3></div><span className={`status-pill status-${order.status}`}>{order.status.replaceAll("-", " ")}</span></div><div className="order-result-items">{order.items.map((item) => <span key={item.productId}>{item.name} · {item.weight} × {item.quantity}</span>)}</div><div className="order-result-bottom"><span>Payment {order.paymentStatus} · {order.paymentMode === "demo" ? "DEMO" : "Razorpay"}</span><strong>{money(order.total)}</strong></div></article>)}</section></>;
}

export function TrackOrderPage() {
  const [orderId, setOrderId] = useState("");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lookup = async (event) => {
    event.preventDefault();
    setBusy(true); setError(""); setOrder(null);
    try { setOrder(await api(`/orders/track/${encodeURIComponent(orderId.trim())}`)); }
    catch (lookupError) { setError(lookupError.message); }
    finally { setBusy(false); }
  };
  const timeline = ["placed", "confirmed", "preparing", "out-for-delivery", "delivered"];
  return <><PageIntro eyebrow="A LITTLE UPDATE" title="Track your order." copy="Enter the NIVA order number from your confirmation." /><section className="container orders-page"><form className="order-lookup track-lookup" onSubmit={lookup}><div className="order-lookup-heading"><span className="order-lookup-icon"><Truck /></span><div><h2>Where’s my order?</h2><p>Order status is looked up from the configured order database.</p></div></div><label className="field"><span>Order number</span><input value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="NIVA-…" required maxLength="41" /></label>{error && <p className="form-error">{error}</p>}<button className="button button-primary" disabled={busy}>{busy ? "Looking…" : "Track order"} <ArrowRight size={16} /></button></form>{order && <article className="order-result tracking-result"><div className="order-result-top"><div><span className="eyebrow">ORDER {order.orderId}</span><h3>Placed {new Date(order.createdAt).toLocaleDateString("en-IN", { dateStyle: "long" })}</h3></div><span className={`status-pill status-${order.status}`}>{order.status.replaceAll("-", " ")}</span></div><div className="tracking-progress">{timeline.map((step) => <div key={step} className={timeline.indexOf(order.status) >= timeline.indexOf(step) ? "tracking-step complete" : "tracking-step"}><span /><small>{step.replaceAll("-", " ")}</small></div>)}</div><p className="tracking-payment">Payment: {order.paymentStatus}{order.paymentMode === "demo" ? " · demo, no funds collected" : ""}</p></article>}</section></>;
}

export function StoryPage() {
  return <><PageIntro eyebrow="THE STORY SO FAR" title={<>A fresh idea,<br /><em>with room to grow.</em></>} copy="NIVA Dairy Co. is building toward a simpler, more thoughtful way to bring dairy favourites to everyday tables." /><section className="container story-page"><div className="story-page-visual"><div className="story-monogram">N<span>DAIRY CO.</span></div><span>PURELY GOOD. SIMPLY FRESH.</span></div><div className="story-page-copy"><span className="eyebrow">OUR POINT OF VIEW</span><h2>Good food feels like home.</h2><p>It’s the quiet sizzle in a familiar pan, an extra place set for someone you love, a meal made together. We started NIVA with a belief that everyday ingredients can be treated with care and talked about with clarity.</p><p>We’re at the beginning of that journey. We want to grow a brand with thoughtful products, honest details and a real connection to the people we serve across Chandigarh, Mohali and Tricity.</p><blockquote>“Purely Good. Simply Fresh.”<span>Our promise to keep the good things simple—and the details honest.</span></blockquote><Link className="button button-outline" to="/shop">Meet the collection <ArrowRight size={16} /></Link><p className="story-note">NIVA is developing its product and operating details. Sourcing, production, and delivery information will be added when confirmed by the business.</p></div></section><Newsletter /></>;
}

export function QualityPage() {
  const items = [
    ["01", "Milk sourcing", "The people, places and sourcing process behind our paneer are details we’re still confirming. We’ll share them here once they’re verified."],
    ["02", "Making & handling", "We’re working to document the manufacturing and hygiene practices that will support NIVA products. No process claim is made here today."],
    ["03", "Packaging", "The pack illustrations shown on this site are concept mockups. Final packaging, ingredient information and maker details are not yet confirmed."],
    ["04", "Cold storage & delivery", "Refrigerated handling is an important part of the product plan. The exact storage, shelf-life and delivery arrangements must be confirmed before launch."],
    ["05", "Testing & certifications", "No test results, certifications or FSSAI licence numbers are published here. Verified details will be added only when provided by the business."]
  ];
  return <><PageIntro eyebrow="A CLEAR-EYED APPROACH" title={<>Quality starts<br /><em>with transparency.</em></>} copy="We believe in sharing what we know—and saying plainly when a detail still needs to be confirmed." /><section className="container quality-page"><div className="quality-intro"><span className="quality-icon"><ShieldCheck /></span><div><span className="eyebrow">WHAT WE CAN SAY TODAY</span><h2>Care is the intention.<br />Details matter.</h2><p>Before any product is offered for sale, the NIVA team needs to confirm its sourcing, manufacturing, ingredients, storage, testing and licensing information. This page does not claim that those processes or checks have been completed.</p></div></div><div className="quality-list">{items.map(([number, title, copy]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{copy}</p></div><span className="quality-pending">Details pending</span></article>)}</div><div className="quality-cta"><p>Have a question about a product detail?</p><Link to="/contact" className="inline-link">Talk to NIVA <ArrowRight size={16} /></Link></div></section></>;
}

export function ContactPage() {
  const whatsappNumber = String(import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");
  const supportEmail = String(import.meta.env.VITE_SUPPORT_EMAIL || "");
  const businessAddress = String(import.meta.env.VITE_BUSINESS_ADDRESS || "");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      await api("/contact", { method: "POST", body: JSON.stringify(Object.fromEntries(form.entries())) });
      setMessage("Thank you for reaching out. Your note has been saved for the NIVA team.");
      formElement.reset();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  };
  return <><PageIntro eyebrow="WE’RE HERE TO LISTEN" title={<>Say hello.<br /><em>We’re all ears.</em></>} copy="Questions, kind words, or a note about the kind of dairy you’d love to see? We’d like to hear it." /><section className="container contact-layout"><div className="contact-side"><span className="eyebrow">GET IN TOUCH</span><h2>A real conversation<br />starts right here.</h2><p>Business contact details are being confirmed. Use the form to leave a message for the NIVA team.</p><div className="contact-detail"><span><Mail size={18} /></span><div><strong>Email support</strong>{supportEmail ? <p><a href={`mailto:${supportEmail}`}>{supportEmail}</a></p> : <p>Support email to be configured by the NIVA team.</p>}</div></div><div className="contact-detail"><span><MapPin size={18} /></span><div><strong>Our neighbourhood</strong><p>Chandigarh · Mohali · Tricity</p><small>{businessAddress || "Business address to be confirmed."}</small></div></div>{whatsappNumber ? <a className="button button-outline whatsapp-placeholder" href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer">Message us on WhatsApp <ArrowRight size={15} /></a> : <a className="button button-outline whatsapp-placeholder" href="#contact-form" onClick={(event) => { event.preventDefault(); document.getElementById("contact-form")?.scrollIntoView({ behavior: "smooth" }); }}>Leave us a message <ArrowRight size={15} /></a>}</div><form id="contact-form" className="contact-form" onSubmit={submit}><span className="eyebrow">A NOTE TO NIVA</span><h2>What’s on your mind?</h2><label className="field"><span>Your name *</span><input name="name" required maxLength="100" /></label><label className="field"><span>Email address *</span><input type="email" name="email" required maxLength="254" /></label><label className="field"><span>How can we help?</span><select name="topic"><option>Something else</option><option>Product question</option><option>Order support</option><option>Business enquiry</option></select></label><label className="field"><span>Your message *</span><textarea name="message" rows="5" required minLength="10" maxLength="2000" /></label>{message && <p className="success-message">{message}</p>}<button className="button button-primary full-button" disabled={busy}>{busy ? "Sending…" : "Send your note"} <ArrowRight size={16} /></button></form></section><section id="faq" className="container faq-section"><SectionHeading eyebrow="A FEW QUICK ANSWERS" title="Frequently asked questions." /><div className="faq-grid"><details><summary>Where do you deliver? <ChevronRight /></summary><p>Chandigarh, Mohali and the wider Tricity area are our intended initial market. Exact serviceable postcodes and availability are to be confirmed at launch.</p></details><details><summary>Are the product prices final? <ChevronRight /></summary><p>No. Prices shown are editable launch placeholders—₹80 for 200g, ₹190 for 500g, and ₹360 for 1kg—not confirmed commercial prices.</p></details><details><summary>Are these photographs of the final packs? <ChevronRight /></summary><p>No. The original illustrations on this website are concept/mockup artwork and are labelled as such.</p></details><details><summary>Can you share nutrition or FSSAI information? <ChevronRight /></summary><p>Those details are intentionally not invented. Product ingredients, nutrition values, manufacturer details and FSSAI information will be added after confirmation.</p></details></div></section></>;
}

const policyContent = {
  delivery: ["Delivery information", "Service area, charges, schedules and handling details require confirmation by the NIVA business before launch. The current storefront uses a clearly editable demo delivery fee and threshold for checkout previews; these are not confirmed fulfilment terms."],
  returns: ["Returns & refunds", "NIVA’s final return, cancellation and refund policy must be confirmed by the business before orders are accepted. For help with an order during demo use, reach out through the contact form. No refund timing or eligibility is promised here."],
  privacy: ["Privacy note", "This demo is designed to collect only the details needed for an enquiry or an order. Order data is stored in the configured MongoDB database. The site operator must confirm its final privacy, retention, access, hosting and legal disclosures before launch."],
  terms: ["Terms of use", "This is a pre-launch storefront. Product descriptions, packaging images, prices, business information and delivery details are illustrative or pending confirmation. The operator must replace placeholders and publish reviewed terms before accepting real orders."]
};

export function PolicyPage({ kind }) {
  const [title, body] = policyContent[kind] || policyContent.terms;
  return <><PageIntro eyebrow="THE IMPORTANT DETAILS" title={title} copy="A clear note about what’s known, and what still needs the NIVA team’s review." /><section className="container policy-page"><div className="policy-card"><span className="policy-icon"><CircleHelp /></span><p>{body}</p><p>Questions? <Link to="/contact">Send the NIVA team a note.</Link></p><span className="placeholder-note">Business-reviewed policy text is still to be supplied.</span></div></section></>;
}

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (localStorage.getItem("niva-admin-token")) navigate("/admin", { replace: true });
  }, [navigate]);
  const submit = async (event) => {
    event.preventDefault(); setBusy(true); setError("");
    const data = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const response = await api("/auth/login", { method: "POST", body: JSON.stringify(data) });
      localStorage.setItem("niva-admin-token", response.token);
      navigate("/admin");
    } catch (loginError) { setError(loginError.message); }
    finally { setBusy(false); }
  };
  return <section className="admin-login-page"><form className="admin-login-card" onSubmit={submit}><span className="admin-lock"><LockKeyhole /></span><span className="eyebrow">NIVA TEAM ONLY</span><h1>Welcome back.</h1><p>Sign in to manage products and orders. Admin credentials are configured securely on the server.</p><label className="field"><span>Admin email</span><input type="email" name="email" required autoComplete="username" /></label><label className="field"><span>Password</span><input type="password" name="password" required autoComplete="current-password" /></label>{error && <div className="form-error">{error}</div>}<button className="button button-primary full-button" disabled={busy}>{busy ? "Signing in…" : "Sign in securely"} <ArrowRight size={16} /></button><span className="admin-config-note">Set ADMIN_EMAIL, ADMIN_PASSWORD_HASH and JWT_SECRET in the server environment. No demo password is shipped.</span></form></section>;
}

const orderStatuses = ["confirmed", "preparing", "out-for-delivery", "delivered", "cancelled"];

export function AdminDashboardPage() {
  const token = localStorage.getItem("niva-admin-token");
  const navigate = useNavigate();
  const [tab, setTab] = useState("overview");
  const [summary, setSummary] = useState({ orders: 0, revenue: 0 });
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const headers = { Authorization: `Bearer ${token}` };
  const [couponCode, setCouponCode] = useState("");
  const [couponPercent, setCouponPercent] = useState("10");
  const [coupons, setCoupons] = useState([]);

  const load = async () => {
    if (!token) return navigate("/admin/login", { replace: true });
    try {
      const [overview, productList, orderList, couponList, inquiryList] = await Promise.all([
        api("/orders/admin/summary", { headers }),
        api("/products/admin/all", { headers }),
        api("/orders/admin/all", { headers }),
        api("/coupons", { headers }),
        api("/inquiries/admin", { headers })
      ]);
      setSummary(overview); setItems(productList); setOrders(orderList); setCoupons(couponList); setInquiries(inquiryList);
    } catch (loadError) {
      if (/authentication|session/i.test(loadError.message)) { localStorage.removeItem("niva-admin-token"); return navigate("/admin/login", { replace: true }); }
      setError(loadError.message);
    }
  };
  useEffect(() => { load(); }, []); // Initial authenticated dashboard load.

  const initialForm = { productId: "", slug: "", name: "Fresh Paneer", weight: "", price: "", image: "", alt: "", description: "", inventory: "0" };
  const [form, setForm] = useState(initialForm);
  const startEdit = (product) => {
    setEditing(product.id);
    setForm({ productId: product.id, slug: product.slug, name: product.name, weight: product.weight, price: String(product.price), image: product.image, alt: product.alt, description: product.description, inventory: String(product.inventory || 0) });
    setImagePreview(product.image);
    setImageFile(null);
    setTab("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const resetProductForm = () => { setEditing(null); setForm(initialForm); setImagePreview(""); setImageFile(null); };
  const updateForm = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const selectImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 5 * 1024 * 1024) {
      setError("Choose a JPG, PNG, or WebP image smaller than 5 MB.");
      event.target.value = "";
      return;
    }
    setImageFile(file); setImagePreview(URL.createObjectURL(file)); setError("");
  };
  const saveProduct = async (event) => {
    event.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      let image = form.image;
      if (imageFile) {
        const upload = new FormData(); upload.append("image", imageFile);
        const result = await api("/uploads", { method: "POST", headers, body: upload });
        image = result.url;
      }
      const payload = { ...form, image, price: Number(form.price), inventory: Number(form.inventory) };
      if (editing) await api(`/products/${editing}`, { method: "PATCH", headers, body: JSON.stringify(payload) });
      else await api("/products", { method: "POST", headers, body: JSON.stringify(payload) });
      resetProductForm(); setNotice("Product details saved."); window.dispatchEvent(new Event("niva-catalog-updated")); await load();
    } catch (saveError) { setError(saveError.message); }
    finally { setBusy(false); }
  };
  const updateOrder = async (id, status) => {
    setError(""); setNotice("");
    try {
      await api(`/orders/admin/${id}/status`, { method: "PATCH", headers, body: JSON.stringify({ status }) });
      setNotice(`Order ${id} updated.`); await load();
    } catch (updateError) { setError(updateError.message); }
  };
  const addCoupon = async (event) => {
    event.preventDefault(); setError(""); setNotice("");
    try {
      await api("/coupons", { method: "POST", headers, body: JSON.stringify({ code: couponCode, percent: Number(couponPercent) }) });
      setCouponCode(""); setNotice("Coupon saved and active for checkout."); await load();
    } catch (couponError) { setError(couponError.message); }
  };
  const toggleCoupon = async (coupon) => {
    try {
      await api(`/coupons/${coupon.code}`, { method: "PATCH", headers, body: JSON.stringify({ active: !coupon.active }) });
      await load();
    } catch (couponError) { setError(couponError.message); }
  };
  const signOut = () => { localStorage.removeItem("niva-admin-token"); navigate("/admin/login"); };

  if (!token) return <div className="container admin-blocked"><h1>Admin sign-in required.</h1><Link to="/admin/login" className="button button-primary">Sign in <ArrowRight size={16} /></Link></div>;
  return <div className="admin-dashboard"><div className="admin-topbar"><div><span className="eyebrow">NIVA DAIRY CO. · SECURE AREA</span><h1>Dashboard</h1></div><button className="button button-outline" onClick={signOut}>Sign out <LockKeyhole size={15} /></button></div><div className="admin-tabs" role="tablist">{["overview", "products", "orders", "coupons", "inbox"].map((item) => <button key={item} className={tab === item ? "selected" : ""} onClick={() => setTab(item)} role="tab">{item[0].toUpperCase() + item.slice(1)}</button>)}</div>{error && <div className="admin-feedback error">{error}</div>}{notice && <div className="admin-feedback">{notice}</div>}
    {tab === "overview" && <section className="admin-content"><div className="admin-metrics"><article><span>Total orders</span><strong>{summary.orders}</strong></article><article><span>Recorded payment total</span><strong>{money(summary.revenue)}</strong><small>Includes demo payments; not business revenue</small></article><article><span>Catalog products</span><strong>{items.length}</strong></article></div><div className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">RECENT ACTIVITY</span><h2>Latest orders</h2></div><button className="text-button" onClick={() => setTab("orders")}>All orders <ArrowRight size={15} /></button></div><OrderTable orders={orders.slice(0, 5)} onStatus={updateOrder} /></div></section>}
    {tab === "products" && <section className="admin-content admin-products"><div className="admin-panel"><div className="admin-panel-heading"><div><span className="eyebrow">{editing ? "EDIT PRODUCT" : "PRODUCT MANAGEMENT"}</span><h2>{editing ? "Update a product" : "Add a product"}</h2></div>{editing && <button className="text-button" onClick={resetProductForm}>Cancel edit <X size={15} /></button>}</div><form className="admin-product-form" onSubmit={saveProduct}><div className="form-grid"><label className="field"><span>Product ID *</span><input name="productId" value={form.productId} onChange={updateForm} required readOnly={Boolean(editing)} placeholder="paneer-200" /></label><label className="field"><span>URL slug *</span><input name="slug" value={form.slug} onChange={updateForm} required readOnly={Boolean(editing)} placeholder="fresh-paneer-200g" /></label><label className="field"><span>Name *</span><input name="name" value={form.name} onChange={updateForm} required /></label><label className="field"><span>Pack size *</span><input name="weight" value={form.weight} onChange={updateForm} required placeholder="200g" /></label><label className="field"><span>Price (INR) *</span><input name="price" type="number" min="0" step="1" value={form.price} onChange={updateForm} required /></label><label className="field"><span>Inventory count</span><input name="inventory" type="number" min="0" step="1" value={form.inventory} onChange={updateForm} /></label><label className="field full"><span>Description *</span><textarea name="description" rows="3" maxLength="1000" value={form.description} onChange={updateForm} required /></label><label className="field full"><span>Image description (alt text) *</span><input name="alt" maxLength="250" value={form.alt} onChange={updateForm} required /></label><label className="field full"><span>Image URL or uploaded image</span><input name="image" value={imageFile ? imageFile.name : form.image} onChange={(event) => { setImageFile(null); updateForm(event); }} placeholder="/images/product.svg" /><span className="upload-hint">JPG, PNG or WebP, up to 5 MB. Configure Cloudinary for durable hosted uploads.</span><span className="upload-control"><Upload size={15} /><span>Choose product image</span><input type="file" accept="image/jpeg,image/png,image/webp" onChange={selectImage} /></span></label>{imagePreview && <div className="admin-image-preview"><img src={assetUrl(imagePreview)} alt="Product upload preview" /><span>Image preview</span></div>}</div><div className="admin-form-actions"><button type="button" className="button button-outline" onClick={resetProductForm}>Clear</button><button className="button button-primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : "Create product"} <Check size={15} /></button></div></form></div><div className="admin-panel"><span className="eyebrow">CURRENT CATALOG</span><h2>Products & prices</h2><div className="admin-product-list">{items.map((product) => <article key={product.id}><img src={assetUrl(product.image)} alt={product.alt} /><div><strong>{product.name}</strong><span>{product.weight} · {money(product.price)} · {product.inventory || 0} in stock</span></div><button className="button button-outline" onClick={() => startEdit(product)}>Edit</button></article>)}</div></div></section>}
    {tab === "orders" && <section className="admin-content"><div className="admin-panel"><span className="eyebrow">ORDER MANAGEMENT</span><h2>Customer orders</h2><OrderTable orders={orders} onStatus={updateOrder} /></div></section>}
    {tab === "coupons" && <section className="admin-content"><div className="admin-panel"><span className="eyebrow">PROMOTIONS</span><h2>Coupon codes</h2><form className="coupon-admin-form" onSubmit={addCoupon}><label className="field"><span>Coupon code</span><input required maxLength="24" pattern="[A-Za-z0-9]+" value={couponCode} onChange={(event) => setCouponCode(event.target.value.toUpperCase())} placeholder="WELCOME10" /></label><label className="field"><span>Discount percent</span><input required type="number" min="1" max="90" value={couponPercent} onChange={(event) => setCouponPercent(event.target.value)} /></label><button className="button button-primary">Add coupon <Plus size={15} /></button></form><div className="admin-coupon-list">{coupons.map((coupon) => <article key={coupon.code}><div><strong>{coupon.code}{coupon.builtIn ? " · built-in demo" : ""}</strong><span>{coupon.percent}% off · {coupon.active ? "active" : "inactive"}</span></div>{!coupon.builtIn && <button className="button button-outline" onClick={() => toggleCoupon(coupon)}>{coupon.active ? "Pause" : "Activate"}</button>}</article>)}</div><p className="admin-config-note">Coupon discounts are validated and recalculated by the API.</p></div></section>}
    {tab === "inbox" && <section className="admin-content"><div className="admin-panel"><span className="eyebrow">CUSTOMER NOTES</span><h2>Contact inbox</h2>{inquiries.filter((entry) => entry.type === "contact").length ? <div className="inquiry-list">{inquiries.filter((entry) => entry.type === "contact").map((entry) => <article key={entry._id}><div><strong>{entry.name} · <a href={`mailto:${entry.email}`}>{entry.email}</a></strong><span>{entry.topic || "General question"} · {new Date(entry.createdAt).toLocaleString("en-IN")}</span></div><p>{entry.message}</p></article>)}</div> : <div className="admin-empty">No customer notes yet.</div>}</div><div className="admin-panel"><span className="eyebrow">NEWSLETTER</span><h2>Interested readers</h2><div className="admin-coupon-list">{inquiries.filter((entry) => entry.type === "newsletter").map((entry) => <article key={entry._id}><div><strong>{entry.email}</strong><span>Joined {new Date(entry.createdAt).toLocaleDateString("en-IN")}</span></div></article>)}</div></div></section>}
  </div>;
}

function OrderTable({ orders, onStatus }) {
  if (!orders.length) return <div className="admin-empty">No orders are in the database yet.</div>;
  return <div className="table-scroll"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th></tr></thead><tbody>{orders.map((order) => <tr key={order.orderId}><td><strong>{order.orderId}</strong><small>{new Date(order.createdAt).toLocaleDateString("en-IN")}</small></td><td>{order.customer.name}<small>{order.customer.phone}</small></td><td>{order.items.map((item) => `${item.weight} × ${item.quantity}`).join(", ")}</td><td>{money(order.total)}</td><td><span className={`status-pill status-${order.paymentStatus}`}>{order.paymentStatus}{order.paymentMode === "demo" ? " · demo" : ""}</span></td><td><select value={order.status} onChange={(event) => onStatus(order.orderId, event.target.value)} aria-label={`Update status for ${order.orderId}`}><option value="placed">Placed</option>{orderStatuses.map((status) => <option value={status} key={status}>{status.replaceAll("-", " ")}</option>)}</select></td></tr>)}</tbody></table></div>;
}
