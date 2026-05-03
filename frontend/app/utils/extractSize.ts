const SIZE_PATTERNS: { re: RegExp; label: (m: RegExpMatchArray) => string }[] = [
  // Volume — litres
  {
    re: /\b(\d+(?:\.\d+)?)\s*(?:litre|liter|litres|liters|L)\b/i,
    label: (m) => `${m[1]} L`,
  },
  // Volume — millilitres
  {
    re: /\b(\d+(?:\.\d+)?)\s*(?:ml|millilitre|milliliter)\b/i,
    label: (m) => `${m[1]} ml`,
  },
  // Volume — quarts
  {
    re: /\b(\d+(?:\.\d+)?)\s*(?:QT|quart|quarts)\b/i,
    label: (m) => `${m[1]} qt`,
  },
  // Volume — ounces
  {
    re: /\b(\d+(?:\.\d+)?)\s*(?:fl\.?\s*oz|fluid ounce)\b/i,
    label: (m) => `${m[1]} fl oz`,
  },
  // Weight — kg
  {
    re: /\b(\d+(?:\.\d+)?)\s*(?:kg|kilogram|kilograms)\b/i,
    label: (m) => `${m[1]} kg`,
  },
  // Weight — grams
  {
    re: /\b(\d+(?:\.\d+)?)\s*(?:gm|gms|gram|grams|g)\b(?!\s*(?:old|new|set|pack))/i,
    label: (m) => `${m[1]} g`,
  },
  // Size — cm
  {
    re: /\b(\d+(?:\.\d+)?)\s*cm\b/i,
    label: (m) => `${m[1]} cm`,
  },
  // Size — inch
  {
    re: /\b(\d+(?:\.\d+)?)\s*(?:inch|inches|")\b/i,
    label: (m) => `${m[1]}"`,
  },
  // Count — pack/set/piece
  {
    re: /\b(?:pack|set|piece|pcs|count)\s+of\s+(\d+)\b|\b(\d+)\s*(?:-\s*)?(?:pack|pcs|piece|pieces|pc|count|ct|set)\b/i,
    label: (m) => `${m[1] ?? m[2]} pc`,
  },
];

/**
 * Returns the first size/volume/count token found in a product title,
 * e.g. "5 L", "26 cm", "500 ml", "6 qt".
 * Returns null if nothing matches.
 */
export function extractSize(title: string): string | null {
  for (const { re, label } of SIZE_PATTERNS) {
    const m = title.match(re);
    if (m) return label(m);
  }
  return null;
}
