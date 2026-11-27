import {useEffect} from 'react';

export const SITE_NAME = 'FlairMantra';
export const DEFAULT_DESCRIPTION = 'Shop Indian occasion wear in Canada: 3-piece suits, sarees, lehengas, Navratri chaniya cholis, men’s kurtas and jewelry. Free shipping on Canadian orders over $75.';
const DEFAULT_IMAGE = '/images/flairmantra-brand.jpg';

function setMeta(attr, key, value) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) { el = document.createElement('meta'); el.setAttribute(attr, key); document.head.appendChild(el); }
  el.setAttribute('content', value);
}

// Keeps the page title, description, canonical link and social-share tags in step with the page shown.
// The server writes the same tags into the HTML for product and category links (see server/src/index.js),
// so Facebook and WhatsApp previews are right even though they do not run JavaScript.
export function useSeo({title, description = DEFAULT_DESCRIPTION, image = DEFAULT_IMAGE, type = 'website', path} = {}) {
  useEffect(() => {
    if (!title) return;
    const url = location.origin + (path ?? location.pathname);
    const img = /^https?:/.test(image) ? image : location.origin + image;
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:image', img);
    setMeta('property', 'og:url', url);
    setMeta('property', 'og:type', type);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', img);
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = url;
  }, [title, description, image, type, path]);
}

// Structured data (schema.org) for search results, e.g. product price and stock.
export function useJsonLd(id, data) {
  const json = data ? JSON.stringify(data) : '';
  useEffect(() => {
    if (!json) return;
    const el = document.createElement('script');
    el.type = 'application/ld+json';
    el.dataset.seo = id;
    el.textContent = json;
    document.head.querySelector(`script[data-seo="${id}"]`)?.remove();
    document.head.appendChild(el);
    return () => el.remove();
  }, [id, json]);
}
