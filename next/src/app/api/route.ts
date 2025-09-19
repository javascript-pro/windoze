// C:\Users\CH\Desktop\ella\next\src\app\api\route.ts
import { NextResponse } from 'next/server';
import { ELLA_API } from './env';

export async function GET() {
  try {
    // Hello
    return NextResponse.json({
      title: `EllaAPI`,
      description: 'Endpoints für EllaAPI',
      severity: 'success',
      time: Date.now(),
      data: {
        // db: `${DB_PATH_MS}/test`,
        // next: ELLA_NEXT,
        schema: `${ELLA_API}/schema`,
        schema2: `${ELLA_API}/schema/v2`,
      }
    });

  } catch (error) {
    return NextResponse.json({
      time: Date.now(),
      severity: 'error',
      title: `Fehle`,
      description: String(error),
      code: 500,
    });
  }
}
