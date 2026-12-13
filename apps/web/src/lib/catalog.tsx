/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  categories as fallbackCategories,
  categoryMeta,
  galleryItems as fallbackGallery,
  products as fallbackProducts,
} from '../data/site';
import type { Category, GalleryItem, Product, ProductSpecification } from '../data/site';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

type ApiProduct = {
  id: number;
  name: string;
  slug: string;
  shortDescription: string | null;
  description: string;
  saleMode: 'CUSTOM_ORDER' | 'READY_STOCK';
  stockStatus: 'AVAILABLE' | 'OUT_OF_STOCK';
  marketplaceUrl: string | null;
  marketplaceName: string | null;
  isFeatured: boolean;
  category: { id: number; name: string; slug: string };
  images: {
    id: number;
    imageUrl: string;
    altText: string | null;
    isPrimary: boolean;
    sortOrder: number;
  }[];
  specifications: { label: string; value: string; sortOrder: number }[];
};

type ApiCategory = {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
};

type ApiGalleryItem = {
  id: number;
  title: string | null;
  clientName: string | null;
  description: string | null;
  imageUrl: string;
  altText: string;
  sortOrder: number;
  product: { slug: string; name: string; category: { name: string } } | null;
};

type ApiList<T> = { data: T[] };

export type CatalogSource = 'api' | 'fallback';

export type CategoryDetail = {
  name: Category;
  description: string;
  slug: string;
};

type CatalogValue = {
  products: Product[];
  categories: Category[];
  categoryDetails: CategoryDetail[];
  gallery: GalleryItem[];
  loading: boolean;
  source: CatalogSource;
};

const CatalogContext = createContext<CatalogValue | null>(null);

const fallbackCategoryDetails: CategoryDetail[] = categoryMeta.map((item) => ({
  name: item.name,
  description: item.description,
  slug: item.name.toLowerCase().replace(/\s+/g, '-'),
}));

function parseProductionDays(specifications: ProductSpecification[]): number {
  const spec = specifications.find((item) => item.label.toLowerCase().includes('estimasi'));
  const match = spec?.value.match(/(\d+)/);
  return match ? Number(match[1]) : 7;
}

function mapProduct(item: ApiProduct): Product {
  const specifications: ProductSpecification[] = item.specifications
    .slice()
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map(({ label, value }) => ({ label, value }));

  const primaryImage = item.images.find((image) => image.isPrimary) ?? item.images[0];

  return {
    slug: item.slug,
    name: item.name,
    category: item.category.name,
    summary: item.shortDescription ?? item.description,
    description: item.description,
    productionDays: parseProductionDays(specifications),
    saleMode: item.saleMode,
    stockStatus: item.stockStatus,
    marketplaceUrl: item.marketplaceUrl ?? undefined,
    marketplaceName: item.marketplaceName ?? undefined,
    isFeatured: item.isFeatured,
    imageUrl: primaryImage?.imageUrl,
    specifications,
    placeholder: !primaryImage,
  };
}

function mapGalleryItem(item: ApiGalleryItem): GalleryItem {
  const categoryName = item.product?.category?.name;

  return {
    title: item.title ?? item.product?.name ?? 'Hasil produksi',
    clientName: item.clientName ?? undefined,
    description: item.description ?? undefined,
    category: categoryName ?? undefined,
    imageUrl: item.imageUrl,
    placeholder: false,
  };
}

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`);

  if (!response.ok) {
    throw new Error(`Permintaan gagal: ${response.status}`);
  }

  return (await response.json()) as T;
}

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<CatalogValue>({
    products: [],
    categories: [...fallbackCategories],
    categoryDetails: fallbackCategoryDetails,
    gallery: fallbackGallery,
    loading: true,
    source: 'fallback',
  });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [productsResponse, categoriesResponse, galleryResponse] = await Promise.all([
          getJson<ApiList<ApiProduct>>('/api/products?limit=48'),
          getJson<ApiList<ApiCategory>>('/api/categories'),
          getJson<ApiList<ApiGalleryItem>>('/api/gallery?limit=48'),
        ]);

        if (cancelled) {
          return;
        }

        const mappedProducts = productsResponse.data.map(mapProduct);
        const mappedCategories = categoriesResponse.data.map((category) => category.name);
        const mappedCategoryDetails: CategoryDetail[] = [];

        for (const category of categoriesResponse.data) {
          mappedCategoryDetails.push({
            name: category.name,
            description: category.description ?? '',
            slug: category.slug,
          });
        }

        const mappedGallery = galleryResponse.data.map(mapGalleryItem);

        setValue({
          products: mappedProducts.length > 0 ? mappedProducts : fallbackProducts,
          categories: mappedCategories.length > 0 ? mappedCategories : [...fallbackCategories],
          categoryDetails:
            mappedCategoryDetails.length > 0 ? mappedCategoryDetails : fallbackCategoryDetails,
          gallery: mappedGallery.length > 0 ? mappedGallery : fallbackGallery,
          loading: false,
          source: 'api',
        });
      } catch {
        if (cancelled) {
          return;
        }

        setValue({
          products: fallbackProducts,
          categories: [...fallbackCategories],
          categoryDetails: fallbackCategoryDetails,
          gallery: fallbackGallery,
          loading: false,
          source: 'fallback',
        });
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogValue {
  const context = useContext(CatalogContext);

  if (!context) {
    throw new Error('useCatalog harus dipakai di dalam CatalogProvider.');
  }

  return context;
}
