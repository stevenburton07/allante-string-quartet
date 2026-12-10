import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { pieceInputSchema, pieceKey } from '@/lib/repertoire';
import { adminClient, badRequest, serverError } from '../auth';

const bodySchema = z.object({ pieces: z.array(pieceInputSchema).min(1).max(500) });

// Add one or more songs. Songs already on the list under the same heading
// (same title + artist, case and accents ignored) are skipped, not duplicated.
export async function POST(request: NextRequest) {
  try {
    const supabase = await adminClient();
    if (supabase instanceof NextResponse) return supabase;

    const parsed = bodySchema.safeParse(await request.json());
    if (!parsed.success) return badRequest('Every song needs a title and a heading.');

    const categoryIds = [...new Set(parsed.data.pieces.map((p) => p.category_id))];
    const { data: existing, error: readError } = await supabase
      .from('repertoire_pieces')
      .select('category_id, title, artist')
      .in('category_id', categoryIds);
    if (readError) return serverError('POST /api/admin/repertoire/pieces (read)', readError);

    const seen = new Set((existing ?? []).map((p) => `${p.category_id}|${pieceKey(p.title, p.artist)}`));
    const toInsert = parsed.data.pieces.filter((p) => {
      const key = `${p.category_id}|${pieceKey(p.title, p.artist)}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    if (toInsert.length > 0) {
      const { error } = await supabase.from('repertoire_pieces').insert(toInsert);
      if (error) {
        if (error.code === '23503') return badRequest('That heading no longer exists. Reload the page.');
        return serverError('POST /api/admin/repertoire/pieces', error);
      }
    }

    return NextResponse.json(
      { added: toInsert.length, skipped: parsed.data.pieces.length - toInsert.length },
      { status: 201 },
    );
  } catch (error) {
    return serverError('POST /api/admin/repertoire/pieces', error);
  }
}
