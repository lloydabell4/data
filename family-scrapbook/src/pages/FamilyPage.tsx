import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { Album } from '../types';
import { getFamily, listAlbumsByFamily, createAlbum } from '../data/db';

export default function FamilyPage() {
  const { familyId } = useParams();
  const [familyName, setFamilyName] = useState('');
  const [albums, setAlbums] = useState<Album[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const canCreate = useMemo(() => title.trim().length > 0, [title]);

  useEffect(() => {
    if (!familyId) return;
    void (async () => {
      const fam = await getFamily(familyId);
      setFamilyName(fam?.name ?? '');
      setAlbums(await listAlbumsByFamily(familyId));
    })();
  }, [familyId]);

  async function onCreate(ev: React.FormEvent) {
    ev.preventDefault();
    if (!familyId || !canCreate) return;
    const a = await createAlbum({ familyId, title, description });
    setAlbums((prev) => [a, ...prev]);
    setTitle('');
    setDescription('');
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{familyName || 'Family'}</h1>
        <p className="text-sm text-gray-500">Create albums for events, trips, or years.</p>
      </div>

      <form onSubmit={onCreate} className="bg-white dark:bg-gray-800 shadow rounded p-4 grid gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Album title</label>
          <input
            className="w-full rounded border px-3 py-2 bg-white/80 dark:bg-gray-900/60"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Summer 2024"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            className="w-full rounded border px-3 py-2 bg-white/80 dark:bg-gray-900/60"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Optional blurb"
          />
        </div>
        <div>
          <button
            type="submit"
            disabled={!canCreate}
            className="inline-flex items-center justify-center rounded bg-blue-600 text-white px-4 py-2 disabled:opacity-50"
          >
            Create album
          </button>
        </div>
      </form>

      <ul className="grid gap-3">
        {albums.map((a) => (
          <li key={a.id} className="rounded border bg-white dark:bg-gray-800 p-4">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="font-medium">{a.title}</div>
                {a.description && <div className="text-sm text-gray-500">{a.description}</div>}
              </div>
              <Link className="text-sm text-blue-600 hover:underline" to={`/f/${familyId}/a/${a.id}`}>Open</Link>
            </div>
          </li>
        ))}
        {albums.length === 0 && (
          <li className="text-sm text-gray-500">No albums yet. Create one above.</li>
        )}
      </ul>
    </div>
  );
}
