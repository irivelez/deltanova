import type { Metadata } from "next";
export const pages = {
  home: {
    es: [
      "/",
      "Procesos con IA para equipos de operaciones",
      "Prueba cómo cambia una decisión de compra cuando se modifica una regla. Diseñamos y probamos un proceso con tu equipo.",
    ],
    en: [
      "/en",
      "AI for operations teams",
      "Try a purchasing decision under two versions of the same policy. We redesign and test one workflow with your team.",
    ],
  },
  changes: {
    es: [
      "/cambios",
      "Compara dos versiones de un documento",
      "Encuentra la frase que cambió, verifica la línea de origen y descarga el registro. Tus textos se comparan en el navegador.",
    ],
    en: [
      "/en/changes",
      "Compare two versions of a document",
      "Find the exact wording that changed, check the source lines and download your review. Your text stays in your browser.",
    ],
  },
  pilot: {
    es: [
      "/piloto",
      "Un piloto de IA con tu equipo",
      "Calcula cuánto tiempo consume una revisión y define qué tendría que demostrar un piloto de IA antes de invertir.",
    ],
    en: [
      "/en/pilot",
      "An AI pilot with your team",
      "Estimate review time and decide what your AI pilot would have to prove before you invest.",
    ],
  },
} as const;
export type Page = keyof typeof pages;
export type Lang = "es" | "en";
export function meta(page: Page, lang: Lang): Metadata {
  const [url, title, description] = pages[page][lang];
  const images = [{ url: "/share-" + lang + ".png", width: 1200, height: 630 }];
  return {
    title,
    description,
    alternates: {
      canonical: url,
      languages: { es: pages[page].es[0], en: pages[page].en[0] },
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Deltanova",
      type: "website",
      images,
      locale: lang === "es" ? "es_CO" : "en_US",
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
