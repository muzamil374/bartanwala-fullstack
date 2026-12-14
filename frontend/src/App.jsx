import { useEffect, useRef, useState } from 'react';
import TubesCursorEffect from './components/TubesCursorEffect';
import StageShowcase from './components/StageShowcase';
import CartDrawer from './components/CartDrawer';
import AdminPanel, { CATEGORY_TREE } from './components/AdminPanel';
import { getProductPricing } from './utils/pricing';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function resolveProductSubCategory(product) {
  const cat = product.category;
  const validSubs = CATEGORY_TREE[cat] || [];
  const rawSub = String(product.subCategory || '').trim();

  if (rawSub && validSubs.includes(rawSub)) {
    return rawSub;
  }

  const namePart = String(product.name || '');
  const descPart = String(product.description || '');
  const text = (namePart + ' ' + descPart).toLowerCase();

  if (cat === 'Electric Appliances') {
    if (text.includes('fridge') || text.includes('refrigerator')) return 'Refrigerators';
    if (text.includes('wash')) return 'Washing Machines';
    if (text.includes('microwave') || text.includes('oven')) return 'Microwave Ovens';
    if (text.includes('mixer') || text.includes('grinder')) return 'Mixer Grinders';
    if (text.includes('kettle')) return 'Electric Kettles';
    if (text.includes('induction') || text.includes('cooktop')) return 'Induction Cooktops';
    if (text.includes('toaster')) return 'Pop-up Toasters';
    if (text.includes('iron') || text.includes('geyser')) return 'Irons & Geysers';
    return validSubs[0] || 'Refrigerators';
  }

  if (cat === 'Crockery & Tableware') {
    if (text.includes('tea')) return 'Bone China Tea Sets';
    if (text.includes('dinner')) return 'Dinner Sets';
    if (text.includes('bowl') || text.includes('platter')) return 'Bowls & Platters';
    if (text.includes('cup') || text.includes('mug')) return 'Cups & Mugs';
    if (text.includes('glass') || text.includes('tumbler')) return 'Glassware & Tumblers';
    return validSubs[0] || 'Dinner Sets';
  }

  if (cat === 'Cookware & Kitchen') {
    if (text.includes('cooker')) return 'Pressure Cookers';
    if (text.includes('kadhai') || text.includes('tawa')) return 'Kadhai & Tawa';
    if (text.includes('non-stick') || text.includes('pan')) return 'Non-Stick Cookware';
    if (text.includes('container') || text.includes('storage')) return 'Storage Containers';
    return validSubs[0] || 'Pressure Cookers';
  }

  if (cat === 'Home & Gifting') {
    if (text.includes('flask') || text.includes('thermos')) return 'Flasks & Thermos';
    if (text.includes('tray')) return 'Serving Trays';
    return validSubs[0] || 'Wedding Gift Sets';
  }

  return rawSub || 'General';
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({});
  const [categoryCovers, setCategoryCovers] = useState({});
  const [cart, setCart] = useState({});
  const [bagOpen, setBagOpen] = useState(false);
  const [solidNav, setSolidNav] = useState(false);

  const scrollBarRef = useRef(null);
  const solidNavRef = useRef(false);

  const [activeTabCat, setActiveTabCat] = useState(null);
  const [windowCategory, setWindowCategory] = useState(null);
  const [windowSubCategory, setWindowSubCategory] = useState('All');
  const [windowSearch, setWindowSearch] = useState('');
  const [closingWindow, setClosingWindow] = useState(false);

  const [isAdmin, setIsAdmin] = useState(window.location.hash === '#admin');

  const fetchStorefront = async () => {
    try {
      const res = await fetch(API_BASE + '/api/storefront');
      const data = await res.json();
      setProducts(data.products || []);
      setSettings(data.settings || {});
      setCategoryCovers(data.categoryCovers || {});
    } catch (err) {
      console.error('Failed to load storefront from backend:', err);
    }
  };

  useEffect(() => {
    fetchStorefront();
    let rafId = null;

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const nextSolid = window.scrollY > 40;
        if (nextSolid !== solidNavRef.current) {
          solidNavRef.current = nextSolid;
          setSolidNav(nextSolid);
        }
        if (scrollBarRef.current) {
          const docHeight = document.documentElement.scrollHeight - window.innerHeight;
          const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
          scrollBarRef.current.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
        }
      });
    };

    const onHash = () => setIsAdmin(window.location.hash === '#admin');
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('hashchange', onHash);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('hashchange', onHash);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.component-group') && !windowCategory) {
        setActiveTabCat(null);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [windowCategory]);

  const addToCart = (product) => {
    setCart((prev) => ({
      ...prev,
      [product._id]: {
        product,
        qty: (prev[product._id]?.qty || 0) + 1
      }
    }));
  };

  const updateQty = (id, delta) => {
    setCart((prev) => {
      const next = { ...prev };
      if (!next[id]) return prev;
      if (next[id].qty + delta <= 0) delete next[id];
      else next[id] = { ...next[id], qty: next[id].qty + delta };
      return next;
    });
  };

  const openCollectionWindow = (catName, subName = 'All') => {
    setActiveTabCat(catName);
    setClosingWindow(false);
    setTimeout(() => {
      setWindowCategory(catName);
      setWindowSubCategory(subName);
      setWindowSearch('');
    }, 320);
  };

  const closeCollectionWindow = () => {
    setClosingWindow(true);
    setTimeout(() => {
      setWindowCategory(null);
      setClosingWindow(false);
      setActiveTabCat(null);
    }, 150);
  };

  if (isAdmin) {
    return (
      <AdminPanel
        apiBase={API_BASE}
        products={products}
        settings={settings}
        categoryCovers={categoryCovers}
        refreshData={fetchStorefront}
        onExit={() => {
          window.location.hash = '';
          setIsAdmin(false);
        }}
      />
    );
  }

  const totalCount = Object.values(cart).reduce((sum, item) => sum + item.qty, 0);
  const mainCategories = Object.keys(CATEGORY_TREE);

  const normalizedProducts = products.map((p) => ({
    ...p,
    resolvedSubCategory: resolveProductSubCategory(p)
  }));

  const windowSubTabs =
    windowCategory && CATEGORY_TREE[windowCategory] ? ['All', ...CATEGORY_TREE[windowCategory]] : ['All'];

  const windowProducts = normalizedProducts.filter((p) => {
    const matchesCat = !windowCategory || p.category === windowCategory;
    const matchesSub =
      windowSubCategory === 'All' || p.resolvedSubCategory === windowSubCategory;
    const matchesSearch =
      !windowSearch.trim() ||
      p.name.toLowerCase().includes(windowSearch.toLowerCase()) ||
      p.description.toLowerCase().includes(windowSearch.toLowerCase()) ||
      p.resolvedSubCategory.toLowerCase().includes(windowSearch.toLowerCase());
    return matchesCat && matchesSub && matchesSearch;
  });

  const heroLine1 = settings.heroTitleLine1 || 'For the table,';
  const heroLine2 = settings.heroTitleLine2 || 'and all behind it.';
  const visitLine1 = settings.visitTitleLine1 || 'Come in.';
  const visitLine2 = settings.visitTitleLine2 || 'Stay for chai.';
  const whatsappCta = settings.whatsappCtaText || 'Message us on WhatsApp';
  const storyHeading =
    settings.storyHeading || 'A house is remembered by the way it serves its guests.';
  const storyBody =
    settings.storyBody ||
    'Hold a cup to the light. Feel the weight of a plate. Hear a mixer before you buy it. Visit us and test everything with your own hands.';
  const cleanWaNumber = String(settings.whatsappNumber || '').replace(/\D/g, '');

  return (
    <>
      <div className="scroll-4d-track" aria-hidden="true">
        <div ref={scrollBarRef} className="scroll-4d-bar" style={{ transform: 'scaleX(0)' }} />
      </div>

      <nav className={solidNav ? 'solid' : ''}>
        <a className="serif" href="#top">
          {settings.shopName || 'Bartanwala'}
        </a>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            className="btn"
            onClick={() => {
              window.location.hash = 'admin';
              setIsAdmin(true);
            }}
          >
            <span>Manage Store</span>
            <span style={{ fontSize: 10, opacity: 0.78, letterSpacing: '0.06em' }}>
              (OWNER ONLY)
            </span>
          </button>
          <button className="btn" onClick={() => setBagOpen(true)}>
            My list ({totalCount})
          </button>
        </div>
      </nav>

      <header id="top">
        <TubesCursorEffect />
        <h1 style={{ position: 'relative', zIndex: 3 }}>
          {heroLine1}
          <span>{heroLine2}</span>
        </h1>
        <p style={{ position: 'relative', zIndex: 3 }}>
          {settings.tagline ||
            'Fine crockery and dependable appliances, chosen piece by piece for homes that love to host.'}
        </p>

        <div className="hero-cards-grid" style={{ position: 'relative', zIndex: 3 }}>
          {mainCategories.map((cat) => {
            const coverUrl =
              categoryCovers[cat] ||
              products.find((p) => p.category === cat && p.imageUrl)?.imageUrl ||
              '';
            const subCount = (CATEGORY_TREE[cat] || []).length;
            const isSelected = activeTabCat === cat;

            return (
              <div
                key={cat}
                className={'component-group ' + (isSelected ? 'active-component' : '')}
              >
                <button
                  type="button"
                  className="component-layer glass-cat-card"
                  onClick={() => openCollectionWindow(cat, 'All')}
                >
                  <div className="explode-base" aria-hidden="true" />
                  <div className="explode-rim" aria-hidden="true" />

                  <div className="glass-cat-thumb">
                    {coverUrl ? (
                      <img src={API_BASE + coverUrl} alt={cat} className="media-frame-img" />
                    ) : (
                      <span className="serif" style={{ fontSize: 22, color: 'var(--ch-bright)' }}>
                        {cat}
                      </span>
                    )}
                  </div>

                  <div className="glass-cat-footer">
                    <div>
                      <h3>{cat}</h3>
                      <div className="glass-cat-callout">
                        <span className="animate-pulse-dot" aria-hidden="true" />
                        <span>{subCount} Sub-Categories</span>
                      </div>
                    </div>

                    <div className="info-panel" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <svg
                        width="22"
                        height="12"
                        viewBox="0 0 22 12"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          className="label-line"
                          d="M1 6H20"
                          stroke="#e8cf97"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span className="info-panel-pill">Open →</span>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </header>

      {windowCategory && (
        <div
          className={'collection-window-backdrop ' + (closingWindow ? 'closing' : '')}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeCollectionWindow();
          }}
        >
          <div
            className="collection-window"
            role="dialog"
            aria-modal="true"
            aria-label={windowCategory}
          >
            <div className="collection-window-head">
              <div>
                <small
                  style={{
                    color: 'var(--ch)',
                    letterSpacing: '0.12em',
                    textTransform: 'uppercase'
                  }}
                >
                  {windowCategory}
                </small>
                <h2>{windowCategory}</h2>
              </div>
              <button
                type="button"
                className="window-close-btn"
                aria-label="Close"
                onClick={closeCollectionWindow}
              >
                ×
              </button>
            </div>

            <div className="window-cat-bar" role="tablist" aria-label="Switch category">
              {mainCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={windowCategory === cat}
                  className={'window-pill ' + (windowCategory === cat ? 'active' : '')}
                  onClick={() => {
                    setActiveTabCat(cat);
                    setWindowCategory(cat);
                    setWindowSubCategory('All');
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="window-subcat-bar" role="tablist" aria-label="Sub-categories">
              {windowSubTabs.map((sub) => (
                <button
                  key={sub}
                  type="button"
                  role="tab"
                  aria-selected={windowSubCategory === sub}
                  className={'window-pill ' + (windowSubCategory === sub ? 'active' : '')}
                  onClick={() => setWindowSubCategory(sub)}
                >
                  {sub}
                </button>
              ))}
            </div>

            <div style={{ maxWidth: 380 }}>
              <input
                type="text"
                placeholder="Search..."
                value={windowSearch}
                onChange={(e) => setWindowSearch(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  border: '1px solid rgba(203, 172, 110, 0.45)',
                  background: 'rgba(5, 16, 12, 0.75)',
                  color: 'var(--iv)',
                  font: 'inherit'
                }}
              />
            </div>

            <div className="window-products-grid">
              {windowProducts.length === 0 ? (
                <p style={{ padding: '24px 0', opacity: 0.85 }}>No product found</p>
              ) : (
                windowProducts.map((p) => {
                  const pricing = getProductPricing(p);
                  return (
                    <div key={p._id} className="panel-3d-slab product-3d-card">
                      <div>
                        <div className="product-3d-img">
                          {p.imageUrl ? (
                            <img src={API_BASE + p.imageUrl} alt={p.name} className="media-frame-img" />
                          ) : (
                            <span className="serif" style={{ fontSize: 20, opacity: 0.75 }}>
                              {p.name}
                            </span>
                          )}
                        </div>
                        <div style={{ marginTop: 12 }}>
                          <small style={{ color: 'var(--ch-bright)', fontSize: 12 }}>
                            {p.resolvedSubCategory}
                          </small>
                          <h3 style={{ fontSize: 24, margin: '2px 0 6px' }}>{p.name}</h3>
                          <p style={{ fontSize: 13, opacity: 0.82 }}>{p.description}</p>
                        </div>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          paddingTop: 10,
                          borderTop: '1px solid rgba(203, 172, 110, 0.2)'
                        }}
                      >
                        <div className="card-price-stack">
                          <span className="card-final-price">{pricing.formattedFinal}</span>
                          {pricing.hasDiscount && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                              <del className="card-cut-price">{pricing.formattedOriginal}</del>
                              <span className="price-discount-badge sm">
                                {pricing.discountPercent}% OFF
                              </span>
                            </div>
                          )}
                        </div>
                        <button
                          className="btn"
                          disabled={!p.inStock}
                          onClick={() => addToCart(p)}
                        >
                          {p.inStock ? 'Add' : 'Sold Out'}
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

      <StageShowcase products={normalizedProducts} apiBase={API_BASE} onAdd={addToCart} />

      <section className="s" id="visit">
        <h2>
          {visitLine1}
          <br />
          <i>{visitLine2}</i>
        </h2>
        <div>
          <p>
            {settings.address || 'Main Market, Heritage Chowk'}
            <br />
            {settings.hours || '10 am to 8 pm, Monday to Saturday'}
          </p>
          {cleanWaNumber && (
            <p style={{ marginTop: 24 }}>
              <a
                className="btn"
                href={'https://wa.me/' + cleanWaNumber}
                target="_blank"
                rel="noopener noreferrer"
              >
                {whatsappCta}
              </a>
            </p>
          )}
        </div>
      </section>

      <div className="marq serif" aria-hidden="true">
        <div>
          {(
            settings.marqueeText ||
            'Crockery ✦ Electric Appliances ✦ Refrigerators ✦ Washing Machines ✦ Cookware ✦ Mixers ✦ Kettles ✦ '
          ).repeat(4)}
        </div>
      </div>

      <section className="s light story-section">
        <h2 style={{ maxWidth: '14em' }}>{storyHeading}</h2>
        <p style={{ maxWidth: '34em', marginTop: 28 }}>{storyBody}</p>

        <div className="story-credits-bottom-right">
          <span>DEVELOPED AND DESIGNED BY MUZAMIL MEHRAJ</span>
          <a
            href="https://wa.me/919149702986"
            target="_blank"
            rel="noopener noreferrer"
            className="story-wa-link"
          >
            WHATSAPP ON &quot;9149702986&quot;
          </a>
        </div>
      </section>

      <CartDrawer
        open={bagOpen}
        onClose={() => setBagOpen(false)}
        cart={cart}
        onUpdateQty={updateQty}
        whatsappNumber={cleanWaNumber}
      />
    </>
  );
}