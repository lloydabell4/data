import { useEffect, useMemo, useState } from 'react';
import type { Entry } from '../types';
import { getDb } from '../data/db';

export default function TimelinePage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    void (async () => {
      const db = await getDb();
      const all = await db.getAll('entries');
      setEntries(all.sort((a, b) => b.date.localeCompare(a.date)));
    })();
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) =>
      (e.title && e.title.toLowerCase().includes(q)) ||
      (e.text && e.text.toLowerCase().includes(q)) ||
      e.tags.some((t) => t.toLowerCase().includes(q))
    );
  }, [entries, query]);

  return (
    <div className="space-y-4">
      <div className="flex gap-3">
        <input
          placeholder="Search title, text, or tags"
          className="w-full rounded border px-3 py-2 bg-white/80 dark:bg-gray-900/60"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      <ul className="grid gap-3">
        {filtered.map((e) => (
          <li key={e.id} className="rounded border bg-white dark:bg-gray-800 p-4">
            <div className="font-medium">{e.title || 'Untitled entry'} <span className="text-xs text-gray-500">{new Date(e.date).toLocaleDateString()}</span></div>
            {e.text && <div className="text-sm whitespace-pre-wrap mt-1">{e.text}</div>}
            {e.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-2">
                {e.tags.map((t) => (
                  <span key={t} className="text-xs rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 px-2 py-0.5">{t}</span>
                ))}
              </div>
            )}
          </li>
        ))}
        {filtered.length === 0 && (
          <li className="text-sm text-gray-500">No entries match.</li>
        )}
      </ul>
    </div>
  );
}
