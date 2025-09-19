// src/app/api/create/[table]/route.ts
import { NextResponse } from 'next/server';
import fs from 'fs/promises';
import { DB_PATH_MS } from '../../env';

/**
 * Avoid top-level `import odbc` so Next.js can build on macOS/Linux.
 * Load the native addon lazily in getPool() (intended to run on Windows).
 */

// Minimal runtime types to avoid importing from 'odbc'
type Pool = any;
type Connection = any;

let pool: Pool | null = null;

async function getPool(): Promise<Pool> {
  if (process.platform !== 'win32') {
    throw new Error('ODBC/Access route is only supported on Windows.');
  }
  const odbc = await import('odbc');

  if (!pool) {
    console.log('[API/Create] Creating new ODBC pool...');
    await fs.access(DB_PATH_MS);
    pool = await odbc.pool(
      `Driver={Microsoft Access Driver (*.mdb, *.accdb)};Dbq=${DB_PATH_MS};`
    );
    console.log('[API/Create] Pool created');
  }
  return pool!;
}

// CORS helper
function withCORS<T>(res: NextResponse<T>) {
  res.headers.set('Access-Control-Allow-Origin', '*');
  res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return res;
}

// Escape single quotes for SQL literals
function escapeValue(val: unknown) {
  if (typeof val === 'string') {
    return val.replace(/'/g, "''");
  }
  return val as any;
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

// --- POST /api/create/[table] ---
export async function POST(
  request: Request,
  context: { params: Promise<{ table: string }> }
) {
  let connection: Connection | null = null;

  try {
    const { table } = await context.params;

    if (!table) {
      return withCORS(
        NextResponse.json(
          {
            time: Date.now(),
            severity: 'error',
            title: 'Missing table name',
            description: 'No table name was provided in the request.',
            code: 400,
          },
          { status: 400 }
        )
      );
    }

    console.log(`[API/Create] Insert request for table: ${table}`);

    const pool = await getPool();
    connection = await pool.connect();

    // --- Check if table exists ---
    const tablesRes = await connection.tables(null, null, table, 'TABLE');
    const tables = Array.isArray(tablesRes) ? (tablesRes as any[]) : [];
    if (tables.length === 0) {
      return withCORS(
        NextResponse.json(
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

    // --- Parse body ---
    const body = await request.json().catch(() => null as any);
    const keys = Object.keys(body ?? {});
    if (keys.length === 0) {
      return withCORS(
        NextResponse.json(
          {
            time: Date.now(),
            severity: 'error',
            title: 'No data provided',
            description: 'The request body did not contain any fields to insert.',
            code: 400,
          },
          { status: 400 }
        )
      );
    }

    // --- Get table columns ---
    const columnsRes = await connection.columns(null, null, table, null);
    const columnRows = toColumnRows(columnsRes);

    const validColumns = new Map<string, string>(
      columnRows.map((c) => [
        (c.COLUMN_NAME ?? '').toUpperCase(),
        (c.TYPE_NAME ?? '').toUpperCase(),
      ])
    );

    // --- Build insert SQL with escaped values ---
    const insertColumns: string[] = [];
    const insertValuesEscaped: string[] = [];

    for (const key of keys) {
      const colType = validColumns.get(key.toUpperCase());
      if (!colType) {
        return withCORS(
          NextResponse.json(
            {
              time: Date.now(),
              severity: 'error',
              title: 'Invalid column',
              description: `Column '${key}' does not exist in table '${table}'.`,
              code: 400,
            },
            { status: 400 }
          )
        );
      }

      insertColumns.push(`[${key}]`);

      const val = (body as any)[key];
      if (val === null || val === undefined) {
        insertValuesEscaped.push('NULL');
      } else if (typeof val === 'number') {
        insertValuesEscaped.push(val.toString());
      } else {
        insertValuesEscaped.push(`'${escapeValue(val)}'`);
      }
    }

    const sql = `INSERT INTO [${table}] (${insertColumns.join(', ')}) VALUES (${insertValuesEscaped.join(', ')})`;
    console.log('[API/Create] Executing SQL:', sql);

    await connection.query(sql);

    // --- Fetch new ID ---
    let newId: number | null = null;
    try {
      const idResult = (await connection.query('SELECT @@IDENTITY AS lastId')) as any[];
      newId = idResult?.[0]?.lastId ? Number(idResult[0].lastId) : null;
    } catch (err) {
      console.warn('[API/Create] Could not fetch new ID', err);
    }

    return withCORS(
      NextResponse.json({
        time: Date.now(),
        severity: 'success',
        title: `Row inserted into ${table}`,
        data: { id: newId },
      })
    );
  } catch (error: unknown) {
    console.error('[API/Create] Error inserting row', error);
    return withCORS(
      NextResponse.json(
        {
          time: Date.now(),
          severity: 'error',
          title: 'Insert failed',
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
        console.error('[API/Create] Failed to close connection', err);
      }
    }
  }
}

// --- OPTIONS preflight for CORS ---
export async function OPTIONS() {
  return withCORS(new NextResponse(null, { status: 204 }));
}
