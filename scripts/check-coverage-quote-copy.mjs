const decodeApostrophes = (markup) => markup.replace(/&#x27;/g, "'");

function visibleText(markup) {
  return decodeApostrophes(markup.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
}

export function checkCoverageQuoteCopy(html, { article, label, name }, fail) {
  const rendered = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "");
  const destination = `/quote?line=${encodeURIComponent(name)}`;
  const cta = `Get ${article} ${label} Quote`;
  const heading = `Get ${article} ${label.toLowerCase()} quote`;
  const links = [...rendered.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)];
  const headings = [...rendered.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/gi)];

  if (!links.some(([, href, text]) => decodeApostrophes(href) === destination && visibleText(text) === cta))
    fail(`rendered CTA "${cta}" must point to ${destination}`);
  if (!headings.some(([, text]) => visibleText(text) === heading))
    fail(`missing rendered quote heading "${heading}"`);
}
