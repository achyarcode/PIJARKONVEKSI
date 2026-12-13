/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  materials as defaultMaterials,
  productionEstimates as defaultProductionEstimates,
  site,
  sizes as defaultSizes,
  techniques as defaultTechniques,
} from '../data/site';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

export type ProductionEstimate = { category: string; days: number };

export type SiteSettings = {
  businessName: string;
  whatsappDisplay: string;
  whatsappUrl: string;
  instagramHandle: string;
  instagramUrl: string;
  tiktokHandle: string;
  tiktokUrl: string;
  email: string;
  address: string;
  operatingHours: string;
  closedNote: string;
  mapsQuery: string;
  materials: string[];
  sizes: string[];
  techniques: string[];
  minOrder: number;
  productionEstimates: ProductionEstimate[];
  sizeChartUrl: string;
  aboutSummary: string;
};

function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  return digits;
}

function toWhatsappUrl(value: string): string {
  const normalized = normalizePhone(value);
  return normalized ? `https://wa.me/${normalized}` : site.whatsapp.url;
}

function handleFromUrl(value: string, fallback: string): string {
  if (!value) {
    return fallback;
  }
  if (value.startsWith('@')) {
    return value;
  }
  try {
    const url = new URL(value);
    const last = url.pathname.split('/').filter(Boolean).pop();
    return last ? `@${last}` : fallback;
  } catch {
    return value.startsWith('@') ? value : `@${value}`;
  }
}

function splitList(value: string, fallback: string[]): string[] {
  if (!value) {
    return fallback;
  }

  const items = value
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);

  return items.length > 0 ? items : fallback;
}

function parsePositiveNumber(value: string, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseProductionEstimates(
  value: string,
  fallback: ProductionEstimate[],
): ProductionEstimate[] {
  if (!value) {
    return fallback;
  }

  try {
    const parsed: unknown = JSON.parse(value);

    if (Array.isArray(parsed)) {
      const items: ProductionEstimate[] = [];

      for (const item of parsed) {
        if (!item || typeof item !== 'object') {
          continue;
        }

        const category = (item as { category?: unknown }).category;
        const days = (item as { days?: unknown }).days;

        if (
          typeof category === 'string' &&
          category.trim().length > 0 &&
          typeof days === 'number' &&
          Number.isInteger(days) &&
          days > 0
        ) {
          items.push({ category, days });
        }
      }

      if (items.length > 0) {
        return items;
      }
    }
  } catch {
    // Gunakan fallback jika JSON tidak valid.
  }

  return fallback;
}

const fallback: SiteSettings = {
  businessName: site.name,
  whatsappDisplay: site.whatsapp.display,
  whatsappUrl: site.whatsapp.url,
  instagramHandle: site.instagram.handle,
  instagramUrl: site.instagram.url,
  tiktokHandle: site.tiktok.handle,
  tiktokUrl: site.tiktok.url,
  email: site.email,
  address: site.address,
  operatingHours: site.hours,
  closedNote: site.closedNote,
  mapsQuery: site.mapsQuery,
  materials: [...defaultMaterials],
  sizes: [...defaultSizes],
  techniques: [...defaultTechniques],
  minOrder: 100,
  productionEstimates: defaultProductionEstimates.map((item) => ({ ...item })),
  sizeChartUrl: '',
  aboutSummary: site.description,
};

type SettingsValue = {
  settings: SiteSettings;
  whatsappLink: (message?: string) => string;
};

const SettingsContext = createContext<SettingsValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<SiteSettings>(fallback);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/business-settings/public`);

        if (!response.ok) {
          throw new Error('Gagal memuat pengaturan.');
        }

        const payload = (await response.json()) as {
          data: Record<string, string | null>;
        };
        const data = payload.data;

        if (cancelled) {
          return;
        }

        setSettings({
          businessName: data.business_name || fallback.businessName,
          whatsappDisplay: data.whatsapp_number || fallback.whatsappDisplay,
          whatsappUrl: data.whatsapp_number
            ? toWhatsappUrl(data.whatsapp_number)
            : fallback.whatsappUrl,
          instagramHandle: data.instagram_url
            ? handleFromUrl(data.instagram_url, fallback.instagramHandle)
            : fallback.instagramHandle,
          instagramUrl: data.instagram_url || fallback.instagramUrl,
          tiktokHandle: data.tiktok_url
            ? handleFromUrl(data.tiktok_url, fallback.tiktokHandle)
            : fallback.tiktokHandle,
          tiktokUrl: data.tiktok_url || fallback.tiktokUrl,
          email: data.email || fallback.email,
          address: data.address || fallback.address,
          operatingHours: data.operating_hours || fallback.operatingHours,
          closedNote: data.closed_note || fallback.closedNote,
          mapsQuery: data.maps_query || fallback.mapsQuery,
          materials: splitList(data.product_materials ?? '', fallback.materials),
          sizes: splitList(data.product_sizes ?? '', fallback.sizes),
          techniques: splitList(data.product_techniques ?? '', fallback.techniques),
          minOrder: parsePositiveNumber(data.min_order_qty ?? '', fallback.minOrder),
          productionEstimates: parseProductionEstimates(
            data.production_estimates ?? '',
            fallback.productionEstimates,
          ),
          sizeChartUrl: data.size_chart_url || '',
          aboutSummary: data.about_summary || fallback.aboutSummary,
        });
      } catch {
        // Gunakan fallback statis jika API tidak tersedia.
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, []);

  function whatsappLink(message?: string): string {
    return message
      ? `${settings.whatsappUrl}?text=${encodeURIComponent(message)}`
      : settings.whatsappUrl;
  }

  return (
    <SettingsContext.Provider value={{ settings, whatsappLink }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsValue {
  const context = useContext(SettingsContext);

  if (!context) {
    throw new Error('useSettings harus dipakai di dalam SettingsProvider.');
  }

  return context;
}
