import { TIMEOUT_MS, type Target } from "./targets";

// Runs on old Android browsers too: no AbortSignal.timeout, no optional browser API without a check.

export interface Probe {
  /** The other side answered, whatever it said. */
  reached: boolean;
  /** null when the browser hides it (another site that doesn't share its answers). */
  status: number | null;
  ms: number;
  timedOut: boolean;
}

export async function timedFetch<T>(url: string, init: RequestInit, read: (res: Response) => Promise<T>, limit = TIMEOUT_MS): Promise<T> {
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), limit);
  try {
    return await read(await fetch(url, { cache: "no-store", credentials: "omit", ...init, signal: stop.signal }));
  } finally {
    clearTimeout(timer);
  }
}

export async function probe(host: string, path: string, readable: boolean): Promise<Probe> {
  const started = performance.now();
  const ms = () => Math.round(performance.now() - started);
  try {
    const url = `https://${host}${path}${path.includes("?") ? "&" : "?"}t=${Date.now()}`;
    const status = await timedFetch(url, { mode: readable ? "cors" : "no-cors" }, async (res) => (readable ? res.status : null));
    return { reached: true, status, ms: ms(), timedOut: false };
  } catch {
    return { reached: false, status: null, ms: ms(), timedOut: ms() >= TIMEOUT_MS - 100 };
  }
}

export interface Dns {
  /** null = could not ask. */
  exists: boolean | null;
  addresses: string[];
}

/** What public DNS (Google) says. Asked by number first, so it works even when the mirror's own DNS doesn't. */
export async function publicDns(host: string): Promise<Dns> {
  for (const server of ["https://8.8.8.8/resolve", "https://dns.google/resolve"]) {
    try {
      const body = await timedFetch(`${server}?name=${host}&type=A`, {}, (res) => res.json(), 5000);
      const answers: { type: number; data: string }[] = body.Answer ?? [];
      const addresses = answers.filter((a) => a.type === 1).map((a) => a.data);
      return { exists: addresses.length > 0, addresses };
    } catch {
      // try the next one
    }
  }
  return { exists: null, addresses: [] };
}

/** Several small requests in a row: how many get lost, and how even the connection is. */
export async function stability(target: Target, times = 10) {
  const ms: number[] = [];
  for (let i = 0; i < times; i++) {
    const p = await probe(target.host, target.path, true);
    if (p.reached) ms.push(p.ms);
    else if (i >= 2 && !ms.length) return { sent: i + 1, lost: i + 1, average: 0, worst: 0 };
  }
  return {
    sent: times,
    lost: times - ms.length,
    average: ms.length ? Math.round(ms.reduce((a, b) => a + b, 0) / ms.length) : 0,
    worst: Math.max(0, ...ms),
  };
}

const mbps = (bytes: number, ms: number) => Math.round(((bytes * 8) / 1e6 / (Math.max(ms, 1) / 1000)) * 10) / 10;

export async function downloadSpeed(): Promise<number> {
  return timedFetch(
    `/health/speed?t=${Date.now()}`,
    {},
    async (res) => {
      if (!res.ok) throw new Error(String(res.status));
      const started = performance.now(); // the answer has started: time the data only
      const { byteLength } = await res.arrayBuffer();
      return mbps(byteLength, performance.now() - started);
    },
    30000
  );
}

export async function uploadSpeed(): Promise<number> {
  const bytes = new Uint8Array(512 * 1024);
  for (let i = 0; i < bytes.length; i += 65536) crypto.getRandomValues(bytes.subarray(i, i + 65536));
  const started = performance.now();
  return timedFetch(
    "/health/speed",
    { method: "POST", body: bytes, headers: { "Content-Type": "application/octet-stream" } },
    async (res) => {
      if (!res.ok) throw new Error(String(res.status));
      await res.json();
      return mbps(bytes.length, performance.now() - started);
    },
    30000
  );
}

/** Public address, country and Cloudflare location this mirror comes in from (this site sits behind Cloudflare). */
export async function connectionTrace(): Promise<Record<string, string>> {
  for (const url of ["/cdn-cgi/trace", "https://1.1.1.1/cdn-cgi/trace"]) {
    try {
      const text = await timedFetch(url, {}, async (res) => (res.ok ? res.text() : ""), 5000);
      const pairs = text.split("\n").filter((l) => /^[a-z]+=/.test(l));
      if (pairs.length) return Object.fromEntries(pairs.map((l) => [l.slice(0, l.indexOf("=")), l.slice(l.indexOf("=") + 1)]));
    } catch {
      // try the next one
    }
  }
  return {};
}

