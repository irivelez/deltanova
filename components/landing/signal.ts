import type { Lang, Page } from "./pages";
export type Signal = (
  event:
    | "view"
    | "decision"
    | "example"
    | "compare"
    | "review"
    | "export"
    | "method"
    | "estimate"
    | "calendar"
    | "email"
    | "frontier",
) => void;
export function recorder(page: Page, lang: Lang): Signal {
  return (event) => {
    const ref = new URLSearchParams(location.search)
      .get("utm_source")
      ?.toLowerCase();
    const source = ref
      ? ["linkedin", "x", "qa", "frontier"].includes(ref)
        ? ref
        : "other"
      : "direct";
    if (navigator.doNotTrack === "1") return;
    void fetch("/api/signal", {
      method: "POST",
      body: JSON.stringify({ event, page, lang, source }),
      keepalive: true,
      referrerPolicy: "origin",
      credentials: "omit",
      headers: { "Content-Type": "application/json" },
    }).catch(() => {});
  };
}
