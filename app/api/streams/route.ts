import { ensureSchema, sql, type Stream } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSchema();
  const streams = (await sql`
    SELECT id, name, sort_order, archived, created_at
    FROM streams
    WHERE archived = false
    ORDER BY sort_order ASC, name ASC
  `) as Stream[];
  return Response.json({ streams });
}

export async function POST(request: Request) {
  await ensureSchema();
  const body = await request.json();
  const name = typeof body.name === "string" ? body.name.trim() : "";

  if (!name) {
    return Response.json({ error: "Nama stream wajib diisi." }, { status: 400 });
  }

  const [{ next_order }] = (await sql`
    SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM streams
  `) as { next_order: number }[];

  const [stream] = (await sql`
    INSERT INTO streams (name, sort_order)
    VALUES (${name}, ${next_order})
    ON CONFLICT (name) DO UPDATE SET archived = false
    RETURNING id, name, sort_order, archived, created_at
  `) as Stream[];

  return Response.json({ stream }, { status: 201 });
}
