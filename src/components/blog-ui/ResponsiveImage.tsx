import Image from 'next/image';

interface ResponsiveImageProps {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** Hero / LCP image: load eagerly with high fetch priority. */
  priority?: boolean;
  className?: string;
}

const RASTER = /\.(webp|avif|png|jpe?g)$/i;

// Server component. Local raster files go through next/image; SVGs, remote URLs and extension-less routes
// (e.g. /opengraph-image) render as a plain <img> so the src is served exactly as written.
export default function ResponsiveImage({
  src,
  alt,
  width = 1200,
  height = 675,
  priority = false,
  className = 'h-auto w-full rounded-xl border border-zinc-200 bg-zinc-50',
}: ResponsiveImageProps) {
  const path = src.split(/[?#]/)[0];
  // Keep the prepared lab captures and product lettering sharp through a single compression pass.
  const prepared = path.startsWith('/blog/repair-lab/') || path.startsWith('/blog/orvene/') || path.startsWith('/blog/ai-blender/') || path.startsWith('/blog/floor-plan/');
  const optimisable = src.startsWith('/') && RASTER.test(path) && !prepared;

  if (!optimisable) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        className={className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      quality={priority ? 45 : 55}
      sizes="(max-width: 768px) 100vw, 768px"
      className={className}
    />
  );
}
