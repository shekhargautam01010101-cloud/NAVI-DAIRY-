import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ArrowRight, Check, Instagram, Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "../context/CartContext.jsx";
import { money } from "../data/products.js";
import { assetUrl } from "../lib/api.js";

export function Header() {
  const { count, setDrawerOpen } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const location = useLocation();

  const submitSearch = (event) => {
    event.preventDefault();
    window.location.href = `/shop?search=${encodeURIComponent(query)}`;
    setSearchOpen(false);
    setMenuOpen(false);
  };

  return <>
    <div className="announcement"><span>Fresh Dairy Goodness Delivered to Your Doorstep.</span><span className="announcement-location">Chandigarh · Mohali · Tricity</span></div>
    <header className="site-header">
      <div className="header-inner">
        <button className="icon-button mobile-menu" aria-label="Open navigation" onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X /> : <Menu />}</button>
        <Link to="/" className="brand" aria-label="NIVA Dairy Co. home">
          <span className="brand-mark">N</span><span className="brand-word">NIVA<small>DAIRY CO.</small></span>
        </Link>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
          {[["Home", "/"], ["Shop", "/shop"], ["Our Story", "/story"], ["Quality", "/quality"], ["Contact", "/contact"]].map(([label, path]) =>
            <NavLink key={path} to={path} onClick={() => setMenuOpen(false)} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>{label}</NavLink>
          )}
          <div className="mobile-nav-extra"><Link to="/orders" onClick={() => setMenuOpen(false)}>Order history</Link><Link to="/track" onClick={() => setMenuOpen(false)}>Track an order</Link><Link to="/admin/login" onClick={() => setMenuOpen(false)}>Admin</Link></div>
        </nav>
        <div className="header-actions">
          <button className="icon-button search-toggle" aria-label="Search products" onClick={() => setSearchOpen(!searchOpen)}><Search /></button>
          <Link className="icon-button account-link" aria-label="Order history" to="/orders"><span className="account-word">Account</span></Link>
          <button className="icon-button bag-button" aria-label={`Open cart, ${count} items`} onClick={() => setDrawerOpen(true)}><ShoppingBag /><span className="bag-count">{count}</span></button>
        </div>
      </div>
      {searchOpen && <form className="search-bar" onSubmit={submitSearch}><Search size={18} /><input autoFocus aria-label="Search products" placeholder="Search fresh paneer…" value={query} onChange={(event) => setQuery(event.target.value)} /><button className="text-button">Search</button></form>}
    </header>
    {location.pathname === "/" && <span className="sr-only">Welcome to NIVA Dairy Co.</span>}
  </>;
}

export function Footer() {
  const supportEmail = String(import.meta.env.VITE_SUPPORT_EMAIL || "");
  const instagramUrl = String(import.meta.env.VITE_INSTAGRAM_URL || "");
  return <footer className="site-footer">
    <div className="footer-main">
      <div className="footer-brand"><Link to="/" className="brand brand-light"><span className="brand-mark">N</span><span className="brand-word">NIVA<small>DAIRY CO.</small></span></Link><p>Purely Good. Simply Fresh.</p><span className="footer-note">Thoughtful dairy moments, made for everyday tables.</span></div>
      <div className="footer-links"><strong>Explore</strong><Link to="/shop">Shop paneer</Link><Link to="/story">Our story</Link><Link to="/quality">Our approach</Link><Link to="/contact">Contact</Link></div>
      <div className="footer-links"><strong>Help</strong><Link to="/orders">Order history</Link><Link to="/track">Track an order</Link><Link to="/delivery">Delivery information</Link><Link to="/returns">Returns & refunds</Link><Link to="/contact#faq">FAQs</Link></div>
      <div className="footer-contact"><strong>Say hello</strong><p>{supportEmail ? <a href={`mailto:${supportEmail}`}>{supportEmail}</a> : "For customer support, please use the contact details configured by the NIVA team."}</p><Link to="/contact" className="footer-cta">Get in touch <ArrowRight size={15} /></Link>{instagramUrl && <a className="footer-cta" href={instagramUrl} target="_blank" rel="noreferrer"><Instagram size={15} /> Instagram</a>}<span className="placeholder-note">Business contact details to be confirmed.</span></div>
    </div>
    <div className="footer-bottom"><span>© {new Date().getFullYear()} NIVA Dairy Co. All rights reserved.</span><div><Link to="/privacy">Privacy</Link><Link to="/terms">Terms</Link><Link to="/admin/login">Admin</Link></div><span className="footer-tagline">Purely Good. Simply Fresh.</span></div>
  </footer>;
}

