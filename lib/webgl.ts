let cached: boolean | undefined;

/** WebGL est-il disponible ? (client uniquement, résultat mis en cache) */
export function supportsWebGL(): boolean {
  if (cached !== undefined) return cached;
  try {
    const c = document.createElement("canvas");
    cached = !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    cached = false;
  }
  return cached;
}
