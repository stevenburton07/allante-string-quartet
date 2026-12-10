import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import RepertoireManager from '@/components/admin/RepertoireManager';
import type { RepertoireCategory, RepertoirePiece } from '@/lib/repertoire';

export const dynamic = 'force-dynamic';

export default async function AdminRepertoirePage() {
  await requireAdmin();
  const supabase = await createClient();

  const [categoriesResult, piecesResult] = await Promise.all([
    supabase.from('repertoire_categories').select('id, name, sort_order'),
    supabase.from('repertoire_pieces').select('id, category_id, title, artist, movements'),
  ]);

  const loadError = categoriesResult.error || piecesResult.error;
  if (loadError) console.error('Error loading repertoire:', loadError);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-primary">Song list</h1>
        <p className="text-gray-600 mt-2">
          The songs on the{' '}
          <Link href="/hire/repertoire" target="_blank" className="text-secondary underline hover:text-primary">
            Song List page
          </Link>{' '}
          under Hire us. Changes show on the site as soon as you save.
        </p>
      </div>

      {loadError ? (
        <div className="p-4 rounded-lg bg-red-50 text-red-800 border border-red-200">
          Couldn't load the song list. Try reloading the page.
        </div>
      ) : (
        <RepertoireManager
          categories={(categoriesResult.data ?? []) as RepertoireCategory[]}
          pieces={(piecesResult.data ?? []) as RepertoirePiece[]}
        />
      )}
    </div>
  );
}
