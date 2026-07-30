import { ensureSchema, sql, type Task } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSchema();
  const tasks = (await sql`
    SELECT id, title, assignee, status, created_at, updated_at
    FROM tasks
    ORDER BY assignee ASC, created_at ASC
  `) as Task[];
  return Response.json({ tasks });
}

export async function POST(request: Request) {
  await ensureSchema();
  const body = await request.json();
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const assignee = typeof body.assignee === "string" ? body.assignee.trim() : "";

  if (!title || !assignee) {
    return Response.json(
      { error: "Nama tugas dan nama penanggung jawab wajib diisi." },
      { status: 400 }
    );
  }

  const [task] = (await sql`
    INSERT INTO tasks (title, assignee, status)
    VALUES (${title}, ${assignee}, 'todo')
    RETURNING id, title, assignee, status, created_at, updated_at
  `) as Task[];

  return Response.json({ task }, { status: 201 });
}
