import { getProductPricing } from '../utils/pricing';

export default function CartDrawer({ open, onClose, cart, onUpdateQty, whatsappNumber }) {
  const items = Object.values(cart);
  const total = items.reduce(
    (sum, { product, qty }) => sum + getProductPricing(product).finalPrice * qty,
    0
  );
  const originalTotal = items.reduce(
    (sum, { product, qty }) => {
      const p = getProductPricing(product);
      return sum + (p.originalPrice || p.finalPrice) * qty;
    },
    0
  );
  const savings = Math.max(0, originalTotal - total);

  const lines = items.map(({ product, qty }) => {
    const p = getProductPricing(product);
    const lineSub = p.finalPrice * qty;
    const origPart = p.hasDiscount ? ' (MRP Rs. ' + Number(p.originalPrice).toLocaleString('en-IN') + ')' : '';
    return (
      '• ' +
      product.name +
      ' x' +
      qty +
      origPart +
      ' — Rs. ' +
      lineSub.toLocaleString('en-IN')
    );
  });

  const waText = encodeURIComponent(
    'Hello Bartanwala! I would like to enquire about these items:\n\n' +
      lines.join('\n') +
      '\n\nTotal: Rs. ' +
      total.toLocaleString('en-IN') +
      (savings > 0 ? '\nYou save: Rs. ' + savings.toLocaleString('en-IN') : '')
  );

  return (
    <aside id="bag" className={open ? 'open' : ''} aria-label="Selected items list">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 20
        }}
      >
        <h3 style={{ fontSize: 30 }}>My list</h3>
        <button className="btn" type="button" onClick={onClose}>
          Close
        </button>
      </div>

      {items.length === 0 ? (
        <p style={{ opacity: 0.72 }}>
          No items added yet. Add crockery or appliances from the showcase or price list.
        </p>
      ) : (
        <>
          {items.map(({ product, qty }) => {
            const p = getProductPricing(product);
            return (
              <div
                key={product._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  padding: '14px 0',
                  borderBottom: '1px solid rgba(232, 207, 151, 0.2)'
                }}
              >
                <div>
                  <strong style={{ display: 'block' }}>{product.name}</strong>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
                    <span style={{ color: 'var(--ch-gleam)', fontWeight: 600 }}>
                      {p.formattedFinal}
                    </span>
                    {p.hasDiscount && (
                      <>
                        <del style={{ fontSize: 12, opacity: 0.65 }}>{p.formattedOriginal}</del>
                        <span className="price-discount-badge sm">{p.discountPercent}% OFF</span>
                      </>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button
                    className="btn"
                    type="button"
                    style={{ padding: '4px 10px' }}
                    onClick={() => onUpdateQty(product._id, -1)}
                  >
                    −
                  </button>
                  <span>{qty}</span>
                  <button
                    className="btn"
                    type="button"
                    style={{ padding: '4px 10px' }}
                    onClick={() => onUpdateQty(product._id, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            );
          })}

          <div style={{ marginTop: 22, paddingTop: 14, borderTop: '1px solid rgba(232, 207, 151, 0.35)' }}>
            {savings > 0 && (
              <p style={{ fontSize: 13, color: '#6ee7b7', marginBottom: 6 }}>
                Total Savings: Rs. {savings.toLocaleString('en-IN')}
              </p>
            )}
            <div style={{ fontSize: 22, fontFamily: 'Cormorant Garamond, serif', color: 'var(--ch-gleam)' }}>
              Total: Rs. {total.toLocaleString('en-IN')}
            </div>

            <a
              className="btn"
              style={{ width: '100%', marginTop: 16 }}
              href={'https://wa.me/' + whatsappNumber + '?text=' + waText}
              target="_blank"
              rel="noopener noreferrer"
            >
              Send List on WhatsApp
            </a>
          </div>
        </>
      )}
    </aside>
  );
}