"use client";

import { useEffect, useRef, useState } from "react";

// Mesure la taille réelle d'un élément via ResizeObserver, et la tient à jour.
// Remplace recharts ResponsiveContainer (peu fiable en flex/grid et sur mobile,
// où il peut mesurer -1) : on ne dessine le graphe qu'avec des dimensions valides.
export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const update = () => {
      const width = el.clientWidth;
      const height = el.clientHeight;
      setSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, width: size.width, height: size.height };
}
