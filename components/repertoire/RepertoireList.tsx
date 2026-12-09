'use client';

import { useMemo, useState } from 'react';
import type { RepertoirePiece } from '@/lib/repertoire';

interface RepertoireListProps {
  classical: RepertoirePiece[];
  modern: RepertoirePiece[];
}

function normalize(text: string): string {
  // Strip accents so "fur elise" finds "Für Elise".
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
}

function matches(piece: RepertoirePiece, query: string): boolean {
  if (!query) return true;
  const haystack = normalize([piece.title, piece.by ?? '', ...(piece.movements ?? [])].join(' '));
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
            <li key={`${piece.title}|${piece.by ?? ''}`} className="py-3">
              <p className="font-medium text-gray-900">{piece.title}</p>
              {piece.by && <p className="text-sm text-secondary">{piece.by}</p>}
              {piece.movements && (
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

export default function RepertoireList({ classical, modern }: RepertoireListProps) {
  const [search, setSearch] = useState('');
  const query = normalize(search.trim());

  const filteredClassical = useMemo(() => classical.filter((p) => matches(p, query)), [classical, query]);
  const filteredModern = useMemo(() => modern.filter((p) => matches(p, query)), [modern, query]);

  return (
    <div>
      <div className="max-w-xl mx-auto mb-12">
        <label htmlFor="repertoire-search" className="sr-only">
          Search the repertoire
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
        <PieceList title="Classical" pieces={filteredClassical} />
        <PieceList title="Modern" pieces={filteredModern} />
      </div>
    </div>
  );
}
