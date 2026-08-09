import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | null = null;

function getClient(): NeonQueryFunction<false, false> {
  if (!client) {
    const connectionString =
      process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.DATABASE_URL_UNPOOLED;

    if (!connectionString) {
      throw new Error(
        "Database belum di-setup. Tambahkan environment variable DATABASE_URL (lihat README.md)."
      );
    }

    client = neon(connectionString);
  }
  return client;
}

export function sql(strings: TemplateStringsArray, ...values: unknown[]) {
  return getClient()(strings, ...values);
}

let schemaReady: Promise<unknown> | null = null;

async function createSchema() {
  await sql`
    CREATE TABLE IF NOT EXISTS streams (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      sort_order INT NOT NULL DEFAULT 0,
      archived BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS applications (
      id SERIAL PRIMARY KEY,
      stream_id INT NOT NULL REFERENCES streams(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE(stream_id, name)
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS initiatives (
      id SERIAL PRIMARY KEY,
      application_id INT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      pic TEXT NOT NULL DEFAULT '',
      archived BOOLEAN NOT NULL DEFAULT false,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      UNIQUE(application_id, name)
    )
  `;
  await sql`
    CREATE TABLE IF NOT EXISTS updates (
      id SERIAL PRIMARY KEY,
      initiative_id INT NOT NULL REFERENCES initiatives(id) ON DELETE CASCADE,
      period_label TEXT NOT NULL,
      rag TEXT NOT NULL DEFAULT 'green' CHECK (rag IN ('green', 'amber', 'red')),
      key_highlight TEXT NOT NULL DEFAULT '',
      progress_last_2wk TEXT NOT NULL DEFAULT '',
      plan_next_2wk TEXT NOT NULL DEFAULT '',
      risk_issue TEXT NOT NULL DEFAULT '',
      unlocking_needed TEXT NOT NULL DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `;
  await sql`CREATE INDEX IF NOT EXISTS applications_stream_id_idx ON applications(stream_id)`;
  await sql`CREATE INDEX IF NOT EXISTS initiatives_application_id_idx ON initiatives(application_id)`;
  await sql`CREATE INDEX IF NOT EXISTS updates_initiative_id_idx ON updates(initiative_id)`;
  await sql`CREATE INDEX IF NOT EXISTS updates_created_at_idx ON updates(created_at)`;
}

export function ensureSchema() {
  if (!schemaReady) {
    schemaReady = createSchema();
  }
  return schemaReady;
}

export type Rag = "green" | "amber" | "red";

export type Stream = {
  id: number;
  name: string;
  sort_order: number;
  archived: boolean;
  created_at: string;
};

export type Application = {
  id: number;
  stream_id: number;
  name: string;
  created_at: string;
};

export type Initiative = {
  id: number;
  application_id: number;
  name: string;
  pic: string;
  archived: boolean;
  created_at: string;
};

export type Update = {
  id: number;
  initiative_id: number;
  period_label: string;
  rag: Rag;
  key_highlight: string;
  progress_last_2wk: string;
  plan_next_2wk: string;
  risk_issue: string;
  unlocking_needed: string;
  created_at: string;
};

export async function upsertStream(name: string): Promise<Stream> {
  const [{ next_order }] = (await sql`
    SELECT COALESCE(MAX(sort_order), 0) + 1 AS next_order FROM streams
  `) as { next_order: number }[];

  const [stream] = (await sql`
    INSERT INTO streams (name, sort_order)
    VALUES (${name}, ${next_order})
    ON CONFLICT (name) DO UPDATE SET archived = false
    RETURNING id, name, sort_order, archived, created_at
  `) as Stream[];
  return stream;
}

export async function upsertApplication(
  streamId: number,
  name: string
): Promise<Application> {
  const [application] = (await sql`
    INSERT INTO applications (stream_id, name)
    VALUES (${streamId}, ${name})
    ON CONFLICT (stream_id, name) DO UPDATE SET name = EXCLUDED.name
    RETURNING id, stream_id, name, created_at
  `) as Application[];
  return application;
}

export async function upsertInitiative(
  applicationId: number,
  name: string,
  pic: string
): Promise<Initiative> {
  const [initiative] = (await sql`
    INSERT INTO initiatives (application_id, name, pic)
    VALUES (${applicationId}, ${name}, ${pic})
    ON CONFLICT (application_id, name) DO UPDATE SET
      pic = CASE WHEN EXCLUDED.pic <> '' THEN EXCLUDED.pic ELSE initiatives.pic END,
      archived = false
    RETURNING id, application_id, name, pic, archived, created_at
  `) as Initiative[];
  return initiative;
}

// Matches by name within a stream regardless of which application it's
// filed under, so imports from a source that names the application
// differently (e.g. a deck vs. the Excel tracker) still land on the same
// initiative instead of creating a duplicate.
export async function findInitiativeIdByNameInStream(
  streamName: string,
  initiativeName: string
): Promise<number | null> {
  const [row] = (await sql`
    SELECT initiatives.id FROM initiatives
    JOIN applications ON applications.id = initiatives.application_id
    JOIN streams ON streams.id = applications.stream_id
    WHERE streams.name = ${streamName}
      AND lower(trim(initiatives.name)) = lower(trim(${initiativeName}))
    LIMIT 1
  `) as { id: number }[];
  return row?.id ?? null;
}

export async function insertUpdate(
  initiativeId: number,
  data: {
    periodLabel: string;
    rag: Rag;
    keyHighlight: string;
    progressLast2wk: string;
    planNext2wk: string;
    riskIssue: string;
    unlockingNeeded: string;
  }
): Promise<Update> {
  const [update] = (await sql`
    INSERT INTO updates (
      initiative_id, period_label, rag, key_highlight,
      progress_last_2wk, plan_next_2wk, risk_issue, unlocking_needed
    )
    VALUES (
      ${initiativeId}, ${data.periodLabel}, ${data.rag}, ${data.keyHighlight},
      ${data.progressLast2wk}, ${data.planNext2wk}, ${data.riskIssue}, ${data.unlockingNeeded}
    )
    RETURNING id, initiative_id, period_label, rag, key_highlight, progress_last_2wk,
              plan_next_2wk, risk_issue, unlocking_needed, created_at
  `) as Update[];
  return update;
}
