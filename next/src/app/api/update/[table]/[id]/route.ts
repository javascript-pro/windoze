// src/app/api/update/[table]/[id]/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import { DB_PATH_MS } from '../../../env';

/**
 * NOTE:
 * - We avoid a top-level `import odbc from 'odbc'` so Next.js can build on macOS/Linux.
 * - The native addon is loaded lazily inside getPool(), which should run on Windows only.
 */

type Pool = any;
type Connection = any;

interface ApiResponse<T> {
  time: number;
  severity: 'success' | 'error';
  title: string;
  data?: T;
  description?: string;
  code?: number;
}

function withCORS<T>(res: NextResponse<T>) {
  res.headers.set('Access-Control-Allow-Origin', '*');
  res.headers.set('Access-Control-Allow-Methods', 'PATCH, OPTIONS');
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return res;
}

// Escape values for Access SQL
function escapeAccessValue(val: unknown): string {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'number') return String(val);
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  return `'${String(val).replace(/'/g, "''")}'`;
}

let pool: Pool | null = null;

async function getPool(): Promise<Pool> {
  if (process.platform !== 'win32') {
    throw new Error('ODBC/Access route is only supported on Windows.');
  }

  const odbc = await import('odbc');

  if (!pool) {
    await fs.access(DB_PATH_MS);
    pool = await odbc.pool(
      `Driver={Microsoft Access Driver (*.mdb, *.accdb)};Dbq=${DB_PATH_MS};`
    );
  }
  return pool!;
}

type ColumnInfo = {
  COLUMN_NAME?: string;
  TYPE_NAME?: string;
};

function toColumnRows(rows: unknown): ColumnInfo[] {
  if (!Array.isArray(rows)) return [];
  return (rows as any[]).map((r) => ({
    COLUMN_NAME: r?.COLUMN_NAME,
    TYPE_NAME: r?.TYPE_NAME,
  }));
}

/** Best-effort primary key guess: 'id' or `${table}ID` (case-insensitive) */
function guessPrimaryKey(table: string, columns: ColumnInfo[]): string | null {
  const names = columns.map((c) => (c.COLUMN_NAME ?? '').toLowerCase());
  if (names.includes('id')) return 'id';
  const guess = `${table.toLowerCase()}id`;
  const hit = columns.find((c) => (c.COLUMN_NAME ?? '').toLowerCase() === guess);
  return hit?.COLUMN_NAME ?? null;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ table: string; id: string }> }
) {
  let connection: Connection | null = null;

  try {
    const { table, id } = await context.params;

    if (!table || !id) {
      return withCORS(
        NextResponse.json<ApiResponse<null>>(
          {
            time: Date.now(),
            severity: 'error',
            title: 'Missing parameters',
            description: 'Table or ID not provided.',
            code: 400,
          },
          { status: 400 }
        )
      );
    }

    if (!/^\d+$/.test(id)) {
      return withCORS(
        NextResponse.json<ApiResponse<null>>(
          {
            time: Date.now(),
            severity: 'error',
            title: 'Invalid ID',
            description: 'ID must be numeric.',
            code: 400,
          },
          { status: 400 }
        )
      );
    }

    // Ensure the file exists (early, clearer error)
    await fs.access(DB_PATH_MS);

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return withCORS(
        NextResponse.json<ApiResponse<null>>(
          {
            time: Date.now(),
            severity: 'error',
            title: 'Invalid body',
            description: 'Request body must be a JSON object.',
            code: 400,
          },
          { status: 400 }
        )
      );
    }

    const fields = Object.keys(body as Record<string, unknown>);
    if (fields.length === 0) {
      return withCORS(
        NextResponse.json<ApiResponse<null>>(
          {
            time: Date.now(),
            severity: 'error',
            title: 'No fields to update',
            description: 'Request body is empty.',
            code: 400,
          },
          { status: 400 }
        )
      );
    }

    // Connect (lazy-load odbc)
    const pool = await getPool();
    connection = await pool.connect();

    // Validate table exists
    const tablesRes = await connection.tables(null, null, table, 'TABLE');
    const tablesArr = Array.isArray(tablesRes) ? (tablesRes as any[]) : [];
    if (tablesArr.length === 0) {
      return withCORS(
        NextResponse.json<ApiResponse<null>>(
          {
            time: Date.now(),
            severity: 'error',
            title: `${table} not found`,
            description: `The table '${table}' does not exist in the database.`,
            code: 404,
          },
          { status: 404 }
        )
      );
    }

    // Load columns, whitelist fields, and determine primary key
    const columnsRes = await connection.columns(null, null, table, null);
    const columns = toColumnRows(columnsRes);
    const validColumnSet = new Set(
      columns.map((c) => (c.COLUMN_NAME ?? '').toLowerCase())
    );

    // Check field names exist in table
    for (const f of fields) {
      if (!validColumnSet.has(f.toLowerCase())) {
        return withCORS(
          NextResponse.json<ApiResponse<null>>(
            {
              time: Date.now(),
              severity: 'error',
              title: 'Invalid column',
              description: `Column '${f}' does not exist in table '${table}'.`,
              code: 400,
            },
            { status: 400 }
          )
        );
      }
    }

    const pkName = guessPrimaryKey(table, columns) ?? `${table}ID`;

    // Build SET clause
    const setClause = fields
      .map((f) => `[${f}] = ${escapeAccessValue((body as any)[f])}`)
      .join(', ');

    const sql = `UPDATE [${table}] SET ${setClause} WHERE [${pkName}] = ${Number(
      id
    )}`;
    console.log('[API/Update] SQL:', sql);

    const result = await connection.query(sql);
    const rowsAffected = (result as any)?.count ?? 0;

    if (rowsAffected === 0) {
      return withCORS(
        NextResponse.json<ApiResponse<null>>(
          {
            time: Date.now(),
            severity: 'error',
            title: `Row not found`,
            description: `No row with ${pkName}=${id} was found in table '${table}'.`,
            code: 404,
          },
          { status: 404 }
        )
      );
    }

    return withCORS(
      NextResponse.json<ApiResponse<{ updatedId: string }>>({
        time: Date.now(),
        severity: 'success',
        title: `Row updated in ${table}`,
        data: { updatedId: id },
      })
    );
  } catch (error: unknown) {
    console.error('[API/Update] Error:', error);
    return withCORS(
      NextResponse.json<ApiResponse<null>>(
        {
          time: Date.now(),
          severity: 'error',
          title: 'Update failed',
          description: error instanceof Error ? error.message : String(error),
          code: 500,
        },
        { status: 500 }
      )
    );
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('[API/Update] Failed to close connection', err);
      }
    }
  }
}

export async function OPTIONS() {
  return withCORS(new NextResponse(null, { status: 204 }));
}
