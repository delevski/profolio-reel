export { SITE_URL as siteUrl } from "../constants";

/** Exact media ranges override wildcards; ties keep the browser's HTML default. */
export function preferredFormat(accept: string | null): "html" | "markdown" | "none" {
  if (!accept) return "html";
  const ranges = accept.toLowerCase().split(",").map((part) => {
    const [type, ...params] = part.trim().split(";");
    const qParam = params.find((p) => p.trim().startsWith("q="));
    const q = qParam ? Number(qParam.trim().slice(2)) : 1;
    return { type, q: Number.isFinite(q) && q >= 0 && q <= 1 ? q : 0 };
  });
  function quality(type: string) {
    for (const match of [type, "text/*", "*/*"]) {
      const found = ranges.filter((r) => r.type === match);
      if (found.length) return Math.max(...found.map((r) => r.q));
    }
    return 0;
  }
  const html = quality("text/html"), markdown = quality("text/markdown");
  return markdown > html ? "markdown" : html > 0 ? "html" : "none";
}
