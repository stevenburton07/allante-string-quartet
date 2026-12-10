// The quartet's gig repertoire, shown on /hire/repertoire.
//
// The songs and their headings live in Supabase (`repertoire_categories`,
// `repertoire_pieces`, migration 015) and are edited in /admin/repertoire.
// This file holds the shared types, validation and sorting.

import { z } from 'zod';

export interface RepertoireCategory {
  id: string;
  name: string;
  sort_order: number;
}

export interface RepertoirePiece {
  id: string;
  category_id: string;
  title: string;
  /** Composer (classical) or the artist the song is known by (modern). */
  artist: string | null;
  movements: string[];
}

export interface RepertoireSection {
  category: RepertoireCategory;
  pieces: RepertoirePiece[];
}

const trimmed = (max: number) => z.string().trim().min(1).max(max);

export const pieceInputSchema = z.object({
  category_id: z.uuid(),
  title: trimmed(200),
  artist: z
    .string()
    .trim()
    .max(200)
    .nullish()
    .transform((value) => value || null),
  movements: z.array(trimmed(200)).max(30).default([]),
});

export type PieceInput = z.infer<typeof pieceInputSchema>;

export const categoryNameSchema = trimmed(80);

/** Sort key that ignores a leading "The", "A" or "An" and punctuation. */
export function sortKey(title: string): string {
  return title
    .toLowerCase()
    .replace(/^[^a-z0-9]+/, '')
    .replace(/^(the|a|an)\s+/, '');
}

export function sortPieces<T extends { title: string }>(pieces: T[]): T[] {
  return [...pieces].sort((a, b) => sortKey(a.title).localeCompare(sortKey(b.title)));
}

/** Groups pieces under their headings, headings in admin order, pieces A–Z. */
export function buildSections(
  categories: RepertoireCategory[],
  pieces: RepertoirePiece[],
): RepertoireSection[] {
  return [...categories]
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
    .map((category) => ({
      category,
      pieces: sortPieces(pieces.filter((piece) => piece.category_id === category.id)),
    }));
}

/** Same song? Case, accents and spacing ignored. Used to skip duplicates on bulk add. */
export function pieceKey(title: string, artist: string | null | undefined): string {
  const norm = (text: string) =>
    text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  return `${norm(title)}|${norm(artist ?? '')}`;
}

/**
 * Parses the admin's bulk-add box: one song per line, "Title — Artist".
 * The separator can be an em dash, en dash, or a hyphen with spaces around it
 * (so "Bach-style" or "Lil Nas X" stay intact). The artist is optional.
 */
export function parseBulkLines(text: string): { title: string; artist: string | null }[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const match = line.match(/^(.*?)\s*(?:—|–|\s-\s)\s*(.*)$/);
      if (!match) return { title: line, artist: null };
      return { title: match[1].trim(), artist: match[2].trim() || null };
    })
    .filter((piece) => piece.title.length > 0);
}
