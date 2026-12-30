import type { Dns, Probe } from "./browser";
import { API_ROUTES, APPS, BACKENDS, HOSTS, SLOW_MS, apiAnswerOk, type ServerReport } from "./targets";

export interface Results {
  probes: Record<string, Probe>;
  dns: Record<string, Dns>;
  /** Key: backend id + path. */
  routes: Record<string, Probe>;
  server: ServerReport | null;
  /** The mirror's clock minus the real time. */
  clockOffMs: number | null;
  stability: { sent: number; lost: number; average: number; worst: number } | null;
  download: number | null;
  upload: number | null;
  chrome: number | null;
}

export interface Problem {
  serious: boolean;
  title: string;
  advice: string;
}

const CLOCK_LIMIT_MS = 2 * 60_000;
const OLD_CHROME = 90;

const names = (labels: string[]) => (labels.length < 2 ? labels.join("") : `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`);

/** Turns the measurements into what is wrong and what to do about it, the most important first. */
export function findProblems(r: Results): Problem[] {
  const failed = HOSTS.filter((h) => r.probes[h.id] && !r.probes[h.id].reached);
  const clock: Problem[] =
    r.clockOffMs !== null && Math.abs(r.clockOffMs) > CLOCK_LIMIT_MS
      ? [
          {
            serious: true,
            title: `The mirror's clock is ${Math.round(Math.abs(r.clockOffMs) / 60_000)} minutes ${r.clockOffMs > 0 ? "ahead" : "behind"}`,
            advice: "Secure websites refuse to open when the clock is wrong. Turn on automatic date and time in Android settings.",
          },
        ]
      : [];

  if (failed.length === HOSTS.length && !r.server) {
    return [
      {
        serious: true,
        title: "This mirror has no working internet",
        advice: "Nothing answered, not even this website. Check the Wi-Fi, open any other website, then restart the router. A phone hotspot shows quickly whether the Wi-Fi is the cause.",
      },
      ...clock,
    ];
  }

  const problems = [...clock];
  const upElsewhere = (id: string) => r.server?.results.find((s) => s.id === id)?.ok;
  const noAddress = failed.filter((h) => r.dns[h.id]?.exists === false);
  const downForAll = failed.filter((h) => !noAddress.includes(h) && upElsewhere(h.id) === false);
  const onlyHere = failed.filter((h) => !noAddress.includes(h) && !downForAll.includes(h));

  if (noAddress.length)
    problems.push({
      serious: true,
      title: `${names(noAddress.map((h) => h.label))} has no DNS address`,
      advice: "Public DNS doesn't know this name, so no mirror can open it. Check the domain's DNS records and that the domain hasn't expired.",
    });
  if (downForAll.length)
    problems.push({
      serious: true,
      title: `${names(downForAll.map((h) => h.label))} ${downForAll.length > 1 ? "are" : "is"} down for everyone`,
      advice: "Our own server can't reach it either, so the mirror and its Wi-Fi are fine. The technical team has to fix it.",
    });
  if (onlyHere.length) {
    const hangs = onlyHere.some((h) => r.probes[h.id].timedOut);
    problems.push({
      serious: true,
      title: `This mirror can't reach ${names(onlyHere.map((h) => h.label))}`,
      advice: `${r.server ? "It works from our server, so the cause is this mirror or its network." : "We couldn't compare with our server, so it may also be down for everyone."} ${
        hangs ? "The connection hangs without an answer, which often means the network blocks it." : "It fails straight away, which often means the DNS lookup fails."
      } In Android settings, set Private DNS to dns.google. If it still fails, try a phone hotspot: if that works, the Wi-Fi or internet provider blocks the address.`,
    });
  }

  for (const b of BACKENDS) {
    if (!r.probes[b.id]?.reached) continue;
    const bad = API_ROUTES.filter((route) => {
      const p = r.routes[b.id + route.path];
      return p && (!p.reached || (p.status !== null && !apiAnswerOk(p.status)));
    });
    const status = r.probes[b.id].status;
    if (status !== null && status !== 200)
      problems.push({ serious: true, title: `${b.label} answers with error ${status}`, advice: "The server is reachable, but the backend program has a fault. The technical team has to check its log." });
    else if (bad.length)
      problems.push({ serious: true, title: `${b.label}: ${names(bad.map((x) => x.label))} not working`, advice: "The rest of the backend answers. The technical team has to check these features." });
  }

  if (r.stability && r.stability.lost > 0 && r.stability.lost < r.stability.sent)
    problems.push({
      serious: r.stability.lost > 2,
      title: `The connection drops: ${r.stability.lost} of ${r.stability.sent} requests got lost`,
      advice: "Move the router closer, use the 5 GHz Wi-Fi or connect a network cable.",
    });
  const slow = [...APPS, ...BACKENDS].filter((h) => r.probes[h.id]?.reached && r.probes[h.id].ms > SLOW_MS);
  if (slow.length)
    problems.push({ serious: false, title: `Slow to answer: ${names(slow.map((h) => h.label))}`, advice: "Screens will open slowly. Check whether something else is using the Wi-Fi." });
  if ((r.download !== null && r.download < 2) || (r.upload !== null && r.upload < 1))
    problems.push({ serious: false, title: "The internet is slow", advice: "Photos will take long to send and results long to appear. The mirror works best with at least 5 Mbps down and 2 Mbps up." });
  const expiring = (r.server?.results ?? []).filter((s) => s.certDays !== null && s.certDays < 10);
  if (expiring.length)
    problems.push({
      serious: expiring.some((s) => (s.certDays as number) < 0),
      title: `Security certificate runs out soon: ${names(expiring.map((s) => HOSTS.find((h) => h.id === s.id)?.label ?? s.id))}`,
      advice: "Once it runs out, no mirror can open the address. The technical team has to renew it.",
    });
  if (r.chrome !== null && r.chrome < OLD_CHROME)
    problems.push({ serious: false, title: `Old browser (Chrome ${r.chrome})`, advice: "Update Chrome and Android System WebView in the Play Store." });
  return problems;
}
