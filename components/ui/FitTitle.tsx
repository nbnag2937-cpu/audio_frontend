"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Tieu de 1 dong: tu thu nho chu cho vua o. Neu da nho het co (minSize)
 * van dai thi moi cat bang dau "...".
 */
export default function FitTitle({
  text,
  className = "",
  maxSize = 16,
  minSize = 11,
}: {
  text: string;
  className?: string;
  maxSize?: number;
  minSize?: number;
}) {
  const ref = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    const fit = () => {
      let size = maxSize;
      el.style.fontSize = `${size}px`;
      while (el.scrollWidth > el.clientWidth && size > minSize) {
        size -= 0.5;
        el.style.fontSize = `${size}px`;
      }
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, maxSize, minSize]);

  return (
    <h3
      ref={ref}
      title={text}
      className={`font-bold truncate ${className}`}
      style={{ fontSize: maxSize }}
    >
      {text}
    </h3>
  );
}
