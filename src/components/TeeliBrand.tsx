import Image from 'next/image';
import Link from 'next/link';

export default function TeeliBrand() {
  return (
    <Link href="/" prefetch={false} aria-label="TEELI.NET home" className="inline-flex min-h-11 min-w-11 shrink-0 items-center">
      <picture className="block size-9 md:h-8 md:w-40">
        <source media="(min-width: 768px)" srcSet="/teeli-header.svg" width={180} height={36} />
        <Image unoptimized loading="eager" src="/favicon.svg" width={36} height={36} alt="TEELI.NET" className="block h-auto w-full" />
      </picture>
    </Link>
  );
}
