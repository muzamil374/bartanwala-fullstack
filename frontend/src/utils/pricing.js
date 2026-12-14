export function getProductPricing(product = {}) {
  const rawFinal = Number(product.price);
  const rawOriginal = Number(product.originalPrice);

  const hasFinal = Number.isFinite(rawFinal) && rawFinal > 0;
  const hasOriginal = Number.isFinite(rawOriginal) && rawOriginal > 0;

  const finalPrice = hasFinal ? rawFinal : hasOriginal ? rawOriginal : 0;
  const originalPrice = hasOriginal ? rawOriginal : null;

  const hasDiscount =
    originalPrice !== null &&
    finalPrice > 0 &&
    originalPrice > finalPrice;

  const discountPercent = hasDiscount
    ? Math.max(1, Math.round(((originalPrice - finalPrice) / originalPrice) * 100))
    : 0;

  return {
    finalPrice,
    originalPrice,
    hasDiscount,
    discountPercent,
    formattedFinal: 'Rs. ' + Number(finalPrice).toLocaleString('en-IN'),
    formattedOriginal:
      originalPrice !== null ? 'Rs. ' + Number(originalPrice).toLocaleString('en-IN') : ''
  };
}