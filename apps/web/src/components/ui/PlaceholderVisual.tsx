export function PlaceholderVisual({
  label,
  className = '',
  aspect = 'aspect-[4/3]',
}: {
  label: string;
  className?: string;
  aspect?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`Placeholder gambar: ${label}`}
      className={`relative flex ${aspect} items-center justify-center overflow-hidden bg-gradient-to-br from-ink-900 via-neutral-800 to-brand-900 ${className}`.trim()}
    >
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(circle_at_25%_20%,#fbbf24_0,transparent_45%)]" />
      <div className="relative px-4 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-brand-300">
          Foto menyusul
        </p>
        <p className="mt-2 text-sm font-semibold text-white">{label}</p>
      </div>
    </div>
  );
}
