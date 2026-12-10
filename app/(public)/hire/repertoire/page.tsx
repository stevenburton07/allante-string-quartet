import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import RepertoireList from '@/components/repertoire/RepertoireList';
import { createClient } from '@/lib/supabase/server';
import { buildSections } from '@/lib/repertoire';

export const metadata: Metadata = {
  title: 'Wedding & Event Song List',
  description:
    'Browse the songs the Allante String Quartet plays for weddings, ceremonies, receptions, and events in Utah: classical favorites and modern songs. Custom arrangements available.',
};

// Edited in /admin/repertoire; changes should show on the next visit.
export const dynamic = 'force-dynamic';

export default async function SongListPage() {
  const supabase = await createClient();
  const [{ data: categories }, { data: pieces }] = await Promise.all([
    supabase.from('repertoire_categories').select('id, name, sort_order'),
    supabase.from('repertoire_pieces').select('id, category_id, title, artist, movements'),
  ]);

  const sections = buildSections(categories ?? [], pieces ?? []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative py-16 md:py-24">
        <div className="absolute inset-0 z-0">
          <Image
            src="/images/allante.jpg"
            alt="Allante String Quartet"
            fill
            className="object-cover opacity-25"
            style={{ objectPosition: '50% 47.5%' }}
            priority
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4 text-primary">Song List</h1>
          <p className="text-xl max-w-3xl mx-auto text-gray-900">
            Music for your wedding, reception, or event
          </p>
        </div>
      </section>

      <div className="py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <RepertoireList sections={sections} />

          {/* Custom requests */}
          <section className="mt-16 bg-light-gray rounded-lg p-8 text-center max-w-3xl mx-auto">
            <h2 className="text-2xl font-bold text-primary mb-3">Don't see your song?</h2>
            <p className="text-gray-700 mb-6">
              We're always adding to our list, and we can arrange music that doesn't already
              exist for strings. Tell us what you have in mind.
            </p>
            <Link
              href="/hire#quote"
              className="inline-block bg-secondary text-white px-6 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity"
            >
              Request a quote
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
