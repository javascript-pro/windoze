// src/app/api/delete/[table]/[id]/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import { DB_PATH_MS } from '../../../env';

/**
 * We avoid a top-level `import odbc` so Next.js can build on macOS/Linux.
 * The native addon is loaded lazily inside getPool() and intended to run on Windows.
 */

// Minimal runtime types to keep TS happy without importing from 'odbc'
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
  res.headers.set('Access-Control-Allow-Methods', 'DELETE, OPTIONS');
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return res;
}

let pool: Pool | null = null;

async function getPool(): Promise<Pool> {
  if (process.platform !== 'win32') {
    throw new Error('ODBC/Access route is only supported on Windows.');
  }
  const odbc = await import('odbc');

  if (!pool) {
    console.log('[API/Delete] Creating new ODBC pool...');
    await fs.access(DB_PATH_MS);
    pool = await odbc.pool(
      `Driver={Microsoft Access Driver (*.mdb, *.accdb)};Dbq=${DB_PATH_MS};`
    );
    console.log('[API/Delete] Pool created');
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
function guessPrimaryKey(table: string, columns: ColumnInfo[]): string {
  const names = columns.map((c) => (c.COLUMN_NAME ?? '').toLowerCase());
  if (names.includes('id')) return 'id';
  const guess = `${table.toLowerCase()}id`;
  const hit = columns.find((c) => (c.COLUMN_NAME ?? '').toLowerCase() === guess);
  return hit?.COLUMN_NAME ?? `${table}ID`;
}

// --- DELETE /api/delete/[table]/[id] ---
export async function DELETE(
  _request: Request,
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

    // Ensure DB file exists early for clearer errors
    await fs.access(DB_PATH_MS);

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

    // Determine primary key
    const columnsRes = await connection.columns(null, null, table, null);
    const columns = toColumnRows(columnsRes);
    const pkName = guessPrimaryKey(table, columns);

    // Execute delete
    const sql = `DELETE FROM [${table}] WHERE [${pkName}] = ${Number(id)}`;
    console.log('[API/Delete] SQL:', sql);

    const result = await connection.query(sql);
    const rowsAffected = (result as any)?.count ?? 0;

    if (rowsAffected === 0) {
      return withCORS(
        NextResponse.json<ApiResponse<null>>(
          {
            time: Date.now(),
            severity: 'error',
            title: 'Row not found',
            description: `No row with ${pkName}=${id} was found in table '${table}'.`,
            code: 404,
          },
          { status: 404 }
        )
      );
    }

    return withCORS(
      NextResponse.json<ApiResponse<{ deletedId: string }>>({
        time: Date.now(),
        severity: 'success',
        title: `Row deleted from ${table}`,
        data: { deletedId: id },
      })
    );
  } catch (error: unknown) {
    console.error('[API/Delete] Error:', error);
    return withCORS(
      NextResponse.json<ApiResponse<null>>(
        {
          time: Date.now(),
          severity: 'error',
          title: 'Delete failed',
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
        console.error('[API/Delete] Failed to close connection', err);
      }
    }
  }
}

// --- OPTIONS preflight ---
export async function OPTIONS() {
  return withCORS(new NextResponse(null, { status: 204 }));
}
