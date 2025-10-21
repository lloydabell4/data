import { useEffect, useMemo, useState } from 'react';
import type { Family } from '../types';
import { Link } from 'react-router-dom';
import { createFamily, listFamilies } from '../data/db';

export default function FamiliesPage() {
  const [families, setFamilies] = useState<Family[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const canCreate = useMemo(() => name.trim().length > 0, [name]);

  useEffect(() => {
    void (async () => setFamilies(await listFamilies()))();
  }, []);

  async function onCreate(ev: React.FormEvent) {
    ev.preventDefault();
    if (!canCreate) return;
    const f = await createFamily({ name, description });
    setFamilies((prev) => [f, ...prev]);
    setName('');
    setDescription('');
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onCreate} className="bg-white dark:bg-gray-800 shadow rounded p-4 grid gap-3">
        <div>
          <label className="block text-sm font-medium mb-1">Family name</label>
          <input
            className="w-full rounded border px-3 py-2 bg-white/80 dark:bg-gray-900/60"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., The Johnsons"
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
            Create family
          </button>
        </div>
      </form>

      <ul className="grid gap-3">
        {families.map((f) => (
          <li key={f.id} className="rounded border bg-white dark:bg-gray-800 p-4">
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <div className="font-medium">{f.name}</div>
                {f.description && <div className="text-sm text-gray-500">{f.description}</div>}
              </div>
              <Link className="text-sm text-blue-600 hover:underline" to={`/f/${f.id}`}>Open</Link>
            </div>
          </li>
        ))}
        {families.length === 0 && (
          <li className="text-sm text-gray-500">No families yet. Create one above.</li>
        )}
      </ul>
    </div>
  );
}
