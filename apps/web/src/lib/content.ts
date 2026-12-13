import { useEffect, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:4000';

export type ContentSection = {
  sectionKey: string;
  contentJson: unknown;
  sortOrder: number;
};

export function usePageContent(pageKey: string): { sections: ContentSection[] } {
  const [sections, setSections] = useState<ContentSection[]>([]);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const response = await fetch(`${API_BASE_URL}/api/content/${pageKey}`);

        if (!response.ok) {
          throw new Error(`Permintaan konten gagal: ${response.status}`);
        }

        const payload = (await response.json()) as { data: ContentSection[] };

        if (!cancelled) {
          setSections(payload.data);
        }
      } catch {
        if (!cancelled) {
          setSections([]);
        }
      }
    }

    void load();

    return () => {
      cancelled = true;
    };
  }, [pageKey]);

  return { sections };
}

export function contentString(content: unknown, key: string, fallback: string): string {
  if (content && typeof content === 'object' && key in content) {
    const value = (content as Record<string, unknown>)[key];
    if (typeof value === 'string' && value.trim().length > 0) {
      return value;
    }
  }
  return fallback;
}

export function contentStringList(content: unknown, key: string, fallback: string[]): string[] {
  if (content && typeof content === 'object' && key in content) {
    const value = (content as Record<string, unknown>)[key];
    if (Array.isArray(value)) {
      const items = value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0);
      if (items.length > 0) {
        return items;
      }
    }
  }
  return fallback;
}
