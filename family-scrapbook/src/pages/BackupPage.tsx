import { useState } from 'react';
import type { Album, Entry, Family, Member } from '../types';
import { getDb } from '../data/db';

export default function BackupPage() {
  const [status, setStatus] = useState<string>('');

  async function exportData() {
    setStatus('Exporting...');
    const db = await getDb();
    const payload = {
      families: await db.getAll('families' as any) as Family[],
      members: await db.getAll('members' as any) as Member[],
      albums: await db.getAll('albums' as any) as Album[],
      entries: await db.getAll('entries' as any) as Entry[],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scrapbook-backup-${new Date().toISOString().slice(0,10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatus('Exported.');
  }

  async function importData(ev: React.ChangeEvent<HTMLInputElement>) {
    const file = ev.target.files?.[0];
    if (!file) return;
    setStatus('Importing...');
    const text = await file.text();
    const data = JSON.parse(text) as { families: Family[]; members: Member[]; albums: Album[]; entries: Entry[] };
    const db = await getDb();
    const tx = db.transaction(['families','members','albums','entries'], 'readwrite');
    for (const f of data.families) await tx.objectStore('families').put(f);
    for (const m of data.members) await tx.objectStore('members').put(m);
    for (const a of data.albums) await tx.objectStore('albums').put(a);
    for (const e of data.entries) await tx.objectStore('entries').put(e);
    await tx.done;
    setStatus('Imported.');
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2">
        <button onClick={exportData} className="rounded bg-blue-600 text-white px-4 py-2">Export JSON backup</button>
        <label className="rounded border px-4 py-2 text-center cursor-pointer bg-white dark:bg-gray-800">
          Import JSON backup
          <input type="file" accept="application/json" className="hidden" onChange={importData} />
        </label>
      </div>
      {status && <div className="text-sm text-gray-500">{status}</div>}
    </div>
  );
}
