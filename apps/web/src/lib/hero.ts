export type HeroMedia = {
  type: 'image' | 'video';
  imageUrl?: string;
  videoUrl?: string;
  posterUrl?: string;
};

export type HeroFact = { label: string; value: string };

export function parseHeroMedia(content: unknown): HeroMedia | null {
  if (!content || typeof content !== 'object') {
    return null;
  }

  const media = (content as Record<string, unknown>).media;

  if (!media || typeof media !== 'object') {
    return null;
  }

  const record = media as Record<string, unknown>;
  const type = record.type === 'video' ? 'video' : 'image';
  const imageUrl = typeof record.imageUrl === 'string' ? record.imageUrl : undefined;
  const videoUrl = typeof record.videoUrl === 'string' ? record.videoUrl : undefined;
  const posterUrl = typeof record.posterUrl === 'string' ? record.posterUrl : undefined;

  if (type === 'video' && !videoUrl) {
    return null;
  }

  if (type === 'image' && !imageUrl) {
    return null;
  }

  return { type, imageUrl, videoUrl, posterUrl };
}

export function parseHeroFacts(content: unknown): HeroFact[] {
  if (!content || typeof content !== 'object') {
    return [];
  }

  const rawFacts = (content as Record<string, unknown>).facts;

  if (!Array.isArray(rawFacts)) {
    return [];
  }

  const facts: HeroFact[] = [];

  for (const item of rawFacts) {
    if (!item || typeof item !== 'object') {
      continue;
    }

    const label = (item as { label?: unknown }).label;
    const value = (item as { value?: unknown }).value;

    if (typeof label === 'string' && typeof value === 'string' && label.trim() && value.trim()) {
      facts.push({ label: label.trim(), value: value.trim() });
    }
  }

  return facts;
}

export function getVideoEmbed(url: string): { kind: 'iframe' | 'video'; src: string } {
  const youtube = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/i,
  );

  if (youtube?.[1]) {
    return { kind: 'iframe', src: `https://www.youtube.com/embed/${youtube[1]}` };
  }

  const vimeo = url.match(/vimeo\.com\/(\d+)/i);

  if (vimeo?.[1]) {
    return { kind: 'iframe', src: `https://player.vimeo.com/video/${vimeo[1]}` };
  }

  return { kind: 'video', src: url };
}
