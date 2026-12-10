'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  buildSections,
  parseBulkLines,
  type RepertoireCategory,
  type RepertoirePiece,
} from '@/lib/repertoire';

interface Props {
  categories: RepertoireCategory[];
  pieces: RepertoirePiece[];
}

type Message = { type: 'success' | 'error'; text: string } | null;

async function send(url: string, method: string, body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong. Please try again.');
  return data;
}

const linesToList = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

const inputClass =
  'w-full px-3 py-2 border-2 border-gray-300 rounded-lg bg-white text-gray-900 focus:outline-none focus:border-primary';
const primaryButton =
  'bg-primary text-white px-4 py-2 rounded-lg font-semibold hover:bg-opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed';
const plainButton =
  'px-3 py-1.5 rounded-lg text-sm font-semibold text-primary hover:bg-primary/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed';
const dangerButton =
  'px-3 py-1.5 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors disabled:opacity-40 disabled:cursor-not-allowed';

export default function RepertoireManager({ categories, pieces }: Props) {
  const router = useRouter();
  const [message, setMessage] = useState<Message>(null);
  const [busy, setBusy] = useState(false);

  const sections = useMemo(() => buildSections(categories, pieces), [categories, pieces]);
  const ordered = sections.map((section) => section.category);
  const firstCategoryId = ordered[0]?.id ?? '';

  /** Runs a save, shows the result, and reloads the data from the server. */
  async function run(action: () => Promise<string>) {
    setBusy(true);
    setMessage(null);
    try {
      const text = await action();
      setMessage({ type: 'success', text });
      router.refresh();
      return true;
    } catch (error) {
      setMessage({ type: 'error', text: error instanceof Error ? error.message : String(error) });
      return false;
    } finally {
      setBusy(false);
    }
  }

  // ---- Headings -----------------------------------------------------------
  const [newHeading, setNewHeading] = useState('');
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');

  const addHeading = async () => {
    const name = newHeading.trim();
    if (!name) return;
    const ok = await run(async () => {
      await send('/api/admin/repertoire/categories', 'POST', { name });
      return `Added the heading "${name}".`;
    });
    if (ok) setNewHeading('');
  };

  const saveRename = async (id: string) => {
    const name = renameValue.trim();
    if (!name) return;
    const ok = await run(async () => {
      await send(`/api/admin/repertoire/categories/${id}`, 'PATCH', { name });
      return `Renamed the heading to "${name}".`;
    });
    if (ok) setRenamingId(null);
  };

  const moveHeading = (index: number, direction: -1 | 1) => {
    const ids = ordered.map((category) => category.id);
    const target = index + direction;
    [ids[index], ids[target]] = [ids[target], ids[index]];
    run(async () => {
      await send('/api/admin/repertoire/categories/reorder', 'POST', { ids });
      return 'Heading order saved.';
    });
  };

  const deleteHeading = (category: RepertoireCategory) => {
    if (!confirm(`Delete the heading "${category.name}"?`)) return;
    run(async () => {
      await send(`/api/admin/repertoire/categories/${category.id}`, 'DELETE');
      return `Deleted the heading "${category.name}".`;
    });
  };

  // ---- Add songs ----------------------------------------------------------
  const [addCategory, setAddCategory] = useState('');
  const [addTitle, setAddTitle] = useState('');
  const [addArtist, setAddArtist] = useState('');
  const [addMovements, setAddMovements] = useState('');
  const [bulkCategory, setBulkCategory] = useState('');
  const [bulkText, setBulkText] = useState('');

  const addOne = async () => {
    const title = addTitle.trim();
    if (!title) return;
    const ok = await run(async () => {
      const result = await send('/api/admin/repertoire/pieces', 'POST', {
        pieces: [
          {
            category_id: addCategory || firstCategoryId,
            title,
            artist: addArtist,
            movements: linesToList(addMovements),
          },
        ],
      });
      return result.added ? `Added "${title}".` : `"${title}" is already on the list.`;
    });
    if (ok) {
      setAddTitle('');
      setAddArtist('');
      setAddMovements('');
    }
  };

  const bulkPreview = parseBulkLines(bulkText);

  const addBulk = async () => {
    if (bulkPreview.length === 0) return;
    const category_id = bulkCategory || firstCategoryId;
    const ok = await run(async () => {
      const result = await send('/api/admin/repertoire/pieces', 'POST', {
        pieces: bulkPreview.map((piece) => ({ ...piece, category_id, movements: [] })),
      });
      const added = `Added ${result.added} ${result.added === 1 ? 'song' : 'songs'}.`;
      return result.skipped
        ? `${added} Skipped ${result.skipped} already on the list.`
        : added;
    });
    if (ok) setBulkText('');
  };

  // ---- Song list ----------------------------------------------------------
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [edit, setEdit] = useState({ category_id: '', title: '', artist: '', movements: '' });

  const startEdit = (piece: RepertoirePiece) => {
    setEditingId(piece.id);
    setEdit({
      category_id: piece.category_id,
      title: piece.title,
      artist: piece.artist ?? '',
      movements: piece.movements.join('\n'),
    });
  };

  const saveEdit = async (id: string) => {
    const ok = await run(async () => {
      await send(`/api/admin/repertoire/pieces/${id}`, 'PATCH', {
        category_id: edit.category_id,
        title: edit.title,
        artist: edit.artist,
        movements: linesToList(edit.movements),
      });
      return `Saved "${edit.title.trim()}".`;
    });
    if (ok) setEditingId(null);
  };

  const deletePiece = (piece: RepertoirePiece) => {
    if (!confirm(`Delete "${piece.title}" from the song list?`)) return;
    run(async () => {
      await send(`/api/admin/repertoire/pieces/${piece.id}`, 'DELETE');
      return `Deleted "${piece.title}".`;
    });
  };

  const query = search.trim().toLowerCase();
  const visibleSections = sections.map((section) => ({
    ...section,
    pieces: query
      ? section.pieces.filter((piece) =>
          [piece.title, piece.artist ?? '', ...piece.movements].join(' ').toLowerCase().includes(query),
        )
      : section.pieces,
  }));

  const headingSelect = (value: string, onChange: (value: string) => void, id: string) => (
    <select id={id} value={value || firstCategoryId} onChange={(e) => onChange(e.target.value)} className={inputClass}>
      {ordered.map((category) => (
        <option key={category.id} value={category.id}>
          {category.name}
        </option>
      ))}
    </select>
  );

  return (
    <div className="space-y-8 pb-16">
      {message && (
        <div
          role="status"
          className={`p-4 rounded-lg ${
            message.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Headings */}
      <section className="bg-white rounded-lg shadow p-4 sm:p-6">
        <h2 className="text-xl font-bold text-primary mb-1">Headings</h2>
        <p className="text-sm text-gray-600 mb-4">
          The columns on the Song List page, in this order. A heading can only be deleted once it
          has no songs.
        </p>
        <ul className="divide-y divide-gray-200 border-y border-gray-200 mb-4">
          {sections.map(({ category, pieces: categoryPieces }, index) => (
            <li key={category.id} className="py-3 flex flex-wrap items-center gap-2">
              {renamingId === category.id ? (
                <>
                  <input
                    aria-label="Heading name"
                    value={renameValue}
                    onChange={(e) => setRenameValue(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && saveRename(category.id)}
                    className={`${inputClass} flex-1 min-w-[12rem]`}
                  />
                  <button className={plainButton} disabled={busy} onClick={() => saveRename(category.id)}>
                    Save
                  </button>
                  <button className={plainButton} onClick={() => setRenamingId(null)}>
                    Cancel
                  </button>
                </>
              ) : (
                <>
                  <span className="font-medium text-gray-900 flex-1 min-w-[10rem]">
                    {category.name}{' '}
                    <span className="text-sm text-gray-500 font-normal">
                      ({categoryPieces.length} {categoryPieces.length === 1 ? 'song' : 'songs'})
                    </span>
                  </span>
                  <button
                    className={plainButton}
                    disabled={busy || index === 0}
                    onClick={() => moveHeading(index, -1)}
                    aria-label={`Move ${category.name} up`}
                  >
                    ↑
                  </button>
                  <button
                    className={plainButton}
                    disabled={busy || index === sections.length - 1}
                    onClick={() => moveHeading(index, 1)}
                    aria-label={`Move ${category.name} down`}
                  >
                    ↓
                  </button>
                  <button
                    className={plainButton}
                    onClick={() => {
                      setRenamingId(category.id);
                      setRenameValue(category.name);
                    }}
                  >
                    Rename
                  </button>
                  <button
                    className={dangerButton}
                    disabled={busy || categoryPieces.length > 0}
                    title={categoryPieces.length > 0 ? 'Move or delete its songs first' : undefined}
                    onClick={() => deleteHeading(category)}
                  >
                    Delete
                  </button>
                </>
              )}
            </li>
          ))}
        </ul>
        <div className="flex flex-col sm:flex-row gap-2">
          <label htmlFor="new-heading" className="sr-only">
            New heading
          </label>
          <input
            id="new-heading"
            value={newHeading}
            onChange={(e) => setNewHeading(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addHeading()}
            placeholder="New heading, e.g. Hymns"
            className={inputClass}
          />
          <button className={`${primaryButton} whitespace-nowrap`} disabled={busy || !newHeading.trim()} onClick={addHeading}>
            Add heading
          </button>
        </div>
      </section>

      {ordered.length === 0 ? (
        <p className="text-gray-600">Add a heading first, then you can add songs under it.</p>
      ) : (
        <>
          {/* Add songs */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <section className="bg-white rounded-lg shadow p-4 sm:p-6 space-y-3">
              <h2 className="text-xl font-bold text-primary">Add a song</h2>
              <div>
                <label htmlFor="add-heading" className="block text-sm font-medium text-gray-700 mb-1">
                  Heading
                </label>
                {headingSelect(addCategory, setAddCategory, 'add-heading')}
              </div>
              <div>
                <label htmlFor="add-title" className="block text-sm font-medium text-gray-700 mb-1">
                  Title
                </label>
                <input id="add-title" value={addTitle} onChange={(e) => setAddTitle(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="add-artist" className="block text-sm font-medium text-gray-700 mb-1">
                  Composer or artist <span className="text-gray-400">(optional)</span>
                </label>
                <input id="add-artist" value={addArtist} onChange={(e) => setAddArtist(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label htmlFor="add-movements" className="block text-sm font-medium text-gray-700 mb-1">
                  Movements <span className="text-gray-400">(optional, one per line)</span>
                </label>
                <textarea
                  id="add-movements"
                  rows={2}
                  value={addMovements}
                  onChange={(e) => setAddMovements(e.target.value)}
                  className={inputClass}
                />
              </div>
              <button className={primaryButton} disabled={busy || !addTitle.trim()} onClick={addOne}>
                Add song
              </button>
            </section>

            <section className="bg-white rounded-lg shadow p-4 sm:p-6 space-y-3">
              <h2 className="text-xl font-bold text-primary">Add several at once</h2>
              <div>
                <label htmlFor="bulk-heading" className="block text-sm font-medium text-gray-700 mb-1">
                  Heading
                </label>
                {headingSelect(bulkCategory, setBulkCategory, 'bulk-heading')}
              </div>
              <div>
                <label htmlFor="bulk-text" className="block text-sm font-medium text-gray-700 mb-1">
                  One song per line: Title - Composer or artist
                </label>
                <textarea
                  id="bulk-text"
                  rows={7}
                  value={bulkText}
                  onChange={(e) => setBulkText(e.target.value)}
                  placeholder={'Perfect - Ed Sheeran\nMoon River - Henry Mancini\nSarabande'}
                  className={`${inputClass} font-mono text-sm`}
                />
              </div>
              <p className="text-sm text-gray-500">
                Songs already on the list are skipped. Add movements afterward with Edit.
              </p>
              <button className={primaryButton} disabled={busy || bulkPreview.length === 0} onClick={addBulk}>
                {bulkPreview.length > 0
                  ? `Add ${bulkPreview.length} ${bulkPreview.length === 1 ? 'song' : 'songs'}`
                  : 'Add songs'}
              </button>
            </section>
          </div>

          {/* Songs */}
          <section className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
              <h2 className="text-xl font-bold text-primary">
                Songs <span className="text-base font-normal text-gray-500">({pieces.length})</span>
              </h2>
              <label htmlFor="admin-song-search" className="sr-only">
                Search songs
              </label>
              <input
                id="admin-song-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search songs"
                className={`${inputClass} sm:max-w-xs`}
              />
            </div>

            {visibleSections.map(({ category, pieces: categoryPieces }) => (
              <div key={category.id} className="mb-8 last:mb-0">
                <h3 className="text-lg font-bold text-secondary mb-2">{category.name}</h3>
                {categoryPieces.length === 0 ? (
                  <p className="text-sm text-gray-500 italic">{query ? 'No matches.' : 'No songs yet.'}</p>
                ) : (
                  <ul className="divide-y divide-gray-200 border-y border-gray-200">
                    {categoryPieces.map((piece) =>
                      editingId === piece.id ? (
                        <li key={piece.id} className="py-4 grid grid-cols-1 md:grid-cols-2 gap-3 bg-light-gray/50 px-2">
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1" htmlFor={`title-${piece.id}`}>
                              Title
                            </label>
                            <input
                              id={`title-${piece.id}`}
                              value={edit.title}
                              onChange={(e) => setEdit({ ...edit, title: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1" htmlFor={`artist-${piece.id}`}>
                              Composer or artist
                            </label>
                            <input
                              id={`artist-${piece.id}`}
                              value={edit.artist}
                              onChange={(e) => setEdit({ ...edit, artist: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1" htmlFor={`heading-${piece.id}`}>
                              Heading
                            </label>
                            {headingSelect(edit.category_id, (value) => setEdit({ ...edit, category_id: value }), `heading-${piece.id}`)}
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-gray-600 mb-1" htmlFor={`movements-${piece.id}`}>
                              Movements (one per line)
                            </label>
                            <textarea
                              id={`movements-${piece.id}`}
                              rows={2}
                              value={edit.movements}
                              onChange={(e) => setEdit({ ...edit, movements: e.target.value })}
                              className={inputClass}
                            />
                          </div>
                          <div className="md:col-span-2 flex gap-2">
                            <button className={primaryButton} disabled={busy || !edit.title.trim()} onClick={() => saveEdit(piece.id)}>
                              Save
                            </button>
                            <button className={plainButton} onClick={() => setEditingId(null)}>
                              Cancel
                            </button>
                          </div>
                        </li>
                      ) : (
                        <li key={piece.id} className="py-3 flex items-start gap-2">
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-gray-900">{piece.title}</p>
                            {piece.artist && <p className="text-sm text-secondary">{piece.artist}</p>}
                            {piece.movements.length > 0 && (
                              <p className="text-sm text-gray-600">{piece.movements.join(' · ')}</p>
                            )}
                          </div>
                          <button className={plainButton} onClick={() => startEdit(piece)}>
                            Edit
                          </button>
                          <button className={dangerButton} disabled={busy} onClick={() => deletePiece(piece)}>
                            Delete
                          </button>
                        </li>
                      ),
                    )}
                  </ul>
                )}
              </div>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
