import { randomBytes } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Random, so nothing on the way can shrink it and flatter the result.
const SAMPLE = new Uint8Array(randomBytes(1024 * 1024));

/** Download test: 1 MB. */
export function GET() {
  return new Response(SAMPLE, { headers: { "Content-Type": "application/octet-stream", "Cache-Control": "no-store, no-transform" } });
}

/** Upload test: counts the bytes and throws them away. */
export async function POST(request: Request) {
  const { byteLength } = await request.arrayBuffer();
  return NextResponse.json({ received: byteLength }, { headers: { "Cache-Control": "no-store" } });
}
