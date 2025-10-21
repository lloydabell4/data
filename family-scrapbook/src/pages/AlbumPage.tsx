import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import type { Entry } from '../types';
import { listEntriesByAlbum, createEntry, createObjectUrlForMedia, getMedia } from '../data/db';
import ImagePicker from '../components/ImagePicker';

export default function AlbumPage() {
  const { albumId } = useParams();
  const [entries, setEntries] = useState<Entry[]>([]);

  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [tagsText, setTagsText] = useState('');
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);

  const canCreate = useMemo(() => !!albumId && (title.trim() || text.trim()), [albumId, title, text]);

  useEffect(() => {
    if (!albumId) return;
    void (async () => setEntries(await listEntriesByAlbum(albumId)))();
  }, [albumId]);

  async function onCreate(ev: React.FormEvent) {
    ev.preventDefault();
    if (!albumId || !canCreate) return;
    const tags = tagsText.split(',').map((t) => t.trim()).filter(Boolean);
    const mediaIds = selectedMediaId ? [selectedMediaId] : [];
    const e = await createEntry({ albumId, title: title || undefined, text: text || undefined, date, tags, mediaIds });
    setEntries((prev) => [e, ...prev]);
    setTitle('');
    setText('');
    setTagsText('');
    setSelectedImageUrl(null);
    setSelectedMediaId(null);
  }

  return (
    <div className="space-y-6">
      <form onSubmit={onCreate} className="bg-white dark:bg-gray-800 shadow rounded p-4 grid gap-3">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Title</label>
            <input className="w-full rounded border px-3 py-2 bg-white/80 dark:bg-gray-900/60" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input type="date" className="w-full rounded border px-3 py-2 bg-white/80 dark:bg-gray-900/60" value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Tags</label>
            <input placeholder="comma,separated,tags" className="w-full rounded border px-3 py-2 bg-white/80 dark:bg-gray-900/60" value={tagsText} onChange={(e) => setTagsText(e.target.value)} />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Text</label>
          <textarea className="w-full rounded border px-3 py-2 bg-white/80 dark:bg-gray-900/60" rows={4} value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Image (optional)</label>
          <ImagePicker onPicked={(media) => { setSelectedImageUrl(createObjectUrlForMedia(media)); setSelectedMediaId(media.id); }} />
          {selectedImageUrl && (
            <div className="mt-2">
              <img src={selectedImageUrl} alt="Selected" className="max-h-48 rounded border" />
            </div>
          )}
        </div>
        <div>
          <button type="submit" disabled={!canCreate} className="inline-flex items-center justify-center rounded bg-blue-600 text-white px-4 py-2 disabled:opacity-50">Add entry</button>
        </div>
      </form>

      <ul className="grid gap-3">
        {entries.map((e) => (
          <li key={e.id} className="rounded border bg-white dark:bg-gray-800 p-4">
            <div className="flex items-start gap-3">
              {e.mediaIds && e.mediaIds.length > 0 && (
                <MediaThumb id={e.mediaIds[0]} />
              )}
              <div className="flex-1">
                <div className="font-medium">{e.title || 'Untitled entry'} <span className="text-xs text-gray-500">{new Date(e.date).toLocaleDateString()}</span></div>
                {e.text && <div className="text-sm whitespace-pre-wrap mt-1">{e.text}</div>}
                {e.tags.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {e.tags.map((t) => (
                      <span key={t} className="text-xs rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-700 dark:text-blue-200 px-2 py-0.5">{t}</span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </li>
        ))}
        {entries.length === 0 && (
          <li className="text-sm text-gray-500">No entries yet. Create one above.</li>
        )}
      </ul>
    </div>
  );
}

function MediaThumb({ id }: { id: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    void (async () => {
      const media = await getMedia(id);
      if (media) setUrl(createObjectUrlForMedia(media));
    })();
  }, [id]);
  if (!url) return null;
  return <img src={url} alt="Entry media" className="w-24 h-24 object-cover rounded border" />;
}
