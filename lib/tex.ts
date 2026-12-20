import katex from "katex";

/** Remplace chaque $…$ par son rendu KaTeX (le reste du HTML est conservé). */
export function tex(s: string): string {
  return s.replace(/\$([^$]+)\$/g, (_, e: string) => {
    try {
      return katex.renderToString(e, { throwOnError: false });
    } catch {
      return `<i>${e}</i>`;
    }
  });
}
