"use client";

import { useEffect, useState } from "react";

// Détecte si une media query est satisfaite. SSR-safe : renvoie false au rendu
// serveur puis se met à jour au montage client (les graphes n'utilisent ce hook
// qu'après montage, donc aucun écart d'hydratation).
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);

  return matches;
}
