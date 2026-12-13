import { useEffect } from 'react';
import { site } from '../data/site';

export function usePageTitle(title: string): void {
  useEffect(() => {
    const previous = document.title;
    document.title = `${title} — ${site.name}`;

    return () => {
      document.title = previous;
    };
  }, [title]);
}
