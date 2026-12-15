import React, { useEffect, useMemo, useState } from 'react';
import StageShowcase from './components/StageShowcase';
import CartDrawer from './components/CartDrawer';
import AdminPanel from './components/AdminPanel';
import ThreeBackground from './components/ThreeBackground';
import TubesCursorEffect from './components/TubesCursorEffect';

const RAW_API_URL = import.meta.env.VITE_API_URL || '';
export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '');

export function resolveAssetUrl(url) {
  if (!url) return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  const normalizedPath = url.startsWith('/') ? url : `/${url}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath;
}

class StoreErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-dvh bg-[#061813] text-[#f4efe6] p-6 sm:p-10">
          <h1 className="text-xl font-semibold text-[#e6c47a]">Display Error</h1>
          <p className="mt-2 text-sm text-orange-300 font-mono">
            {this.state.error?.message || String(this.state.error)}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="bw-btn mt-5 bg-[#e6c47a] text-[#061813] text-sm"
          >
            Reload Store
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const CATEGORIES = [
  {
    name: 'Electric Appliances',
    subCount: 8,
    subCategories: [
      'Refrigerators',
      'Washing Machines',
      'Mixer Grinders',
      'Electric Kettles',
      'Pop-up Toasters',
      'Microwaves',
      'Induction Cooktops',
      'Air Fryers'
    ]
  },
  {
    name: 'Crockery & Tableware',
    subCount: 5,
    subCategories: [
      'Dinner Sets',
      'Tea & Coffee Sets',
      'Bowls & Serving',
      'Glassware',
      'Cutlery'
    ]
  },
  {
    name: 'Cookware & Kitchen',
    subCount: 4,
    subCategories: [
      'Pressure Cookers',
      'Kadhai & Pans',
      'Storage Jars',
      'Kitchen Tools'
    ]
  },
  {
    name: 'Home & Gifting',
    subCount: 3,
    subCategories: [
      'Wedding Combos',
      'Festive Gift Boxes',
      'Home Decor Accents'
    ]
  }
];

const DEFAULT_SETTINGS = {
  shopName: 'Bartanwala',
  heroTitleLine1: 'For the table,',
  heroTitleLine2: 'and all behind it.',
  tagline:
    'Fine crockery and dependable appliances, chosen piece by piece for homes that love to host.',
  visitTitleLine1: 'Come in.',
  visitTitleLine2: 'Stay for chai.',
  whatsappCtaText: 'Message us on WhatsApp',
  storyHeading: 'A house is remembered by the way it serves its guests.',
  storyBody:
    'Hold a cup to the light. Feel the weight of a plate. Hear a mixer before you buy it. Visit us and test everything with your own hands.',
  address: 'Main Market, Heritage Chowk',
  hours: '10 am to 8 pm, Monday to Saturday',
  phoneDisplay: '',
  whatsappNumber: '',
  marqueeText:
    'Crockery ✦ Electric Appliances ✦ Refrigerators ✦ Washing Machines ✦ Cookware ✦ Mixers ✦ Kettles ✦ '
};

function StorefrontApp() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [categoryCovers, setCategoryCovers] = useState({});
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState(() => window.location.hash === '#admin');
  const [loadingStore, setLoadingStore] = useState(true);

  useEffect(() => {
    const onHashChange = () => {
      setIsAdminRoute(window.location.hash === '#admin');
      setMobileNavOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  async function loadStorefrontData() {
    try {
      setLoadingStore(true);
      const endpoint = API_BASE_URL ? `${API_BASE_URL}/api/storefront` : '/api/storefront';
      const res = await fetch(endpoint, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && typeof data === 'object') {
        if (data.settings && typeof data.settings === 'object') {
          setSettings((prev) => ({ ...prev, ...data.settings }));
        }
        if (data.categoryCovers && typeof data.categoryCovers === 'object') {
          setCategoryCovers(data.categoryCovers);
        }
        if (Array.isArray(data.products)) {
          setProducts(data.products.filter(Boolean));
        }
      }
    } catch (err) {
      console.warn('Using fallback storefront state:', err?.message || err);
    } finally {
      setLoadingStore(false);
    }
  }

  useEffect(() => {
    loadStorefrontData();
  }, []);

  const safeProducts = Array.isArray(products) ? products.filter(Boolean) : [];
  const safeCovers = categoryCovers && typeof categoryCovers === 'object' ? categoryCovers : {};

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return safeProducts;
    return safeProducts.filter(
      (p) => String(p?.category || '').toLowerCase() === selectedCategory.toLowerCase()
    );
  }, [safeProducts, selectedCategory]);

  function handleAddToCart(product, qty = 1) {
    if (!product || !product._id) return;
    setCart((prev) => {
      const idx = prev.findIndex((item) => item._id === product._id);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + qty };
        return copy;
      }
      return [...prev, { ...product, qty }];
    });
    setCartOpen(true);
  }

  function handleUpdateQty(id, nextQty) {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item._id !== id));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item._id === id ? { ...item, qty: nextQty } : item))
    );
  }

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + (item.qty || 1), 0),
    [cart]
  );

  const whatsappHref = useMemo(() => {
    const cleaned = String(settings?.whatsappNumber || '').replace(/[^\d]/g, '');
    const text = encodeURIComponent(
      `Hello ${settings?.shopName || 'Bartanwala'}, I would like to inquire about your collection.`
    );
    return cleaned ? `https://wa.me/${cleaned}?text=${text}` : `https://wa.me/?text=${text}`;
  }, [settings?.whatsappNumber, settings?.shopName]);

  if (isAdminRoute) {
    return (
      <div className="min-h-dvh bg-[#061813] text-[#f4efe6]">
        <ThreeBackground />
        <TubesCursorEffect />
        <AdminPanel
          apiBaseUrl={API_BASE_URL}
          resolveAssetUrl={resolveAssetUrl}
          categories={CATEGORIES}
          settings={settings || DEFAULT_SETTINGS}
          categoryCovers={safeCovers}
          products={safeProducts}
          onDataUpdated={loadStorefrontData}
          onExitAdmin={() => {
            window.location.hash = '';
            setIsAdminRoute(false);
          }}
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh bg-[#061813] text-[#f4efe6] selection:bg-[#e6c47a] selection:text-[#061813]">
      <ThreeBackground />
      <TubesCursorEffect />

      <header className="sticky top-0 z-40 border-b border-[#e6c47a]/15 bg-[#061813]/85 backdrop-blur-md">
        <div className="bw-container flex h-16 items-center justify-between gap-3">
          <a
            href="#"
            onClick={() => setSelectedCategory('All')}
            className="text-lg sm:text-xl font-bold tracking-tight text-[#f4efe6] truncate"
          >
            {settings?.shopName || 'Bartanwala'}
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#f4efe6]/80">
            <a href="#categories" className="hover:text-[#e6c47a] transition-colors py-2">
              Categories
            </a>
            <a href="#showcase" className="hover:text-[#e6c47a] transition-colors py-2">
              Showcase
            </a>
            <a href="#catalog" className="hover:text-[#e6c47a] transition-colors py-2">
              Collection
            </a>
            <a href="#visit" className="hover:text-[#e6c47a] transition-colors py-2">
              Visit Store
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="bw-btn border border-[#e6c47a]/30 bg-[#0b2a22]/90 text-xs sm:text-sm text-[#f4efe6] hover:border-[#e6c47a]"
            >
              <span>Bag</span>
              <span className="rounded-full bg-[#e6c47a] px-2 py-0.5 text-xs font-bold text-[#061813]">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="bw-btn md:hidden border border-[#f4efe6]/20 bg-[#0b2a22]/80 px-3 text-sm"
            >
              {mobileNavOpen ? '✕' : '☰'}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div className="md:hidden border-t border-[#e6c47a]/15 bg-[#071d17] px-4 py-3 space-y-1">
            <a
              href="#categories"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm hover:bg-[#0e342a]"
            >
              Categories
            </a>
            <a
              href="#showcase"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm hover:bg-[#0e342a]"
            >
              Showcase
            </a>
            <a
              href="#catalog"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm hover:bg-[#0e342a]"
            >
              Collection
            </a>
            <a
              href="#visit"
              onClick={() => setMobileNavOpen(false)}
              className="block rounded-lg px-3 py-2.5 text-sm hover:bg-[#0e342a]"
            >
              Visit Store
            </a>
            <a
              href="#admin"
              className="block rounded-lg px-3 py-2.5 text-sm text-[#e6c47a] hover:bg-[#0e342a]"
            >
              Manage Store (#admin)
            </a>
          </div>
        )}
      </header>

      <main>
        <section className="bw-container pt-10 pb-12 sm:pt-14 sm:pb-16 lg:pt-20 lg:pb-20 text-center">
          <p className="inline-block rounded-full border border-[#e6c47a]/30 bg-[#0b2a22]/80 px-3.5 py-1 text-xs uppercase tracking-[0.18em] text-[#e6c47a] mb-4">
            {settings?.shopName || 'Bartanwala'}
          </p>
          <h1 className="bw-hero-title font-serif font-semibold text-[#f4efe6] max-w-4xl mx-auto">
            <span className="block">{settings?.heroTitleLine1}</span>
            <span className="block italic text-[#e6c47a]">{settings?.heroTitleLine2}</span>
          </h1>
          <p className="mt-4 sm:mt-5 max-w-2xl mx-auto text-sm sm:text-base lg:text-lg text-[#f4efe6]/75 px-1">
            {settings?.tagline}
          </p>
          <div className="mt-6 sm:mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#categories"
              className="bw-btn bg-[#e6c47a] text-[#061813] hover:brightness-105 text-sm sm:text-base px-5"
            >
              Explore Categories
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noreferrer"
              className="bw-btn border border-[#e6c47a]/40 bg-[#0b2a22]/80 text-[#f4efe6] hover:border-[#e6c47a] text-sm sm:text-base px-5"
            >
              {settings?.whatsappCtaText || 'Message us on WhatsApp'}
            </a>
          </div>
        </section>

        <section id="categories" className="bw-container pb-12 sm:pb-16">
          <div className="bw-category-grid">
            {CATEGORIES.map((cat) => {
              const coverSrc = resolveAssetUrl(safeCovers[cat.name]);
              const isSelected = selectedCategory === cat.name;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => {
                    setSelectedCategory((prev) => (prev === cat.name ? 'All' : cat.name));
                    const el = document.getElementById('catalog');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className={`bw-category-card text-left ${
                    isSelected ? 'ring-2 ring-[#e6c47a]' : ''
                  }`}
                >
                  {coverSrc && (
                    <img
                      src={coverSrc}
                      alt={cat.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-55"
                    />
                  )}
                  <div
                    className="absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(6,24,19,0.72) 0%, rgba(6,24,19,0.25) 50%, rgba(6,24,19,0.88) 100%)'
                    }}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="text-xs sm:text-sm font-medium text-[#f4efe6]/90">
                      {cat.name}
                    </span>
                    <span className="rounded-full bg-[#061813]/75 px-2.5 py-0.5 text-[11px] text-[#e6c47a] border border-[#e6c47a]/25">
                      {isSelected ? 'Filtered' : 'View'}
                    </span>
                  </div>

                  <div className="relative z-10 mt-auto pt-12">
                    <div className="text-lg sm:text-xl font-semibold leading-snug text-[#f4efe6]">
                      {cat.name}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-xs text-[#f4efe6]/70">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#e6c47a]" />
                      <span>{cat.subCount} Sub-Categories</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <section id="showcase" className="bw-container py-10 sm:py-14">
          <StageShowcase
            products={safeProducts}
            resolveAssetUrl={resolveAssetUrl}
            onAddToCart={handleAddToCart}
          />
        </section>

        <section id="catalog" className="bw-container py-10 sm:py-14">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#e6c47a]">
                Curated Storefront
              </p>
              <h2 className="bw-section-title font-serif font-semibold mt-1">
                {selectedCategory === 'All' ? 'All Pieces & Appliances' : selectedCategory}
              </h2>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
              {['All', ...CATEGORIES.map((c) => c.name)].map((tab) => {
                const active = selectedCategory === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setSelectedCategory(tab)}
                    className={`bw-btn shrink-0 text-xs sm:text-sm py-2 px-3.5 ${
                      active
                        ? 'bg-[#e6c47a] text-[#061813]'
                        : 'border border-[#f4efe6]/15 bg-[#0b2a22]/70 text-[#f4efe6]/80 hover:border-[#e6c47a]/50'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          {loadingStore ? (
            <div className="rounded-2xl border border-[#f4efe6]/10 bg-[#0b2a22]/50 p-8 text-center text-sm text-[#f4efe6]/70">
              Loading store collection...
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#f4efe6]/10 bg-[#0b2a22]/50 p-8 text-center text-sm text-[#f4efe6]/70">
              No items in this category yet. Use <strong>Manage Store (#admin)</strong> to add products.
            </div>
          ) : (
            <div className="bw-product-grid">
              {filteredProducts.map((product) => {
                const imgSrc = resolveAssetUrl(product?.imageUrl);
                return (
                  <article
                    key={product._id || product.name}
                    className="flex flex-col justify-between rounded-2xl border border-[#e6c47a]/15 bg-[#0b2a22]/75 p-4 sm:p-5 transition-colors hover:border-[#e6c47a]/45"
                  >
                    <div>
                      <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#061813] border border-[#f4efe6]/10 mb-4 flex items-center justify-center">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={product?.name || 'Product'}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <span className="text-xs text-[#f4efe6]/45 px-3 text-center">
                            {product?.name || 'Product'}
                          </span>
                        )}
                      </div>

                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-base sm:text-lg font-semibold text-[#f4efe6]">
                          {product?.name}
                        </h3>
                        <span className="shrink-0 rounded-full bg-[#061813]/80 px-2.5 py-0.5 text-[11px] text-[#e6c47a]">
                          {product?.inStock === false ? 'Sold Out' : 'In Stock'}
                        </span>
                      </div>

                      {product?.description && (
                        <p className="mt-1.5 text-xs sm:text-sm text-[#f4efe6]/70 line-clamp-2">
                          {product.description}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#f4efe6]/10 flex items-center justify-between gap-3">
                      <div className="flex items-baseline gap-2">
                        <span className="text-base sm:text-lg font-bold text-[#e6c47a]">
                          ₹{Number(product?.price || 0).toLocaleString('en-IN')}
                        </span>
                        {product?.originalPrice &&
                          Number(product.originalPrice) > Number(product?.price) && (
                            <span className="text-xs line-through text-[#f4efe6]/45">
                              ₹{Number(product.originalPrice).toLocaleString('en-IN')}
                            </span>
                          )}
                      </div>

                      <button
                        type="button"
                        disabled={product?.inStock === false}
                        onClick={() => handleAddToCart(product, 1)}
                        className="bw-btn bg-[#e6c47a] text-[#061813] text-xs sm:text-sm py-2 px-3.5 disabled:opacity-40"
                      >
                        Add to Bag
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <section className="my-6 border-y border-[#e6c47a]/15 bg-[#082019]/80 py-3.5 overflow-hidden">
          <div className="bw-marquee-track text-xs sm:text-sm tracking-[0.2em] uppercase text-[#e6c47a]/90">
            <span className="px-4">{settings?.marqueeText}</span>
            <span className="px-4" aria-hidden="true">
              {settings?.marqueeText}
            </span>
          </div>
        </section>

        <section id="visit" className="bw-container py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 rounded-3xl border border-[#e6c47a]/20 bg-[#0b2a22]/70 p-6 sm:p-8 lg:p-10">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#e6c47a]">Our Craft</p>
              <h2 className="bw-section-title font-serif font-semibold mt-2">
                {settings?.storyHeading}
              </h2>
              <p className="mt-4 text-sm sm:text-base text-[#f4efe6]/75">
                {settings?.storyBody}
              </p>
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-[#f4efe6]/10 bg-[#061813]/75 p-5 sm:p-6">
              <div>
                <h3 className="text-2xl sm:text-3xl font-serif text-[#f4efe6]">
                  {settings?.visitTitleLine1}{' '}
                  <span className="italic text-[#e6c47a]">{settings?.visitTitleLine2}</span>
                </h3>
                <dl className="mt-4 space-y-2.5 text-xs sm:text-sm text-[#f4efe6]/80">
                  <div>
                    <dt className="text-[#f4efe6]/50">Address</dt>
                    <dd className="font-medium">{settings?.address}</dd>
                  </div>
                  <div>
                    <dt className="text-[#f4efe6]/50">Hours</dt>
                    <dd className="font-medium">{settings?.hours}</dd>
                  </div>
                  {settings?.phoneDisplay && (
                    <div>
                      <dt className="text-[#f4efe6]/50">Phone</dt>
                      <dd className="font-medium">{settings.phoneDisplay}</dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noreferrer"
                  className="bw-btn bg-[#e6c47a] text-[#061813] text-sm"
                >
                  {settings?.whatsappCtaText || 'Message us on WhatsApp'}
                </a>
                <a
                  href="#admin"
                  className="bw-btn border border-[#f4efe6]/20 text-xs sm:text-sm text-[#f4efe6]/80 hover:border-[#e6c47a]"
                >
                  Manage Store
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#e6c47a]/15 bg-[#051410] py-6">
        <div className="bw-container flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#f4efe6]/60">
          <span>
            © {new Date().getFullYear()} {settings?.shopName || 'Bartanwala'}. All rights reserved.
          </span>
          <a href="#admin" className="text-[#e6c47a] hover:underline">
            Admin Portal (#admin)
          </a>
        </div>
      </footer>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cart}
        onUpdateQty={handleUpdateQty}
        shopName={settings?.shopName || 'Bartanwala'}
        whatsappNumber={settings?.whatsappNumber || ''}
        resolveAssetUrl={resolveAssetUrl}
      />
    </div>
  );
}

export default function App() {
  return (
    <StoreErrorBoundary>
      <StorefrontApp />
    </StoreErrorBoundary>
  );
}
