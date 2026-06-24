// Recherche dichotomique du dernier élément dont la date est <= cible,
// dans un tableau trié par date croissante. Utilisé pour les prix ET les taux FX :
// dans les deux cas on veut "la dernière valeur connue à cette date" (gère les
// week-ends où le forex est fermé mais la crypto cote 7j/7).
export function findAtOrBefore<T extends { date: string }>(
  series: T[],
  isoDate: string,
): T | null {
  let lo = 0;
  let hi = series.length - 1;
  let result: T | null = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (series[mid].date <= isoDate) {
      result = series[mid];
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return result;
}
