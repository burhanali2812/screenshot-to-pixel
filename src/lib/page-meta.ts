export function pageMeta(title: string, description: string) {
  return {
    meta: [
      { title: `${title} | ProntoGo` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} | ProntoGo` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  };
}
