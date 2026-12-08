'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';

// A Link that prefetches when the visitor shows intent (hover, keyboard focus, touch) instead of the
// moment it is on screen. The header is always on screen, so default prefetching made every page load
// also fetch every other route, plus the photos those routes preload, while the current page was
// still loading. Hover-to-click is still 100–300 ms, enough for a static route to arrive.
export default function IntentLink({ href, onMouseEnter, onTouchStart, onFocus, ...props }) {
  const router = useRouter();
  const prefetch = () => router.prefetch(href);
  return (
    <Link
      href={href}
      prefetch={false}
      onMouseEnter={(e) => { prefetch(); onMouseEnter?.(e); }}
      onTouchStart={(e) => { prefetch(); onTouchStart?.(e); }}
      onFocus={(e) => { prefetch(); onFocus?.(e); }}
      {...props}
    />
  );
}
