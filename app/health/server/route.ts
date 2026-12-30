import { lookup } from "node:dns/promises";
import { connect } from "node:tls";
import { NextResponse } from "next/server";

import { APPS, HOSTS, type ServerReport, type ServerResult, type Target } from "@/lib/health/targets";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMIT_MS = 6000;
/** Many mirrors (or a stranger) pressing "Check again" must not turn into load on our own servers. */
const KEEP_MS = 15000;
let last: { at: number; report: Promise<Omit<ServerReport, "time">> } | null = null;

function certDays(host: string): Promise<number | null> {
  return new Promise((resolve) => {
    const socket = connect({ host, port: 443, servername: host, timeout: LIMIT_MS });
    const done = (days: number | null) => {
      socket.destroy();
      resolve(days);
    };
    socket.once("secureConnect", () => {
      const end = Date.parse(socket.getPeerCertificate().valid_to);
      done(Number.isNaN(end) ? null : Math.floor((end - Date.now()) / 86_400_000));
    });
    socket.once("timeout", () => done(null));
    socket.once("error", () => done(null));
  });
}

async function check(target: Target): Promise<ServerResult> {
  const { id, host } = target;
  // Apps: open the real first page, so a removed or broken app doesn't count as working.
  const path = APPS.includes(target) ? "/" : target.path;
  const addresses = lookup(host, { all: true }).then(
    (all) => all.map((a) => a.address),
    () => []
  );
  const cert = certDays(host);
  const started = Date.now();
  let status: number | null = null;
  let error = "";
  try {
    // "manual": a redirect is an answer too, and some apps redirect to a language first.
    const res = await fetch(`https://${host}${path}`, { redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(LIMIT_MS) });
    status = res.status;
    await res.body?.cancel();
  } catch (e) {
    const err = e as Error & { cause?: { code?: string } };
    error = err.name === "TimeoutError" ? "No answer in time" : err.cause?.code || err.message;
  }
  const ms = Date.now() - started;
  return { id, ok: status !== null && status < 500 && status !== 404, status, ms, error, addresses: await addresses, certDays: await cert };
}

export async function GET() {
  if (!last || Date.now() - last.at > KEEP_MS) {
    last = {
      at: Date.now(),
      report: Promise.all(HOSTS.map(check)).then((results) => ({ region: process.env.VERCEL_REGION ?? "local", results })),
    };
  }
  const report: ServerReport = { ...(await last.report), time: Date.now() };
  return NextResponse.json(report, { headers: { "Cache-Control": "no-store" } });
}
