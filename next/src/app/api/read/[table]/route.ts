// src/app/api/table/[table]/route.ts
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
    console.log('[API/Table] Creating new ODBC pool...');
    await fs.access(DB_PATH_MS);
    pool = await odbc.pool(
      `Driver={Microsoft Access Driver (*.mdb, *.accdb)};Dbq=${DB_PATH_MS};`
    );
    console.log('[API/Table] Pool created');
  }
  return pool!;
}

// Response wrapper
interface ApiResponse<T> {
  time: number;
  severity: 'success' | 'error';
  title: string;
  data?: T;
  description?: string;
  code?: number;
}

// CORS helper
function withCORS<T>(res: NextResponse<T>) {
  res.headers.set('Access-Control-Allow-Origin', '*');
  res.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return res;
}

// --- GET /api/table/[table] ---
export async function GET(
  _request: Request,
  context: { params: Promise<{ table: string }> }
) {
  let connection: Connection | null = null;

  try {
    const { table } = await context.params;
    if (!table) {
      return withCORS(
        NextResponse.json<ApiResponse<null>>(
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

    console.log(`[API/Table] Fetching rows from: ${table}`);

    // Ensure DB file exists early for clearer errors
    await fs.access(DB_PATH_MS);

    const pool = await getPool();
    connection = await pool.connect();

    // --- Check if table exists ---
    const tablesRes = await connection.tables(null, null, table, 'TABLE');
    const tables = Array.isArray(tablesRes) ? (tablesRes as any[]) : [];
    if (tables.length === 0) {
      return withCORS(
        NextResponse.json<ApiResponse<null>>(
          {
            time: Date.now(),
            severity: 'error',
            title: `${table} nicht gefunden`,
            description: `Die Tabelle '${table}' existiert nicht in der Datenbank.`,
            code: 404,
          },
          { status: 404 }
        )
      );
    }

    // --- Query all rows ---
    const rows = (await connection.query(`SELECT * FROM [${table}]`)) as any[];

    const response: ApiResponse<any[]> = {
      time: Date.now(),
      severity: 'success',
      title: `Daten aus ${table} geladen (${rows.length} Zeilen)`,
      data: rows,
    };

    return withCORS(NextResponse.json(response));
  } catch (error: unknown) {
    console.error('[API/Table] Error while reading table data', error);

    const response: ApiResponse<null> = {
      time: Date.now(),
      severity: 'error',
      title: '„Bitte starten Sie ELLA neu.“',
      description: error instanceof Error ? error.message : String(error),
      code: 500,
    };

    return withCORS(NextResponse.json(response, { status: 500 }));
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (err) {
        console.error('[API/Table] Failed to close connection', err);
      }
    }
  }
}

// --- OPTIONS preflight for CORS ---
export async function OPTIONS() {
  return withCORS(new NextResponse(null, { status: 204 }));
}