export function ProductCard({ product, compact = false }) {
  const { add } = useCart();
  return <article className={`product-card ${compact ? "compact" : ""}`}>
    <Link to={`/product/${product.slug}`} className="product-card-image"><img src={assetUrl(product.image)} alt={product.alt} loading="lazy" /><span className="concept-badge">Concept packaging</span><span className="quick-view">View details <ArrowRight size={15} /></span></Link>
    <div className="product-card-info"><div><Link className="product-title" to={`/product/${product.slug}`}>{product.name}</Link><span className="product-weight">{product.weight} · launch placeholder</span></div><strong>{money(product.price)}</strong></div>
    <button className="button button-outline product-add" onClick={() => add(product)}><ShoppingBag size={16} /> Add to cart</button>
  </article>;
}

export function CartDrawer() {
  const { drawerOpen, setDrawerOpen, items, updateQuantity, remove, subtotal, deliveryFee, discount, total, applyCoupon, coupon } = useCart();
  const [code, setCode] = useState(coupon);
  const [couponMessage, setCouponMessage] = useState("");
  if (!drawerOpen) return null;
  const useCode = async () => setCouponMessage((await applyCoupon(code)).message);

  return <div className="drawer-scrim" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && setDrawerOpen(false)}>
    <aside className="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-drawer-title">
      <div className="drawer-header"><div><span className="eyebrow">YOUR EVERYDAY FAVOURITES</span><h2 id="cart-drawer-title">Your basket <span>({items.length})</span></h2></div><button className="icon-button" aria-label="Close basket" onClick={() => setDrawerOpen(false)}><X /></button></div>
      {items.length ? <>
        <div className="drawer-items">{items.map((item) => <div className="drawer-item" key={item.id}><Link to={`/product/${item.slug}`} onClick={() => setDrawerOpen(false)}><img src={assetUrl(item.image)} alt={item.alt} /></Link><div className="drawer-item-body"><Link to={`/product/${item.slug}`} className="product-title" onClick={() => setDrawerOpen(false)}>{item.name}</Link><span>{item.weight} · {money(item.price)}</span><div className="quantity-control"><button aria-label={`Remove one ${item.weight}`} onClick={() => updateQuantity(item.id, item.quantity - 1)}>−</button><span>{item.quantity}</span><button aria-label={`Add one ${item.weight}`} onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button></div></div><div className="drawer-item-price">{money(item.price * item.quantity)}<button className="remove-line" onClick={() => remove(item.id)}>Remove</button></div></div>)}</div>
        <div className="drawer-summary"><div className="coupon-inline"><label htmlFor="drawer-coupon">A little thank you</label><div><input id="drawer-coupon" placeholder="Coupon code" value={code} onChange={(event) => setCode(event.target.value)} /><button onClick={useCode}>Apply</button></div>{couponMessage && <span>{couponMessage}</span>}</div><div className="summary-row"><span>Subtotal</span><span>{money(subtotal)}</span></div>{discount > 0 && <div className="summary-row discount"><span>Demo discount</span><span>−{money(discount)}</span></div>}<div className="summary-row"><span>Delivery <small>(demo)</small></span><span>{deliveryFee ? money(deliveryFee) : subtotal ? "Complimentary" : money(0)}</span></div><div className="summary-row summary-total"><span>Estimated total</span><strong>{money(total)}</strong></div><Link className="button button-primary full-button" to="/cart" onClick={() => setDrawerOpen(false)}>View basket <ArrowRight size={16} /></Link><p className="demo-caption"><Check size={14} /> Launch prices and delivery settings are placeholders.</p></div>
      </> : <div className="empty-cart"><span className="empty-icon"><ShoppingBag /></span><h3>Your basket is waiting</h3><p>Find a fresh favourite to bring home.</p><Link to="/shop" className="button button-primary" onClick={() => setDrawerOpen(false)}>Explore the shop <ArrowRight size={16} /></Link></div>}
    </aside>
  </div>;
}
