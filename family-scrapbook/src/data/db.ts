import { openDB, type IDBPDatabase, type DBSchema } from 'idb';
import type { Album, Entry, Family, MediaItem, Member } from '../types';

interface ScrapbookDB extends DBSchema {
  families: {
    key: string;
    value: Family;
  };
  members: {
    key: string;
    value: Member;
    indexes: { 'by_family': string };
  };
  albums: {
    key: string;
    value: Album;
    indexes: { 'by_family': string };
  };
  entries: {
    key: string;
    value: Entry;
    indexes: { 'by_album': string; 'by_date': string };
  };
  media: {
    key: string;
    value: MediaItem;
  };
}

let dbPromise: Promise<IDBPDatabase<ScrapbookDB>> | null = null;

export function createId(): string {
  return crypto.randomUUID();
}

export async function getDb(): Promise<IDBPDatabase<ScrapbookDB>> {
  if (!dbPromise) {
    dbPromise = openDB<ScrapbookDB>('scrapbook', 1, {
      upgrade(db) {
        db.createObjectStore('families', { keyPath: 'id' });

        const members = db.createObjectStore('members', { keyPath: 'id' });
        members.createIndex('by_family', 'familyId');

        const albums = db.createObjectStore('albums', { keyPath: 'id' });
        albums.createIndex('by_family', 'familyId');

        const entries = db.createObjectStore('entries', { keyPath: 'id' });
        entries.createIndex('by_album', 'albumId');
        entries.createIndex('by_date', 'date');

        db.createObjectStore('media', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
}

// Families
export async function listFamilies(): Promise<Family[]> {
  const db = await getDb();
  const families = await db.getAll('families');
  return families.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function getFamily(id: string): Promise<Family | undefined> {
  const db = await getDb();
  return db.get('families', id);
}

export async function createFamily(input: Pick<Family, 'name' | 'description'>): Promise<Family> {
  const now = new Date().toISOString();
  const family: Family = {
    id: createId(),
    name: input.name.trim(),
    description: input.description?.trim() || undefined,
    createdAt: now,
    updatedAt: now,
  };
  const db = await getDb();
  await db.put('families', family);
  return family;
}

export async function updateFamily(partial: Partial<Family> & { id: string }): Promise<Family> {
  const db = await getDb();
  const existing = await db.get('families', partial.id);
  if (!existing) throw new Error('Family not found');
  const updated: Family = { ...existing, ...partial, updatedAt: new Date().toISOString() };
  await db.put('families', updated);
  return updated;
}

export async function deleteFamily(id: string): Promise<void> {
  const db = await getDb();
  // cascade delete: members, albums, entries for this family
  const tx = db.transaction(['families', 'members', 'albums', 'entries'], 'readwrite');
  const membersIndex = tx.store.db.transaction('members').store.index('by_family');
  const members = await membersIndex.getAll(id);
  for (const m of members) await tx.objectStore('members').delete(m.id);

  const albumsIndex = tx.db.transaction('albums').store.index('by_family');
  const albums = await albumsIndex.getAll(id);
  for (const a of albums) await tx.objectStore('albums').delete(a.id);

  await tx.objectStore('families').delete(id);
  await tx.done;
}

// Members
export async function listMembersByFamily(familyId: string): Promise<Member[]> {
  const db = await getDb();
  const idx = db.transaction('members').store.index('by_family');
  const members = await idx.getAll(familyId);
  return members.sort((a, b) => a.name.localeCompare(b.name));
}

export async function createMember(input: Omit<Member, 'id' | 'createdAt' | 'updatedAt'>): Promise<Member> {
  const now = new Date().toISOString();
  const member: Member = { ...input, id: createId(), createdAt: now, updatedAt: now };
  const db = await getDb();
  await db.put('members', member);
  return member;
}

export async function updateMember(partial: Partial<Member> & { id: string }): Promise<Member> {
  const db = await getDb();
  const existing = await db.get('members', partial.id);
  if (!existing) throw new Error('Member not found');
  const updated: Member = { ...existing, ...partial, updatedAt: new Date().toISOString() };
  await db.put('members', updated);
  return updated;
}

export async function deleteMember(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('members', id);
}

// Albums
export async function listAlbumsByFamily(familyId: string): Promise<Album[]> {
  const db = await getDb();
  const idx = db.transaction('albums').store.index('by_family');
  const albums = await idx.getAll(familyId);
  return albums.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export async function createAlbum(input: Omit<Album, 'id' | 'createdAt' | 'updatedAt'>): Promise<Album> {
  const now = new Date().toISOString();
  const album: Album = { ...input, id: createId(), createdAt: now, updatedAt: now };
  const db = await getDb();
  await db.put('albums', album);
  return album;
}

export async function updateAlbum(partial: Partial<Album> & { id: string }): Promise<Album> {
  const db = await getDb();
  const existing = await db.get('albums', partial.id);
  if (!existing) throw new Error('Album not found');
  const updated: Album = { ...existing, ...partial, updatedAt: new Date().toISOString() };
  await db.put('albums', updated);
  return updated;
}

export async function deleteAlbum(id: string): Promise<void> {
  const db = await getDb();
  // delete album and its entries
  const tx = db.transaction(['albums', 'entries'], 'readwrite');
  const entriesIndex = tx.db.transaction('entries').store.index('by_album');
  const entries = await entriesIndex.getAll(id);
  for (const e of entries) await tx.objectStore('entries').delete(e.id);
  await tx.objectStore('albums').delete(id);
  await tx.done;
}

// Entries
export async function listEntriesByAlbum(albumId: string): Promise<Entry[]> {
  const db = await getDb();
  const idx = db.transaction('entries').store.index('by_album');
  const entries = await idx.getAll(albumId);
  return entries.sort((a, b) => b.date.localeCompare(a.date));
}

export async function getEntry(id: string): Promise<Entry | undefined> {
  const db = await getDb();
  return db.get('entries', id);
}

export async function createEntry(input: Omit<Entry, 'id' | 'createdAt' | 'updatedAt'>): Promise<Entry> {
  const now = new Date().toISOString();
  const entry: Entry = { ...input, id: createId(), createdAt: now, updatedAt: now };
  const db = await getDb();
  await db.put('entries', entry);
  return entry;
}

export async function updateEntry(partial: Partial<Entry> & { id: string }): Promise<Entry> {
  const db = await getDb();
  const existing = await db.get('entries', partial.id);
  if (!existing) throw new Error('Entry not found');
  const updated: Entry = { ...existing, ...partial, updatedAt: new Date().toISOString() };
  await db.put('entries', updated);
  return updated;
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('entries', id);
}

// Media
export async function saveMediaFromFile(file: File): Promise<MediaItem> {
  const item: MediaItem = {
    id: createId(),
    blob: file,
    contentType: file.type || 'application/octet-stream',
    createdAt: new Date().toISOString(),
  };
  const db = await getDb();
  await db.put('media', item);
  return item;
}

export async function getMedia(id: string): Promise<MediaItem | undefined> {
  const db = await getDb();
  return db.get('media', id);
}

export async function deleteMedia(id: string): Promise<void> {
  const db = await getDb();
  await db.delete('media', id);
}

export function createObjectUrlForMedia(media: MediaItem): string {
  return URL.createObjectURL(media.blob);
}
