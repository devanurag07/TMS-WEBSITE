"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  chromeVersion,
  connectionTrace,
  deviceFacts,
  dnsServerInUse,
  downloadSpeed,
  probe,
  publicDns,
  stability,
  timedFetch,
  uploadSpeed,
  type Fact,
  type Probe,
} from "@/lib/health/browser";
import { API_ROUTES, APPS, BACKENDS, FILES, HOSTS, SLOW_MS, apiAnswerOk, type ServerReport, type Target } from "@/lib/health/targets";
import { findProblems, type Problem, type Results } from "@/lib/health/verdict";

const EMPTY: Results = { probes: {}, dns: {}, routes: {}, server: null, clockOffMs: null, stability: null, download: null, upload: null, chrome: null };

type State = "wait" | "ok" | "slow" | "fail";
const MARK: Record<State, { text: string; className: string }> = {
  wait: { text: "Checking", className: "text-neutral-500" },
  ok: { text: "✓ Working", className: "text-emerald-700" },
  slow: { text: "! Slow", className: "text-amber-700" },
  fail: { text: "✕ Failed", className: "text-red-700" },
};

const probeState = (p: Probe | undefined, okStatus: (s: number) => boolean = (s) => s < 500): State =>
  !p ? "wait" : !p.reached || (p.status !== null && !okStatus(p.status)) ? "fail" : p.ms > SLOW_MS ? "slow" : "ok";

