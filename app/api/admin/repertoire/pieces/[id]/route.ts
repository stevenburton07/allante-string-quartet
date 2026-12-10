import { NextRequest, NextResponse } from 'next/server';
import { pieceInputSchema } from '@/lib/repertoire';
import { adminClient, badRequest, serverError } from '../../auth';

type Params = { params: Promise<{ id: string }> };

// Edit a song (title, artist, movements, heading).
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const supabase = await adminClient();
    if (supabase instanceof NextResponse) return supabase;

    const parsed = pieceInputSchema.safeParse(await request.json());
    if (!parsed.success) return badRequest('A song needs a title and a heading.');

    const { error } = await supabase
      .from('repertoire_pieces')
      .update({ ...parsed.data, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) {
      if (error.code === '23503') return badRequest('That heading no longer exists. Reload the page.');
      return serverError('PATCH /api/admin/repertoire/pieces/[id]', error);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError('PATCH /api/admin/repertoire/pieces/[id]', error);
  }
}

// Remove a song.
export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    const supabase = await adminClient();
    if (supabase instanceof NextResponse) return supabase;

    const { error } = await supabase.from('repertoire_pieces').delete().eq('id', id);
    if (error) return serverError('DELETE /api/admin/repertoire/pieces/[id]', error);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return serverError('DELETE /api/admin/repertoire/pieces/[id]', error);
  }
}
