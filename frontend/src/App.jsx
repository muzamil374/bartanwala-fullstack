import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import AdminPanel from './components/AdminPanel';

const StageShowcase = React.lazy(() =>
  import('./components/StageShowcase').catch(() => ({
    default: () => null
  }))
);
const CartDrawer = React.lazy(() =>
  import('./components/CartDrawer').catch(() => ({
    default: () => null
  }))
);

const RAW_API_URL = import.meta.env.VITE_API_URL || '';
export const API_BASE_URL = RAW_API_URL.replace(/\/+$/, '');

export function resolveAssetUrl(url) {
  if (!url || typeof url !== 'string') return '';
  if (/^https?:\/\//i.test(url) || url.startsWith('data:') || url.startsWith('blob:')) {
    return url;
  }
  const normalizedPath = url.startsWith('/') ? url : `/${url}`;
  return API_BASE_URL ? `${API_BASE_URL}${normalizedPath}` : normalizedPath;
}

function SnakeTrailCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let width = window.innerWidth;
    let height = window.innerHeight;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const TRAIL_LEN = 22;
    const points = Array.from({ length: TRAIL_LEN }, () => ({
      x: width * 0.5,
      y: height * 0.45
    }));
    const pointer = { x: width * 0.5, y: height * 0.45, active: false };

    const onPointerMove = (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };

    const onTouchMove = (e) => {
      const t = e.touches && e.touches[0];
      if (!t) return;
      pointer.x = t.clientX;
      pointer.y = t.clientY;
      pointer.active = true;
    };

    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    let rafId = 0;
    const render = () => {
      ctx.clearRect(0, 0, width, height);

      if (pointer.active) {
        points[0].x += (pointer.x - points[0].x) * 0.36;
        points[0].y += (pointer.y - points[0].y) * 0.36;

        for (let i = 1; i < TRAIL_LEN; i++) {
          const prev = points[i - 1];
          const curr = points[i];
          curr.x += (prev.x - curr.x) * 0.42;
          curr.y += (prev.y - curr.y) * 0.42;
        }

        for (let i = 0; i < TRAIL_LEN - 1; i++) {
          const t = 1 - i / TRAIL_LEN;
          const p1 = points[i];
          const p2 = points[i + 1];

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.lineCap = 'round';
          ctx.lineWidth = Math.max(2, t * 14);
          ctx.strokeStyle =
            i % 2 === 0
              ? `rgba(232, 207, 151, ${(t * 0.55).toFixed(3)})`
              : `rgba(52, 211, 153, ${(t * 0.42).toFixed(3)})`;
          ctx.stroke();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 25,
        pointerEvents: 'none'
      }}
    />
  );
}

class SectionBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback ?? null;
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

