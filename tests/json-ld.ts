export function schemas(html: string) {
  return Array.from(
    html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs),
    (match) => JSON.parse(match[1]),
  );
}
