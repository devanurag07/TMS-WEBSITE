/** What the /health page checks, from the mirror's browser and from this website's server. The page shows labels, never addresses. */
export interface Target {
  id: string;
  label: string;
  host: string;
  /** Asked for by the mirror. Apps: a small file, because we only need to know that the app's server answers. */
  path: string;
}

export const APPS: Target[] = [
  { id: "salon", label: "Salon mirror app", host: "salon.trymystyle.com", path: "/favicon.ico" },
  { id: "clothing", label: "Clothing mirror app", host: "clothing-three-ruby.vercel.app", path: "/favicon.ico" },
  { id: "florian", label: "Florian mirror app", host: "florian.trymystyle.com", path: "/favicon.ico" },
  { id: "fhair", label: "Hair app", host: "fhair.trymystyle.com", path: "/favicon.ico" },
  { id: "salon2", label: "Salon app 2", host: "salon-2.trymystyle.com", path: "/favicon.ico" },
];

export const FILES: Target[] = [
  { id: "cdn", label: "Pictures and videos", host: "cdn.trymystyle.com", path: "/" },
  { id: "pullzone", label: "Pictures and videos 2", host: "trymystyle-pullzone.b-cdn.net", path: "/" },
  { id: "utfs", label: "Uploaded files", host: "utfs.io", path: "/" },
];

export const BACKENDS: Target[] = [
  { id: "api-in", label: "Main backend", host: "api.trymystyle.co.in", path: "/api/testing/health" },
  { id: "api-com", label: "Second backend", host: "api.trymystyle.com", path: "/api/testing/health" },
];

export const HOSTS: Target[] = [...APPS, ...BACKENDS, ...FILES];

/**
 * One address per backend feature. Only read requests without a login: the backend answers "log in first"
 * (401), which proves the feature is up without creating anything or using AI credits.
 */
export const API_ROUTES = [
  { label: "Login", path: "/api/auth/check-auth/" },
  { label: "Customer visits", path: "/api/salon/sessions/" },
  { label: "Hairstyle try-on", path: "/api/salon/mirror/hairstyle-change/" },
  { label: "Hair analysis", path: "/api/salon/mirror/deep-hair-analysis/" },
  { label: "Skin analysis", path: "/api/skin/analyze/" },
  { label: "Scalp analysis", path: "/api/scalp-analysis/sessions/" },
  { label: "Makeup try-on", path: "/api/salon/makeup/change/" },
  { label: "Voice prompts", path: "/api/salon/mirror/speech/" },
  { label: "Clothing catalogue", path: "/api/clothing-store/catalogue/" },
  { label: "Clothing try-on", path: "/api/clothing-store/tryon/" },
  { label: "Photo from phone", path: "/api/customer-session/remote-capture/" },
];

/** Slower than this feels broken to a customer. */
export const SLOW_MS = 3000;
export const TIMEOUT_MS = 10000;

/** 401, 403 and 405 are normal answers to a request without a login; 404 and 5xx are not. */
export const apiAnswerOk = (status: number) => status < 500 && status !== 404;

export interface ServerResult {
  id: string;
  ok: boolean;
  status: number | null;
  ms: number;
  error: string;
  /** Days until the security certificate runs out. */
  certDays: number | null;
}

export interface ServerReport {
  time: number;
  region: string;
  results: ServerResult[];
}
