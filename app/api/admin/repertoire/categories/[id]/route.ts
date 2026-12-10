import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { categoryNameSchema } from '@/lib/repertoire';
import { adminClient, badRequest, serverError } from '../../auth';

type Params = { params: Promise<{ id: string }> };

const bodySchema = z.object({ name: categoryNameSchema });

// Rename a heading.
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const supabase = await adminClient();
    if (supabase instanceof NextResponse) return supabase;

    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) return badRequest('The heading needs a name.');

    const { error } = await supabase
      .from('repertoire_categories')
      .update({ name: parsed.data.name })
      .eq('id', id);
    if (error) {
      if (error.code === '23505') return badRequest('There is already a heading with that name.');
      return serverError('PATCH /api/admin/repertoire/categories/[id]', error);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError('PATCH /api/admin/repertoire/categories/[id]', error);
  }
}

// Delete a heading — only once it has no songs. The database enforces this too
// (ON DELETE RESTRICT); the count here just gives a clear message.
export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const supabase = await adminClient();
    if (supabase instanceof NextResponse) return supabase;

    const { count, error: countError } = await supabase
      .from('repertoire_pieces')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', id);
    if (countError) return serverError('DELETE /api/admin/repertoire/categories/[id] (count)', countError);
    if (count) {
      return badRequest(
        `This heading still has ${count} ${count === 1 ? 'song' : 'songs'}. Move or delete them first.`,
      );
    }

    const { error } = await supabase.from('repertoire_categories').delete().eq('id', id);
    if (error) {
      if (error.code === '23503') return badRequest('This heading still has songs. Move or delete them first.');
      return serverError('DELETE /api/admin/repertoire/categories/[id]', error);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError('DELETE /api/admin/repertoire/categories/[id]', error);
  }
}
