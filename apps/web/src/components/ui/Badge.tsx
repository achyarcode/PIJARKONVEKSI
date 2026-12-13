import type { ReactNode } from 'react';

type BadgeTone = 'brand' | 'light' | 'dark' | 'outline' | 'success' | 'danger';

const tones: Record<BadgeTone, string> = {
  brand: 'bg-brand-100 text-brand-800',
  light: 'bg-neutral-100 text-neutral-700',
  dark: 'border border-white/15 bg-white/10 text-white',
  outline: 'border border-neutral-300 text-neutral-700',
  success: 'bg-green-100 text-green-800',
  danger: 'bg-red-100 text-red-700',
};

export function Badge({
  children,
  tone = 'brand',
}: {
  children: ReactNode;
  tone?: BadgeTone;
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
