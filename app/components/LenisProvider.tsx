'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';

// 動きを止めて現在位置に合わせ直し、すぐに再開する
function settle(lenis: Lenis) {
  lenis.stop();
  lenis.start();
}

export default function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    // リンクを押したら、残っているスクロールの動きを止める（#contact などのページ内リンクも含む）
    const handleClick = (e: MouseEvent) => {
      if (e.target instanceof Element && e.target.closest('a[href]')) settle(lenis);
    };
    document.addEventListener('click', handleClick, { capture: true });

    let rafId: number;

    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      document.removeEventListener('click', handleClick, { capture: true });
      cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // 前のページのスクロールの続きが、移動先のページに効かないようにする
  useLayoutEffect(() => {
    if (lenisRef.current) settle(lenisRef.current);
  }, [pathname]);

  return <>{children}</>;
}
