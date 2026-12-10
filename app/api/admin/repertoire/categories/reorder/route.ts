import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { adminClient, badRequest, serverError } from '../../auth';

const bodySchema = z.object({ ids: z.array(z.uuid()).min(1).max(100) });

// Set the order headings appear on the page: `ids` top to bottom.
export async function POST(request: NextRequest) {
  try {
    const supabase = await adminClient();
    if (supabase instanceof NextResponse) return supabase;

    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) return badRequest('Invalid order.');

    const results = await Promise.all(
      parsed.data.ids.map((id, index) =>
        supabase.from('repertoire_categories').update({ sort_order: index }).eq('id', id),
      ),
    );
    const failed = results.find((result) => result.error);
    if (failed) return serverError('POST /api/admin/repertoire/categories/reorder', failed.error);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError('POST /api/admin/repertoire/categories/reorder', error);
  }
}
