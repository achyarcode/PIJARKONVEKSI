export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  invert = false,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  invert?: boolean;
}) {
  const alignment = align === 'center' ? 'mx-auto text-center' : 'text-left';

  return (
    <div className={`max-w-2xl ${alignment}`}>
      {eyebrow ? (
        <p
          className={`text-xs font-semibold uppercase tracking-[0.3em] ${
            invert ? 'text-brand-300' : 'text-brand-600'
          }`}
        >
          {eyebrow}
        </p>
      ) : null}
      <h2
        className={`mt-3 text-3xl font-black tracking-tight sm:text-4xl ${
          invert ? 'text-white' : 'text-ink-900'
        }`}
      >
        {title}
      </h2>
      {description ? (
        <p className={`mt-4 text-base leading-relaxed ${invert ? 'text-neutral-300' : 'text-neutral-600'}`}>
          {description}
        </p>
      ) : null}
    </div>
  );
}