const seconds = (ms: number) => (ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`);
const probeText = (p: Probe | undefined) => (!p ? "…" : p.reached ? seconds(p.ms) : p.timedOut ? "no answer" : "refused");

export function HealthCheck() {
  const [results, setResults] = useState<Results>(EMPTY);
  const [facts, setFacts] = useState<Fact[]>([]);
  const [running, setRunning] = useState(true);
  const [stage, setStage] = useState("Starting");
  const [finishedAt, setFinishedAt] = useState<Date | null>(null);
  const [copied, setCopied] = useState("");
  const busy = useRef(false);

  const run = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setRunning(true);
    setFinishedAt(null);
    setCopied("");
    setFacts([]);
    setResults({ ...EMPTY, chrome: chromeVersion(navigator.userAgent) });
    const add = (part: (r: Results) => Partial<Results>) => setResults((r) => ({ ...r, ...part(r) }));

    setStage("Checking the apps, backend and DNS");
    const device = deviceFacts().catch((): Fact[] => [["Device details", "could not be read"]]);
    const network = Promise.all([connectionTrace(), dnsServerInUse()]);
    await Promise.all([
      ...HOSTS.map(async (h) => {
        const p = await probe(h.host, h.path, BACKENDS.includes(h));
        add((r) => ({ probes: { ...r.probes, [h.id]: p } }));
      }),
      ...HOSTS.map(async (h) => {
        const d = await publicDns(h.host);
        add((r) => ({ dns: { ...r.dns, [h.id]: d } }));
      }),
      (async () => {
        try {
          const started = Date.now();
          const server: ServerReport = await timedFetch("/health/server", {}, async (res) => {
            if (!res.ok) throw new Error(String(res.status));
            return res.json();
          }, 15000);
          // The report was stamped just before it was sent; half a round trip at most is lost in that.
          add(() => ({ server, clockOffMs: Math.abs(Date.now() - server.time) < Date.now() - started ? 0 : Date.now() - server.time }));
        } catch {
          // no server view: the verdict says so
        }
      })(),
    ]);

    setStage("Checking each backend feature");
    await Promise.all(
      BACKENDS.map(async (b) => {
        // Three at a time: a burst would look slow on weak Wi-Fi.
        const queue = [...API_ROUTES];
        await Promise.all(
          [0, 1, 2].map(async () => {
            for (let route = queue.shift(); route; route = queue.shift()) {
              const key = b.id + route.path;
              const p = await probe(b.host, route.path, true);
              add((r) => ({ routes: { ...r.routes, [key]: p } }));
            }
          })
        );
      })
    );

    setStage("Testing how steady the connection is");
    const steady = await stability(BACKENDS[0]);
    add(() => ({ stability: steady }));

    setStage("Testing the internet speed");
    const download = await downloadSpeed().catch(() => null);
    add(() => ({ download }));
    const upload = await uploadSpeed().catch(() => null);
    add(() => ({ upload }));

    const [[trace, dnsServer], deviceList] = await Promise.all([network, device]);
    setFacts([
      ["Public internet address", trace.ip || "unknown"],
      ["DNS server in use", dnsServer || "could not be found out"],
      ["Country / Cloudflare location", `${trace.loc || "?"} / ${trace.colo || "?"}`],
      ["Secure connection", [trace.http, trace.tls].filter(Boolean).join(", ") || "unknown"],
      ...deviceList,
    ]);
    setFinishedAt(new Date());
    setRunning(false);
    busy.current = false;
  }, []);

  useEffect(() => {
    run();
  }, [run]);

  const problems = running ? [] : findProblems(results);

  const copy = async () => {
    const text = report(results, facts, problems, finishedAt);
    try {
      await navigator.clipboard.writeText(text);
      setCopied("Report copied");
    } catch {
      setCopied("Copying isn't allowed here. Take a photo of this page instead.");
    }
  };

  return (
    <main className="min-h-screen bg-white px-5 py-8 text-neutral-900 sm:px-10 sm:py-12">
      <div className="mx-auto max-w-4xl space-y-10">
        <header className="space-y-5">
          <h1 className="text-xl font-medium text-neutral-600">Mirror health check</h1>
          <Verdict running={running} stage={stage} problems={problems} />
          <noscript>
            <p className="text-xl font-semibold text-red-700">JavaScript is turned off in this browser. The mirror app needs it too.</p>
          </noscript>
          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={run} disabled={running} className="min-h-14 rounded-lg bg-teal-950 px-6 text-lg font-medium text-white disabled:opacity-50">
              Check again
            </button>
            <button type="button" onClick={copy} disabled={running} className="min-h-14 rounded-lg border border-neutral-400 px-6 text-lg font-medium disabled:opacity-50">
              Copy report
            </button>
            <p role="status" className="text-base text-neutral-600">
              {copied || (finishedAt ? `Finished ${finishedAt.toLocaleString()}` : "Takes about half a minute")}
            </p>
          </div>
        </header>

        <HostTable title="Apps" targets={APPS} results={results} running={running} />
        <HostTable title="Backend" targets={BACKENDS} results={results} running={running} />
        <RouteTable results={results} />
        <HostTable title="Pictures and videos" targets={FILES} results={results} running={running} />

        <Section title="Internet connection">
          <Facts
            facts={[
              ["Steadiness", results.stability ? `${results.stability.lost} of ${results.stability.sent} requests lost, ${results.stability.average} ms on average, ${results.stability.worst} ms at worst` : waiting(running)],
              ["Download", results.download !== null ? `${results.download} Mbps` : waiting(running)],
              ["Upload", results.upload !== null ? `${results.upload} Mbps` : waiting(running)],
              ["Mirror's clock", clockText(results.clockOffMs, running)],
              ...facts.slice(0, 4),
            ]}
          />
        </Section>
        <Section title="This mirror">
          <Facts facts={facts.length ? facts.slice(4) : [["Device details", waiting(running)]]} />
          <CameraTest />
        </Section>
        <p className="text-base text-neutral-600">
          This page only checks that everything answers. It doesn&apos;t log in, create a try-on or save anything about this mirror.
        </p>
      </div>
    </main>
  );
}

const waiting = (running: boolean) => (running ? "Checking…" : "could not be measured");
const clockText = (off: number | null, running: boolean) =>
  off === null ? waiting(running) : Math.abs(off) < 5000 ? "correct" : `${Math.round(Math.abs(off) / 1000)} seconds ${off > 0 ? "ahead" : "behind"}`;

function Verdict({ running, stage, problems }: { running: boolean; stage: string; problems: Problem[] }) {
  if (running)
    return (
      <div className="space-y-2">
        <p className="text-4xl font-semibold sm:text-5xl">Checking…</p>
        <p className="text-lg text-neutral-600">{stage}. If this never changes, the browser is too old: update Chrome.</p>
      </div>
    );
  if (!problems.length) return <p className="text-4xl font-semibold text-emerald-700 sm:text-5xl">Everything works</p>;
  return (
    <div className="space-y-5">
      <p className={`text-4xl font-semibold sm:text-5xl ${problems.some((p) => p.serious) ? "text-red-700" : "text-amber-700"}`}>
        {problems.length === 1 ? "1 problem found" : `${problems.length} problems found`}
      </p>
      <ol className="space-y-5">
        {problems.map((p) => (
          <li key={p.title} className="max-w-[65ch] space-y-1">
            <p className="text-2xl font-semibold">{p.title}</p>
            <p className="text-lg text-neutral-700">{p.advice}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Section({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-2xl font-semibold">{title}</h2>
      {note && <p className="max-w-[65ch] text-base text-neutral-600">{note}</p>}
      {children}
    </section>
  );
}

const Mark = ({ state }: { state: State }) => <span className={`whitespace-nowrap font-medium ${MARK[state].className}`}>{MARK[state].text}</span>;

const TH = "py-2 pr-4 text-left text-base font-medium text-neutral-600";
const TD = "py-3 pr-4 align-top text-lg";

function HostTable({ title, targets, results, running }: { title: string; targets: Target[]; results: Results; running: boolean }) {
  return (
    <Section title={title}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse">
          <thead>
            <tr className="border-b border-neutral-300">
              <th className={TH}>Address</th>
              <th className={TH}>From this mirror</th>
              <th className={TH}>From our server</th>
              <th className={TH}>DNS address</th>
            </tr>
          </thead>
          <tbody>
            {targets.map((t) => {
              const p = results.probes[t.id];
              const d = results.dns[t.id];
              const s = results.server?.results.find((x) => x.id === t.id);
              return (
                <tr key={t.id} className="border-b border-neutral-200">
                  <td className={TD}>
                    <span className="font-medium">{t.label}</span>
                    <span className="block break-all text-base text-neutral-600">{t.host}</span>
                  </td>
                  <td className={TD}>
                    <Mark state={probeState(p)} />
                    <span className="block text-base tabular-nums text-neutral-600">{probeText(p)}</span>
                  </td>
                  <td className={TD}>
                    {s ? <Mark state={s.ok ? "ok" : "fail"} /> : <span className="text-neutral-500">{running ? "Checking" : "Unknown"}</span>}
                    {s && <span className="block text-base tabular-nums text-neutral-600">{s.ok ? seconds(s.ms) : s.error || `error ${s.status}`}</span>}
                  </td>
                  <td className={`${TD} text-base tabular-nums`}>{!d ? "…" : d.exists === null ? "could not ask" : d.exists ? d.addresses.map((a) => <span key={a} className="block">{a}</span>) : <span className="font-medium text-red-700">none</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function RouteTable({ results }: { results: Results }) {
  return (
    <Section title="Backend features" note="“Working” means the feature answers. Making a real try-on needs a login, so that isn't tested here.">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] border-collapse">
          <thead>
            <tr className="border-b border-neutral-300">
              <th className={TH}>Feature</th>
              {BACKENDS.map((b) => (
                <th key={b.id} className={TH}>
                  {b.host}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {API_ROUTES.map((route) => (
              <tr key={route.path} className="border-b border-neutral-200">
                <td className={`${TD} font-medium`}>{route.label}</td>
                {BACKENDS.map((b) => {
                  const p = results.routes[b.id + route.path];
                  return (
                    <td key={b.id} className={TD}>
                      <Mark state={probeState(p, apiAnswerOk)} />{" "}
                      <span className="text-base tabular-nums text-neutral-600">
                        {probeText(p)}
                        {p && p.status !== null && !apiAnswerOk(p.status) && `, error ${p.status}`}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function Facts({ facts }: { facts: Fact[] }) {
  return (
    <dl className="border-t border-neutral-300">
      {facts.map(([name, value]) => (
        <div key={name} className="grid gap-x-6 border-b border-neutral-200 py-3 sm:grid-cols-[16rem_1fr]">
          <dt className="text-lg text-neutral-600">{name}</dt>
          <dd className="break-words text-lg [overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

const CAMERA_ERRORS: Record<string, string> = {
  NotAllowedError: "The camera is blocked. Allow it for this browser in Android settings, under Apps, then Permissions.",
  NotFoundError: "No camera found. Check its cable, then restart the mirror.",
  NotReadableError: "The camera is in use by another app or has stopped responding. Restart the mirror.",
};

function CameraTest() {
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [state, setState] = useState<{ on: boolean; text: string }>({ on: false, text: "" });

  const stop = () => {
    stream.current?.getTracks().forEach((t) => t.stop());
    stream.current = null;
  };
  useEffect(() => stop, []);

  const toggle = async () => {
    if (state.on) {
      stop();
      return setState({ on: false, text: "" });
    }
    if (!navigator.mediaDevices?.getUserMedia) return setState({ on: false, text: "This browser can't use a camera." });
    setState({ on: false, text: "Opening the camera…" });
    try {
      const s = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1920 }, height: { ideal: 1080 } } });
      stop();
      stream.current = s;
      const track = s.getVideoTracks()[0];
      const { width, height } = track.getSettings();
      setState({ on: true, text: `${track.label || "Camera"}, ${width} × ${height}` });
      if (video.current) {
        video.current.srcObject = s;
        await video.current.play().catch(() => undefined);
      }
    } catch (e) {
      const { name, message } = e as Error;
      setState({ on: false, text: CAMERA_ERRORS[name] ?? `The camera didn't open: ${message}` });
    }
  };

  return (
    <div className="space-y-3 pt-2">
      <button type="button" onClick={toggle} className="min-h-14 rounded-lg border border-neutral-400 px-6 text-lg font-medium">
        {state.on ? "Stop camera" : "Test camera"}
      </button>
      <p role="status" className="text-lg">
        {state.text}
      </p>
      <video ref={video} muted playsInline className={state.on ? "max-h-[480px] rounded-lg bg-black" : "hidden"} />
    </div>
  );
}

