import { SITE_URL } from "./site";

const OWN_HOST = new URL(SITE_URL).hostname;

/**
 * Tags links to my own products (subdomains of this site, e.g. staffscout.swarnimmandal.me)
 * with UTM parameters, so each product's analytics shows which placement sent the visitor.
 * Other URLs (GitHub, Hugging Face, on-site paths) are returned unchanged.
 */
export function withUtm(href: string, placement: string): string {
  if (!/^https?:\/\//.test(href)) return href;
  const url = new URL(href);
  if (!url.hostname.endsWith(`.${OWN_HOST}`)) return href;
  url.searchParams.set("utm_source", OWN_HOST);
  url.searchParams.set("utm_medium", placement);
  url.searchParams.set("utm_campaign", "portfolio");
  return url.toString();
}
