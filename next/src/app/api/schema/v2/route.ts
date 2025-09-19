// src/app/api/schema/v2/route.ts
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
    console.log('[API/SchemaV2] Creating new ODBC pool...');
    await fs.access(DB_PATH_MS);
    pool = await odbc.pool(
      `Driver={Microsoft Access Driver (*.mdb, *.accdb)};Dbq=${DB_PATH_MS};`
    );
    console.log('[API/SchemaV2] Pool created');
  }
  return pool!;
}

interface ColumnInfo {
  COLUMN_NAME?: string;
  TYPE_NAME?: string;
  ORDINAL_POSITION?: number;
  REMARKS?: string;
}

interface TableInfo {
  table: string;
  primaryKey: string | null;
  columns: ColumnInfo[];
}

interface PrimaryKeyInfo {
  table: string;
  primaryKey: string;
}

interface TableGroups {
  tables: TableInfo[];
  primaryKeys: PrimaryKeyInfo[];
}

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
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  return res;
}

/** Normalize ODBC columns() rows to a typed array */
function toColumnRows(rows: unknown): ColumnInfo[] {
  if (!Array.isArray(rows)) return [];
  return (rows as any[]).map((r) => ({
    COLUMN_NAME: r?.COLUMN_NAME,
    TYPE_NAME: r?.TYPE_NAME,
    ORDINAL_POSITION: r?.ORDINAL_POSITION,
    REMARKS: r?.REMARKS,
  }));
}

async function getFallbackPrimaryKey(connection: Connection, table: string) {
  try {
    const raw = await connection.columns(null, null, table, null);
    const columns = toColumnRows(raw);

    const lowerCols = columns.map((c) => (c.COLUMN_NAME ?? '').toLowerCase());
    if (lowerCols.includes('id')) return 'id';

    const guess = `${table.toLowerCase()}id`;
    const match = columns.find(
      (c) => (c.COLUMN_NAME ?? '').toLowerCase() === guess
    );
    return match?.COLUMN_NAME ?? null;
  } catch (err) {
    console.warn(`[API/SchemaV2] Fallback PK check failed for ${table}`, err);
    return null;
  }
}

const TABLES_TO_READ = [
  '_etiketten', 
  'Akten', 
  'Mandanten', 
  'Versicherer',
  'Schadenpositionen',
  'Schadentyp',
  'Zahlungen',
];

export async function GET() {
  let connection: Connection | null = null;

  try {
    const pool = await getPool();
    connection = await pool.connect();
    console.log('[API/SchemaV2] Got pooled connection');

    const groups: TableGroups = { tables: [], primaryKeys: [] };

    for (const tableName of TABLES_TO_READ) {
      const columnsRaw = await connection.columns(null, null, tableName, null);
      const columns = toColumnRows(columnsRaw);

      const primaryKey = await getFallbackPrimaryKey(connection, tableName);
      if (primaryKey) groups.primaryKeys.push({ table: tableName, primaryKey });

      groups.tables.push({ table: tableName, primaryKey, columns });
    }

    const response: ApiResponse<TableGroups> = {
      time: Date.now(),
      severity: 'success',
      title: 'Schema für ausgewählte Tabellen',
      data: groups,
    };

    return withCORS(NextResponse.json(response));
  } catch (error: unknown) {
    console.error('[API/SchemaV2] Error while reading tables', error);

    const response: ApiResponse<null> = {
      time: Date.now(),
      severity: 'error',
      title: 'Fehler beim Lesen der Tabellenliste',
      description: error instanceof Error ? error.message : String(error),
      code: 500,
    };

    return withCORS(NextResponse.json(response, { status: 500 }));
  } finally {
    if (connection) {
      try {
        await connection.close();
        console.log('[API/SchemaV2] Connection returned to pool');
      } catch (err) {
        console.error('[API/SchemaV2] Failed to return connection to pool', err);
      }
    }
  }
}

export async function OPTIONS() {
  return withCORS(new NextResponse(null, { status: 204 }));
}
