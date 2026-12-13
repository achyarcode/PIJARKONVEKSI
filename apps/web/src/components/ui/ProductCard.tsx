import { Link } from 'react-router-dom';
import type { Product } from '../../data/site';
import { Badge } from './Badge';
import { PlaceholderVisual } from './PlaceholderVisual';

function ctaLabel(product: Product): string {
  if (product.saleMode !== 'READY_STOCK') {
    return 'Hubungi untuk penawaran';
  }

  if (product.stockStatus === 'OUT_OF_STOCK') {
    return 'Stok habis';
  }

  if (!product.marketplaceUrl) {
    return 'Link marketplace menyusul';
  }

  return `Beli di ${product.marketplaceName ?? 'Marketplace'}`;
}

export function ProductCard({ product }: { product: Product }) {
  const isReadyStock = product.saleMode === 'READY_STOCK';
  const isOutOfStock = product.stockStatus === 'OUT_OF_STOCK';

  return (
    <Link
      to={`/products/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl border border-neutral-200 bg-white transition duration-300 hover:-translate-y-1 hover:border-brand-300 hover:shadow-xl"
    >
      {product.imageUrl ? (
        <img
          src={product.imageUrl}
          alt={product.name}
          className="aspect-[4/3] w-full object-cover"
          loading="lazy"
        />
      ) : (
        <PlaceholderVisual label={product.name} className="rounded-none" />
      )}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="light">{product.category}</Badge>
          {isReadyStock ? (
            <>
              <Badge tone="brand">Ready Stock</Badge>
              <Badge tone={isOutOfStock ? 'danger' : 'success'}>
                {isOutOfStock ? 'Habis' : 'Tersedia'}
              </Badge>
            </>
          ) : (
            <Badge>~{product.productionDays} hari</Badge>
          )}
        </div>
        <h3 className="mt-3 text-lg font-bold text-ink-900 group-hover:text-brand-700">
          {product.name}
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral-600">{product.summary}</p>
        <div
          className={`mt-4 flex items-center justify-between text-sm font-semibold ${
            isOutOfStock ? 'text-neutral-400' : 'text-brand-700'
          }`}
        >
          <span>{ctaLabel(product)}</span>
          <span aria-hidden>→</span>
        </div>
      </div>
    </Link>
  );
}