/** Plain text for WhatsApp or email. */
function report(r: Results, facts: Fact[], problems: Problem[], at: Date | null): string {
  const host = (t: Target) => {
    const s = r.server?.results.find((x) => x.id === t.id);
    const d = r.dns[t.id];
    return `${MARK[probeState(r.probes[t.id])].text} ${t.host}: mirror ${probeText(r.probes[t.id])}; server ${s ? (s.ok ? seconds(s.ms) : s.error || `error ${s.status}`) : "unknown"}; DNS ${d?.addresses.join(" ") || (d?.exists === false ? "none" : "unknown")}; certificate ${s?.certDays ?? "?"} days`;
  };
  return [
    `Mirror health check, ${at?.toLocaleString() ?? ""}`,
    "",
    ...(problems.length ? problems.map((p) => `PROBLEM: ${p.title}. ${p.advice}`) : ["Everything works"]),
    "",
    ...HOSTS.map(host),
    "",
    ...BACKENDS.flatMap((b) =>
      API_ROUTES.map((route) => {
        const p = r.routes[b.id + route.path];
        return `${MARK[probeState(p, apiAnswerOk)].text} ${route.label} (${b.host}): ${probeText(p)}, status ${p?.status ?? "none"}`;
      })
    ),
    "",
    `Steadiness: ${r.stability ? `${r.stability.lost} of ${r.stability.sent} lost, average ${r.stability.average} ms, worst ${r.stability.worst} ms` : "unknown"}`,
    `Download ${r.download ?? "?"} Mbps, upload ${r.upload ?? "?"} Mbps`,
    `Clock: ${clockText(r.clockOffMs, false)}`,
    ...facts.map(([name, value]) => `${name}: ${value}`),
  ].join("\n");
}
