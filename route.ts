import { NextRequest } from "next/server";
import { db } from "@/db";
import { bookmarks } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(bookmarks).orderBy(desc(bookmarks.createdAt));
  return Response.json({ bookmarks: rows });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (typeof body.lat !== "number" || typeof body.lng !== "number" || !body.name) {
    return Response.json({ error: "name, lat, lng required" }, { status: 400 });
  }
  const [row] = await db.insert(bookmarks).values({
    name: String(body.name).slice(0, 255),
    nameEn: body.nameEn ? String(body.nameEn).slice(0, 255) : null,
    lat: body.lat, lng: body.lng,
    zoom: body.zoom ?? 14, pitch: body.pitch ?? 0, bearing: body.bearing ?? 0,
    category: body.category || "custom",
    notes: body.notes || null,
  }).returning();
  return Response.json({ bookmark: row }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return Response.json({ error: "id required" }, { status: 400 });
  await db.delete(bookmarks).where(eq(bookmarks.id, id));
  return Response.json({ ok: true });
}
