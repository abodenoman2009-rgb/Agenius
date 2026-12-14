import { NextRequest } from "next/server";
import { db } from "@/db";
import { preferences } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(preferences);
  const map: Record<string, unknown> = {};
  for (const r of rows) map[r.key] = r.value;
  return Response.json({ preferences: map });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const entries = Object.entries(body || {});
  for (const [key, value] of entries) {
    await db.insert(preferences).values({ key, value })
      .onConflictDoUpdate({ target: preferences.key, set: { value, updatedAt: new Date() } });
  }
  return Response.json({ ok: true });
}
