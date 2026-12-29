import type { MetadataRoute } from "next";

const SITE = "https://www.trymystyle.com";

const PAGES = [
  "/",
  "/smart-mirror",
  "/hairstyle-tryon",
  "/skin-analyser",
  "/hair-analyser",
  "/colour-harmony",
  "/wall",
  "/aboutus",
  "/privacy-policy",
  "/terms-conditions",
];

// Needs a Search Console Domain property, which covers every subdomain.
const APPS = [
  "https://salon.trymystyle.com/",
  "https://clothing.trymystyle.com/",
  "https://fhair.trymystyle.com/en",
];

export default function sitemap(): MetadataRoute.Sitemap {
  return [...PAGES.map((path) => `${SITE}${path}`), ...APPS].map((url) => ({ url }));
}
