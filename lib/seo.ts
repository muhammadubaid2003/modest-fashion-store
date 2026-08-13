export function generateProductJsonLd(product: any, storeName = 'HAYAH Modest Wear') {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://hayah.pk';
  const price = product.salePrice || product.regularPrice;

  return {
    '@context': 'https://schema.org/',
    '@type': 'Product',
    name: product.name,
    image: product.images?.map((img: any) => img.url) || [],
    description: product.description,
    sku: product.sku,
    brand: {
      '@type': 'Brand',
      name: storeName,
    },
    offers: {
      '@type': 'Offer',
      url: `${baseUrl}/products/${product.slug}`,
      priceCurrency: 'PKR',
      price,
      itemCondition: 'https://schema.org/NewCondition',
      availability:
        product.variants?.some((v: any) => v.stockQuantity > 0)
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
    aggregateRating:
      product.reviews && product.reviews.length > 0
        ? {
            '@type': 'AggregateRating',
            ratingValue: (
              product.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) /
              product.reviews.length
            ).toFixed(1),
            reviewCount: product.reviews.length,
          }
        : undefined,
  };
}

export function generateOrganizationJsonLd(storeName = 'HAYAH Modest Wear') {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://hayah.pk';

  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: storeName,
    url: baseUrl,
    logo: `${baseUrl}/logo.png`,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+92-300-1234567',
      contactType: 'customer service',
      areaServed: 'PK',
      availableLanguage: ['en', 'ur'],
    },
  };
}
