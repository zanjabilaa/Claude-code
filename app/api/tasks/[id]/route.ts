import { ensureSchema, sql, type Task, type TaskStatus } from "@/lib/db";

export const dynamic = "force-dynamic";

const VALID_STATUSES: TaskStatus[] = ["todo", "doing", "done"];

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  await ensureSchema();
  const { id } = await params;
  const body = await request.json();
  const status = body.status as TaskStatus;

  if (!VALID_STATUSES.includes(status)) {
    return Response.json({ error: "Status tidak valid." }, { status: 400 });
  }

  const [task] = (await sql`
    UPDATE tasks
    SET status = ${status}, updated_at = now()
    WHERE id = ${id}
    RETURNING id, title, assignee, status, created_at, updated_at
  `) as Task[];

  if (!task) {
    return Response.json({ error: "Tugas tidak ditemukan." }, { status: 404 });
  }

  return Response.json({ task });
}
