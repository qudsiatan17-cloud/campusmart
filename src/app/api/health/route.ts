import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";

import { db } from "@/db";
import { logEvent } from "@/lib/logger";

export const dynamic = "force-dynamic";

/** GET /api/health: liveness plus a real database ping (M4.4). */
export async function GET() {
  const started = performance.now();
  try {
    await db.execute(sql`SELECT 1`);
    const durationMs = Math.round(performance.now() - started);
    logEvent("api.health", { durationMs, database: "connected" });
    return NextResponse.json(
      {
        status: "ok",
        database: "connected",
        durationMs,
        uptimeSeconds: Math.round(process.uptime()),
        timestamp: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    logEvent("api.health", { database: "unavailable" });
    return NextResponse.json(
      {
        status: "error",
        database: "unavailable",
        error: { code: "db_unavailable", message: "Database ping failed." },
        timestamp: new Date().toISOString(),
      },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