/** Which DNS server the mirror really uses: a test service sees who asked for its address. */
export async function dnsServerInUse(): Promise<string> {
  try {
    // A new name every time, so the lookup is never answered from a cache.
    const name = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
    const body = await timedFetch(`https://${name}.test.nextdns.io/`, {}, (res) => res.json(), 6000);
    return typeof body.resolver === "string" ? body.resolver : "";
  } catch {
    return "";
  }
}

export type Fact = [name: string, value: string];

const canPlay = (type: string) => (document.createElement("video").canPlayType(type) ? "yes" : "no");

function graphics(): string {
  try {
    const gl = document.createElement("canvas").getContext("webgl");
    if (!gl) return "WebGL not available";
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    return String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
  } catch {
    return "unknown";
  }
}

function storageWorks(): string {
  try {
    localStorage.setItem("health-check", "1");
    localStorage.removeItem("health-check");
    return "yes";
  } catch {
    return "no (the mirror can't stay logged in)";
  }
}

const gb = (bytes: number) => `${(bytes / 1024 ** 3).toFixed(1)} GB`;
const quietly = async (f: () => Promise<string>) => {
  try {
    return await f();
  } catch {
    return "unknown";
  }
};

export function chromeVersion(ua: string): number | null {
  const m = /Chrome\/(\d+)/.exec(ua);
  return m ? Number(m[1]) : null;
}

export async function deviceFacts(): Promise<Fact[]> {
  const nav = navigator as any;
  const ua = navigator.userAgent;
  const high = await nav.userAgentData?.getHighEntropyValues?.(["model", "platformVersion", "fullVersionList"]).catch(() => null);
  const net = nav.connection;
  const facts: Fact[] = [
    ["Device", high?.model || /Android [^;)]*; ([^;)]+?)(?: Build|\))/.exec(ua)?.[1] || "unknown"],
    ["System", high?.platformVersion ? `${nav.userAgentData.platform} ${high.platformVersion}` : /Android [\d.]+/.exec(ua)?.[0] || navigator.platform || "unknown"],
    ["Browser", `${chromeVersion(ua) ? `Chrome ${chromeVersion(ua)}` : "Not Chrome"}${/; wv\)/.test(ua) ? " (inside an app)" : ""}`],
    ["Screen", `${screen.width} × ${screen.height}, window ${innerWidth} × ${innerHeight}, pixel ratio ${devicePixelRatio}`],
    ["Memory and processor", `${nav.deviceMemory ? `${nav.deviceMemory} GB or more` : "memory unknown"}, ${navigator.hardwareConcurrency || "?"} cores`],
    ["Network type", net ? [net.type, net.effectiveType, net.downlink && `about ${net.downlink} Mbps`, net.rtt && `${net.rtt} ms`, net.saveData && "data saver ON"].filter(Boolean).join(", ") : "not shared by this browser"],
    ["Language and time zone", `${navigator.language}, ${Intl.DateTimeFormat().resolvedOptions().timeZone}`],
    ["Graphics", graphics()],
    ["Plays MP4 / WEBM", `${canPlay('video/mp4; codecs="avc1.42E01E"')} / ${canPlay('video/webm; codecs="vp9"')}`],
    ["Can save data", storageWorks()],
  ];
  facts.push([
    "Free browser storage",
    await quietly(async () => {
      const { quota = 0, usage = 0 } = await navigator.storage.estimate();
      return `${gb(quota - usage)} of ${gb(quota)}`;
    }),
  ]);
  facts.push([
    "Battery",
    await quietly(async () => {
      const b = await nav.getBattery();
      return `${Math.round(b.level * 100)}%, ${b.charging ? "plugged in" : "NOT plugged in"}`;
    }),
  ]);
  const cameraAccess = await quietly(async () => (await navigator.permissions.query({ name: "camera" as PermissionName })).state);
  facts.push([
    "Cameras",
    await quietly(async () => {
      const found = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d.kind === "videoinput").length;
      return `${found} found`;
    }),
  ]);
  facts.push(["Browser details", ua]);
  facts.push(["Camera permission on this page", cameraAccess]);
  return facts;
}
