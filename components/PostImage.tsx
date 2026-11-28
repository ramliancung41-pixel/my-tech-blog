import Image from "next/image";

type PostImageProps = {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/** Server-only next/image wrapper for article and card media (no client JS). */
export function PostImage({
  src,
  alt,
  sizes,
  priority = false,
  className = "object-cover",
}: PostImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : "lazy"}
      decoding="async"
      className={className}
    />
  );
}
