import { useEffect } from "react";

const upsertMeta = (selector, createAttrs, content) => {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    Object.entries(createAttrs).forEach(([k, v]) => el.setAttribute(k, v));
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

export function usePageMeta({ title, description, image, canonical }) {
  useEffect(() => {
    if (title) {
      document.title = title;
      upsertMeta('meta[property="og:title"]', { property: "og:title" }, title);
      upsertMeta('meta[name="twitter:title"]', { name: "twitter:title" }, title);
    }
    if (description) {
      upsertMeta('meta[name="description"]', { name: "description" }, description);
      upsertMeta('meta[property="og:description"]', { property: "og:description" }, description);
    }
    if (image) {
      upsertMeta('meta[property="og:image"]', { property: "og:image" }, image);
      upsertMeta('meta[name="twitter:card"]', { name: "twitter:card" }, "summary_large_image");
    }
    if (canonical) {
      upsertMeta('meta[property="og:url"]', { property: "og:url" }, canonical);
      upsertMeta('meta[property="og:type"]', { property: "og:type" }, "website");
      let link = document.head.querySelector('link[rel="canonical"]');
      if (!link) {
        link = document.createElement("link");
        link.setAttribute("rel", "canonical");
        document.head.appendChild(link);
      }
      link.setAttribute("href", canonical);
    }
  }, [title, description, image, canonical]);
}
