import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { categoryNameSchema } from '@/lib/repertoire';
import { adminClient, badRequest, serverError } from '../auth';

const bodySchema = z.object({ name: categoryNameSchema });

// Add a heading. It goes to the end of the page.
export async function POST(request: NextRequest) {
  try {
    const supabase = await adminClient();
    if (supabase instanceof NextResponse) return supabase;

    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) return badRequest('The heading needs a name.');

    const { data: last } = await supabase
      .from('repertoire_categories')
      .select('sort_order')
      .order('sort_order', { ascending: false })
      .limit(1)
      .maybeSingle();

    const { error } = await supabase
      .from('repertoire_categories')
      .insert({ name: parsed.data.name, sort_order: (last?.sort_order ?? -1) + 1 });
    if (error) {
      if (error.code === '23505') return badRequest('There is already a heading with that name.');
      return serverError('POST /api/admin/repertoire/categories', error);
    }

    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    return serverError('POST /api/admin/repertoire/categories', error);
  }
}
