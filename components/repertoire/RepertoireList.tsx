'use client';

import { useMemo, useState } from 'react';
import type { RepertoirePiece, RepertoireSection } from '@/lib/repertoire';

interface RepertoireListProps {
  sections: RepertoireSection[];
}

function normalize(text: string): string {
  // Strip accents so "fur elise" finds "Für Elise".
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function matches(piece: RepertoirePiece, query: string): boolean {
  if (!query) return true;
  const haystack = normalize([piece.title, piece.artist ?? '', ...piece.movements].join(' '));
  return query
    .split(/\s+/)
    .filter(Boolean)
    .every((word) => haystack.includes(word));
}

function PieceList({ title, pieces }: { title: string; pieces: RepertoirePiece[] }) {
  return (
    <section>
      <h2 className="text-3xl font-bold text-primary mb-2">{title}</h2>
      <p className="text-sm text-gray-500 mb-6">
        {pieces.length} {pieces.length === 1 ? 'piece' : 'pieces'}
      </p>
      {pieces.length === 0 ? (
        <p className="text-gray-600 italic">No matches.</p>
      ) : (
        <ul className="divide-y divide-gray-200 border-y border-gray-200">
          {pieces.map((piece) => (
            <li key={piece.id} className="py-3">
              <p className="font-medium text-gray-900">{piece.title}</p>
              {piece.artist && <p className="text-sm text-secondary">{piece.artist}</p>}
              {piece.movements.length > 0 && (
                <ul className="mt-1 text-sm text-gray-600 space-y-0.5">
                  {piece.movements.map((movement) => (
                    <li key={movement} className="pl-3 border-l-2 border-light-blue">
                      {movement}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default function RepertoireList({ sections }: RepertoireListProps) {
  const [search, setSearch] = useState('');
  const query = normalize(search.trim());

  const filtered = useMemo(
    () =>
      sections.map((section) => ({
        ...section,
        pieces: section.pieces.filter((p) => matches(p, query)),
      })),
    [sections, query],
  );

  return (
    <div>
      <div className="max-w-xl mx-auto mb-12">
        <label htmlFor="repertoire-search" className="sr-only">
          Search the song list
        </label>
        <input
          id="repertoire-search"
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by song, composer, or artist"
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:border-primary"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {filtered.map((section) => (
          <PieceList key={section.category.id} title={section.category.name} pieces={section.pieces} />
        ))}
      </div>
    </div>
  );
}
