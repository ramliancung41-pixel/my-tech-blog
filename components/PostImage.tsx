import Image from "next/image";
import { canOptimizeWithNextImage } from "@/lib/images";

type PostImageProps = {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
};

/** Server-only image wrapper. Uses next/image when allowed; plain img for other https URLs. */
export function PostImage({
  src,
  alt,
  sizes,
  priority = false,
  className = "object-cover",
}: PostImageProps) {
  if (!canOptimizeWithNextImage(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`absolute inset-0 h-full w-full ${className}`}
      />
    );
  }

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
