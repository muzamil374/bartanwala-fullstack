import { useEffect, useState } from 'react';
import { getProductPricing } from '../utils/pricing';

export default function StageShowcase({
  products = [],
  apiBase,
  onAdd
}) {
  const [order, setOrder] = useState([]);
  const [droppingIdx, setDroppingIdx] = useState(null);
  const [paused, setPaused] = useState(false);
  const [addedId, setAddedId] = useState(null);

  useEffect(() => {
    setOrder(products.map((_, idx) => idx));
    setDroppingIdx(null);
  }, [products]);

  const swapFrontToBack = () => {
    if (order.length <= 1 || droppingIdx !== null) return;
    const currentFront = order[0];
    setDroppingIdx(currentFront);

    setTimeout(() => {
      setOrder((prev) => {
        if (prev.length <= 1) return prev;
        const [first, ...rest] = prev;
        return [...rest, first];
      });
      setDroppingIdx(null);
    }, 340);
  };

  const handleCardClick = (productIdx, stackPos) => {
    if (droppingIdx !== null) return;
    if (stackPos === 0) {
      swapFrontToBack();
      return;
    }
    setOrder((prev) => {
      const idx = prev.indexOf(productIdx);
      if (idx <= 0) return prev;
      return [...prev.slice(idx), ...prev.slice(0, idx)];
    });
  };

  useEffect(() => {
    if (paused || order.length <= 1) return;
    const interval = setInterval(swapFrontToBack, 4800);
    return () => clearInterval(interval);
  }, [paused, order, droppingIdx]);

  const scrollToShopDetails = () => {
    const el = document.getElementById('visit');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  if (!products.length) {
    return (
      <section id="stage">
        <div className="stage-grid">
          <div className="panel-3d-slab stage-card">
            <div>
              <small
                style={{
                  color: 'var(--ch-bright)',
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase'
                }}
              >
                FEATURED SHOWCASE
              </small>
              <h3>Signature Pieces</h3>
              <p>
                Add crockery, cookware, or electrical appliances in Manage Store to spotlight them
                here with live pricing and 3D Card Swap.
              </p>
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <a className="btn" href="#admin">
                  Open Manage Store
                </a>
                <button className="btn" type="button" onClick={scrollToShopDetails}>
                  Shop Details &amp; Address ↓
                </button>
              </div>
            </div>
          </div>

          <div id="arch">
            <div id="win">
              <div className="serif" style={{ fontSize: 26, position: 'relative', zIndex: 3 }}>
                Bartanwala Stage
                <small
                  style={{
                    display: 'block',
                    font: '400 13px Plus Jakarta Sans',
                    opacity: 0.78,
                    marginTop: 8
                  }}
                >
                  Ready for your first product
                </small>
              </div>
            </div>
          </div>

          <div className="cardswap-column">
            <div className="panel-3d-slab stage-card">
              <small
                style={{
                  color: 'var(--ch-bright)',
                  letterSpacing: '0.09em',
                  textTransform: 'uppercase'
                }}
              >
                3D CARD SWAP · 0 / 0
              </small>
              <h3 style={{ fontSize: 30 }}>Interactive Stack</h3>
              <p style={{ marginBottom: 0 }}>
                Once products are added in Manage Store, cards stack in 3D here and sync with the
                arch display.
              </p>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const activeProductIdx = order[0] ?? 0;
  const active = products[activeProductIdx] || products[0];
  const activePricing = getProductPricing(active);
  const subLabel = active.resolvedSubCategory || active.subCategory;
  const stackItems = order.slice(0, Math.min(4, order.length));

  return (
    <section id="stage" style={{ '--room': active.roomColor || '#0b2a22' }}>
      <div className="stage-grid">
        <div className="panel-3d-slab stage-card">
          <div>
            <small
              style={{
                color: 'var(--ch-bright)',
                letterSpacing: '0.12em',
                textTransform: 'uppercase'
              }}
            >
              {active.category}
              {subLabel ? ' › ' + subLabel : ''}
            </small>
            <h3>{active.name}</h3>
            <p>{active.description}</p>

            <div className="price-lockup" id="price">
              <span className="price-final">{activePricing.formattedFinal}</span>
              {activePricing.hasDiscount && (
                <>
                  <span className="price-original">{activePricing.formattedOriginal}</span>
                  <span className="price-discount-badge">{activePricing.discountPercent}% OFF</span>
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <button
                className="btn"
                disabled={!active.inStock}
                onClick={() => {
                  onAdd(active);
                  setAddedId(active._id);
                  setTimeout(() => setAddedId(null), 1200);
                }}
              >
                {!active.inStock
                  ? 'Out of stock'
                  : addedId === active._id
                  ? 'Added to list'
                  : 'Add to my list'}
              </button>
              <button className="btn" type="button" onClick={scrollToShopDetails}>
                Shop Details &amp; Address ↓
              </button>
            </div>
          </div>
        </div>

        <div id="arch">
          <div id="win">
            {active.imageUrl ? (
              <img key={active._id} src={apiBase + active.imageUrl} alt={active.name} />
            ) : (
              <div className="serif" style={{ fontSize: 24, position: 'relative', zIndex: 3 }}>
                {active.name}
                <small
                  style={{
                    display: 'block',
                    font: '400 13px Plus Jakarta Sans',
                    opacity: 0.78,
                    marginTop: 8
                  }}
                >
                  Upload photo in Manage Store
                </small>
              </div>
            )}

            <div className="arch-caption-badge">
              <strong>{active.name}</strong>
              <span className="arch-price-group">
                {activePricing.hasDiscount && (
                  <del className="arch-old-price">{activePricing.formattedOriginal}</del>
                )}
                <span>{activePricing.formattedFinal}</span>
                {activePricing.hasDiscount && (
                  <em className="arch-disc-tag">{activePricing.discountPercent}% OFF</em>
                )}
              </span>
            </div>
          </div>
        </div>

        <div className="cardswap-column">
          <div className="cardswap-header">
            <small
              style={{
                color: 'var(--ch-bright)',
                letterSpacing: '0.09em',
                textTransform: 'uppercase',
                fontWeight: 600
              }}
            >
              3D CARD SWAP · {activeProductIdx + 1} / {products.length}
            </small>
            {products.length > 1 && (
              <button
                type="button"
                className="btn"
                style={{ padding: '7px 16px', fontSize: 12 }}
                onClick={swapFrontToBack}
              >
                Next Card →
              </button>
            )}
          </div>

          <div
            className="cardswap-deck"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            {stackItems.map((prodIdx, stackPos) => {
              const item = products[prodIdx];
              if (!item) return null;

              const pricing = getProductPricing(item);
              const isDropping = droppingIdx === prodIdx;
              const tx = isDropping ? 32 : stackPos * 28;
              const ty = isDropping ? 135 : -stackPos * 28;
              const scale = isDropping ? 0.92 : Math.max(0.84, 1 - stackPos * 0.05);
              const opacity = isDropping ? 0 : Math.max(0.45, 1 - stackPos * 0.18);
              const zIndex = isDropping ? 0 : stackItems.length - stackPos;

              return (
                <button
                  key={item._id}
                  type="button"
                  className={'cardswap-card ' + (stackPos === 0 ? 'is-front' : '')}
                  style={{
                    zIndex,
                    opacity,
                    transform:
                      'translate3d(' +
                      tx +
                      'px, ' +
                      ty +
                      'px, 0) scale(' +
                      scale +
                      ') skewY(-2deg)'
                  }}
                  onClick={() => handleCardClick(prodIdx, stackPos)}
                >
                  <div className="cardswap-top">
                    <span className="cardswap-index">
                      0{stackPos + 1} / {item.resolvedSubCategory || item.subCategory || item.category}
                    </span>
                    <span className="cardswap-price-wrap">
                      {pricing.hasDiscount && (
                        <del className="cardswap-old-price">{pricing.formattedOriginal}</del>
                      )}
                      <span className="cardswap-price">{pricing.formattedFinal}</span>
                      {pricing.hasDiscount && (
                        <span className="cardswap-disc">{pricing.discountPercent}% OFF</span>
                      )}
                    </span>
                  </div>

                  <div className="cardswap-body">
                    {item.imageUrl && (
                      <div className="cardswap-thumb">
                        <img
                          src={apiBase + item.imageUrl}
                          alt={item.name}
                          className="media-frame-img"
                        />
                      </div>
                    )}
                    <div className="cardswap-meta">
                      <strong>{item.name}</strong>
                      <small>{item.description}</small>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}