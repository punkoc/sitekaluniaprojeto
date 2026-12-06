import { useEffect } from "react";

/**
 * Metadados de documento por página (SEO).
 *
 * Define document.title, meta description, link canônico (derivado de
 * window.location.origin — não inventamos domínio de produção), Open
 * Graph e Twitter Card. As tags base vivem em index.html; aqui apenas
 * sobrescrevemos os valores por rota.
 *
 * @param {string} title        Título da página (ex.: "Escritores · Coletivo Literário Kalúnia")
 * @param {string} description  Descrição da rota
 */
export default function usePageMeta(title, description) {
  useEffect(() => {
    document.title = title;

    const setMeta = (selector, attr, value) => {
      let el = document.head.querySelector(selector);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(
          attr.startsWith("og:") || attr.startsWith("twitter:") ? "property" : "name",
          attr
        );
        document.head.appendChild(el);
      }
      el.setAttribute("content", value);
    };

    setMeta('meta[name="description"]', "description", description);
    setMeta('meta[property="og:title"]', "og:title", title);
    setMeta('meta[property="og:description"]', "og:description", description);
    setMeta('meta[name="twitter:title"]', "twitter:title", title);
    setMeta('meta[name="twitter:description"]', "twitter:description", description);

    // Canônico absoluto baseado na origem atual (o domínio de produção
    // é conhecido apenas em tempo de deploy; nada é inventado aqui).
    let canonical = document.head.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = window.location.origin + window.location.pathname;
  }, [title, description]);
}