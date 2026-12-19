import { useEffect } from 'react';
import { site, siteUrl } from '@/config/site';

export type PageMeta = {
  /** Page name; the site name is appended. Omit on the homepage to use the site name alone. */
  title?: string;
  description?: string;
  /** Path for the canonical URL, without query or hash; defaults to the current path. */
  path?: string;
  /** Absolute image URL for link previews. */
  image?: string | null;
  type?: 'website' | 'article' | 'profile';
  /** Keeps the page out of search results (not-found pages, for example). */
  noindex?: boolean;
};

function upsert(selector: string, create: () => HTMLElement, attribute: string, value: string | null) {
  let element = document.head.querySelector<HTMLElement>(selector);
  if (value === null) {
    element?.remove();
    return;
  }
  if (!element) {
    element = create();
    document.head.append(element);
  }
  element.setAttribute(attribute, value);
}

const metaName = (name: string, content: string | null) =>
  upsert(`meta[name="${name}"]`, () => Object.assign(document.createElement('meta'), { name }), 'content', content);

function metaProperty(property: string, content: string | null) {
  upsert(
    `meta[property="${property}"]`,
    () => {
      const meta = document.createElement('meta');
      meta.setAttribute('property', property);
      return meta;
    },
    'content',
    content,
  );
}

/** Applies a page's metadata to the document head, replacing the previous page's tags. */
export function applyPageMeta({ title, description = site.description, path, image = null, type = 'website', noindex = false }: PageMeta) {
  const fullTitle = title ? `${title} | ${site.name}` : site.name;
  const url = `${siteUrl()}${path ?? globalThis.location.pathname}`;

  document.title = fullTitle;
  metaName('description', description);
  metaName('robots', noindex ? 'noindex' : null);
  upsert('link[rel="canonical"]', () => Object.assign(document.createElement('link'), { rel: 'canonical' }), 'href', noindex ? null : url);
  metaProperty('og:title', fullTitle);
  metaProperty('og:description', description);
  metaProperty('og:url', url);
  metaProperty('og:type', type);
  metaProperty('og:image', image);
  metaName('twitter:card', image ? 'summary_large_image' : 'summary');
  metaName('twitter:title', fullTitle);
  metaName('twitter:description', description);
  metaName('twitter:image', image);
}

export function usePageMeta(meta: PageMeta) {
  const { title, description, path, image, type, noindex } = meta;
  useEffect(() => {
    applyPageMeta({ title, description, path, image, type, noindex });
  }, [title, description, path, image, type, noindex]);
}
