export type EntityId = string;

export interface Family {
  id: EntityId;
  name: string;
  description?: string;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface Member {
  id: EntityId;
  familyId: EntityId;
  name: string;
  birthDate?: string; // ISO date
  avatarMediaId?: EntityId;
  bio?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Album {
  id: EntityId;
  familyId: EntityId;
  title: string;
  description?: string;
  coverMediaId?: EntityId;
  createdAt: string;
  updatedAt: string;
}

export interface Entry {
  id: EntityId;
  albumId: EntityId;
  title?: string;
  text?: string;
  date: string; // ISO date of the memory/event
  tags: string[];
  mediaIds: EntityId[];
  createdAt: string;
  updatedAt: string;
}

export interface MediaItem {
  id: EntityId;
  blob: Blob;
  contentType: string;
  createdAt: string;
}
