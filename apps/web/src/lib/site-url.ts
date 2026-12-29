/**
 * Public canonical origin used by metadata, robots.txt and sitemap.xml.
 * Set NEXT_PUBLIC_SITE_URL to the final HTTPS origin in every production environment.
 */
export function getPublicSiteUrl(): URL | null {
  const runtime = globalThis as typeof globalThis & {
    process?: { env?: Record<string, string | undefined> };
  };
  const env = runtime.process?.env ?? {};
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim();
  const vercelHost = env.VERCEL_URL?.trim();
  const rawUrl = configured || (vercelHost ? `https://${vercelHost}` : null);

  if (!rawUrl) return null;

  try {
    const url = new URL(rawUrl);
    if (url.protocol !== "https:" && env.NODE_ENV === "production") return null;
    return new URL(url.origin);
  } catch {
    return null;
  }
}