export default function App() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [categoryCovers, setCategoryCovers] = useState({});
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSubCategory, setSelectedSubCategory] = useState('All');
  const [collectionOpen, setCollectionOpen] = useState(false);
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [navSolid, setNavSolid] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState(() => window.location.hash === '#admin');
  const scrollBarRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    const onHashChange = () => setIsAdminRoute(window.location.hash === '#admin');
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const updateScroll = () => {
      rafRef.current = null;
      const y = window.scrollY;
      setNavSolid((prev) => {
        const next = y > 40;
        return prev === next ? prev : next;
      });
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (scrollBarRef.current) {
        scrollBarRef.current.style.transform = `scaleX(${ratio})`;
      }
    };

    const onScroll = () => {
      if (rafRef.current == null) {
        rafRef.current = window.requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafRef.current != null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  async function loadStorefrontData() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7000);
    try {
      const endpoint = API_BASE_URL ? `${API_BASE_URL}/api/storefront` : '/api/storefront';
      const res = await fetch(endpoint, { cache: 'no-store', signal: controller.signal });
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
          setProducts(data.products.filter((p) => p && typeof p === 'object'));
        }
      }
    } catch {
      // Keep current/default state if backend is sleeping or unreachable
    } finally {
      clearTimeout(timer);
    }
  }

  useEffect(() => {
    loadStorefrontData();
  }, []);

  const safeProducts = useMemo(
    () => (Array.isArray(products) ? products.filter((p) => p && typeof p === 'object') : []),
    [products]
  );

  const activeCategoryObj = useMemo(
    () => CATEGORIES.find((c) => c.name === selectedCategory) || null,
    [selectedCategory]
  );

  const modalProducts = useMemo(() => {
    return safeProducts.filter((p) => {
      const catMatch =
        selectedCategory === 'All' ||
        String(p?.category || '').toLowerCase() === selectedCategory.toLowerCase();
      const subMatch =
        selectedSubCategory === 'All' ||
        String(p?.subCategory || '').toLowerCase() === selectedSubCategory.toLowerCase();
      return catMatch && subMatch;
    });
  }, [safeProducts, selectedCategory, selectedSubCategory]);

  function handleAddToCart(product, qty = 1) {
    if (!product || !product._id) return;
    setCart((prev) => {
      const idx = prev.findIndex((item) => item._id === product._id);
      if (idx > -1) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: (copy[idx].qty || 1) + qty };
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
    () => cart.reduce((sum, item) => sum + (item?.qty || 1), 0),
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
      <div className="min-h-dvh">
        <AdminPanel
          apiBaseUrl={API_BASE_URL}
          resolveAssetUrl={resolveAssetUrl}
          categories={CATEGORIES}
          settings={settings || DEFAULT_SETTINGS}
          categoryCovers={categoryCovers || {}}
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
    <div>
      <SnakeTrailCanvas />

      <div className="scroll-4d-track" aria-hidden="true">
        <div className="scroll-4d-bar" ref={scrollBarRef} />
      </div>

      <nav className={navSolid ? 'solid' : ''}>
        <a
          href="#"
          className="serif"
          onClick={() => {
            setSelectedCategory('All');
            setSelectedSubCategory('All');
          }}
        >
          {settings?.shopName || 'Bartanwala'}
        </a>

        <div className="nav-actions">
          <a href="#admin" className="btn">
            Manage Store <span style={{ opacity: 0.72, fontSize: '11px' }}>(OWNER ONLY)</span>
          </a>
          <button type="button" className="btn" onClick={() => setCartOpen(true)}>
            My list ({cartCount})
          </button>
        </div>
      </nav>

      <header>
        <h1>
          {settings?.heroTitleLine1 || 'For the table,'}
          <span>{settings?.heroTitleLine2 || 'and all behind it.'}</span>
        </h1>
        <p>{settings?.tagline}</p>

        <div className="hero-cards-grid">
          {CATEGORIES.map((cat) => {
            const coverSrc = resolveAssetUrl(categoryCovers?.[cat.name]);
            return (
              <div key={cat.name} className="component-group glass-cat-card">
                <button
                  type="button"
                  className="component-layer"
                  onClick={() => {
                    setSelectedCategory(cat.name);
                    setSelectedSubCategory('All');
                    setCollectionOpen(true);
                  }}
                >
                  <div className="glass-cat-thumb">
                    {coverSrc && (
                      <img
                        src={coverSrc}
                        alt={cat.name}
                        loading="lazy"
                        className="media-frame-img"
                      />
                    )}
                  </div>

                  <div className="glass-cat-footer">
                    <div>
                      <h3>{cat.name}</h3>
                      <div className="glass-cat-callout">
                        <span className="animate-pulse-dot" />
                        <span>{cat.subCount} Sub-Categories</span>
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </header>

      <div className="marq" aria-hidden="true">
        <div>
          <span>{settings?.marqueeText}</span>
          <span>{settings?.marqueeText}</span>
        </div>
      </div>

      <section id="stage">
        <SectionBoundary>
          <Suspense fallback={null}>
            <StageShowcase
              products={safeProducts}
              resolveAssetUrl={resolveAssetUrl}
              onAddToCart={handleAddToCart}
            />
          </Suspense>
        </SectionBoundary>
      </section>

      <section className="s light story-section">
        <h2 style={{ maxWidth: '18ch' }}>{settings?.storyHeading}</h2>
        <p style={{ maxWidth: '46ch', marginTop: '22px' }}>{settings?.storyBody}</p>

        <div className="story-credits-bottom-right">
          <span>{settings?.shopName || 'Bartanwala'}</span>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="story-wa-link"
          >
            {settings?.whatsappCtaText || 'Message us on WhatsApp'}
          </a>
        </div>
      </section>

      <section id="visit" className="s">
        <div>
          <h2>
            {settings?.visitTitleLine1 || 'Come in.'}
            <br />
            <span style={{ fontStyle: 'italic', color: 'var(--ch-gleam)' }}>
              {settings?.visitTitleLine2 || 'Stay for chai.'}
            </span>
          </h2>
          <p style={{ marginTop: '16px', maxWidth: '34ch', opacity: 0.9 }}>
            {settings?.address}
          </p>
          <p style={{ marginTop: '8px', opacity: 0.8 }}>{settings?.hours}</p>
          {settings?.phoneDisplay && (
            <p style={{ marginTop: '8px', opacity: 0.8 }}>{settings.phoneDisplay}</p>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: '16px' }}>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="btn"
            style={{ width: 'fit-content' }}
          >
            {settings?.whatsappCtaText || 'Message us on WhatsApp'}
          </a>
        </div>
      </section>

      {collectionOpen && (
        <div
          className="collection-window-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setCollectionOpen(false);
          }}
        >
          <div className="collection-window">
            <div className="collection-window-head">
              <div>
                <h2>{selectedCategory === 'All' ? 'Full Collection' : selectedCategory}</h2>
              </div>
              <button
                type="button"
                className="window-close-btn"
                onClick={() => setCollectionOpen(false)}
                aria-label="Close collection"
              >
                ×
              </button>
            </div>

            <div className="window-cat-bar">
              {['All', ...CATEGORIES.map((c) => c.name)].map((catName) => (
                <button
                  key={catName}
                  type="button"
                  className={`window-pill ${selectedCategory === catName ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedCategory(catName);
                    setSelectedSubCategory('All');
                  }}
                >
                  {catName}
                </button>
              ))}
            </div>

            {activeCategoryObj?.subCategories?.length > 0 && (
              <div className="window-subcat-bar">
                {['All', ...activeCategoryObj.subCategories].map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    className={`window-pill ${selectedSubCategory === sub ? 'active' : ''}`}
                    onClick={() => setSelectedSubCategory(sub)}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}

            <div className="window-products-grid">
              {modalProducts.length === 0 ? (
                <p style={{ opacity: 0.8, gridColumn: '1 / -1' }}>
                  No products in this selection yet. Open <strong>Manage Store</strong> to add items.
                </p>
              ) : (
                modalProducts.map((p) => {
                  const imgSrc = resolveAssetUrl(p?.imageUrl);
                  return (
                    <div key={p?._id || p?.name} className="panel-3d-slab product-3d-card">
                      <div className="product-3d-img">
                        {imgSrc && (
                          <img
                            src={imgSrc}
                            alt={p?.name || 'Product'}
                            loading="lazy"
                            className="media-frame-img"
                          />
                        )}
                      </div>
                      <div>
                        <h3 style={{ fontSize: '24px', color: 'var(--ch-gleam)' }}>{p?.name}</h3>
                        {p?.description && (
                          <p style={{ fontSize: '13px', opacity: 0.85, marginTop: '6px' }}>
                            {p.description}
                          </p>
                        )}
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px' }}>
                        <div className="card-price-stack">
                          <span className="card-final-price">
                            Rs. {Number(p?.price || 0).toLocaleString('en-IN')}
                          </span>
                          {p?.originalPrice && Number(p.originalPrice) > Number(p?.price) && (
                            <span className="card-cut-price">
                              Rs. {Number(p.originalPrice).toLocaleString('en-IN')}
                            </span>
                          )}
                        </div>
                        <button
                          type="button"
                          className="btn"
                          disabled={p?.inStock === false}
                          onClick={() => handleAddToCart(p, 1)}
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      <SectionBoundary>
        <Suspense fallback={null}>
          <CartDrawer
            open={cartOpen}
            onClose={() => setCartOpen(false)}
            items={cart}
            onUpdateQty={handleUpdateQty}
            shopName={settings?.shopName || 'Bartanwala'}
            whatsappNumber={settings?.whatsappNumber || ''}
            resolveAssetUrl={resolveAssetUrl}
          />
        </Suspense>
      </SectionBoundary>
    </div>
  );
}
