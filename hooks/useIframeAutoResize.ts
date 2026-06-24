"use client";

import { useEffect } from "react";

// Publie la hauteur du contenu vers la page parente pour auto-dimensionner l'iframe.
// Le parent écoute l'événement message (voir README, section "Mode embed").
export function useIframeAutoResize(enabled: boolean) {
  useEffect(() => {
    if (!enabled || typeof window === "undefined" || window.parent === window) return;

    const post = () => {
      const height = document.documentElement.scrollHeight;
      window.parent.postMessage(
        { type: "sinvestir:simulator-height", height },
        "*",
      );
    };

    post();
    const observer = new ResizeObserver(post);
    observer.observe(document.documentElement);
    window.addEventListener("load", post);

    return () => {
      observer.disconnect();
      window.removeEventListener("load", post);
    };
  }, [enabled]);
}
