import { openDB } from 'idb'
import type { DBSchema, IDBPDatabase } from 'idb'
import type { DocumentJson } from '@/types'

export interface LocalProject {
  id: string
  ownerId: string
  name: string
  originalImagePath: string | null
  canvasWidth: number
  canvasHeight: number
  documentJson: DocumentJson
  documentVersion: number
  createdAt: string
  updatedAt: string
  syncStatus: 'synced' | 'pending' | 'error' | 'local-only'
  remoteVersion: number | null
}

export interface SyncQueueItem {
  id?: number
  type: 'create' | 'update' | 'delete' | 'upload'
  projectId: string
  payload: unknown
  createdAt: string
  attempts: number
}

interface VerdeFormaDB extends DBSchema {
  projects: {
    key: string
    value: LocalProject
    indexes: { 'by-updated': string }
  }
  syncQueue: {
    key: number
    value: SyncQueueItem
    indexes: {}
  }
  photos: {
    key: string
    value: { projectId: string; blob: Blob; contentType: string }
    indexes: {}
  }
}

const DB_NAME = 'VerdeForma'
const DB_VERSION = 1

let dbPromise: Promise<IDBPDatabase<VerdeFormaDB>> | null = null

export function getDb(): Promise<IDBPDatabase<VerdeFormaDB>> {
  if (!dbPromise) {
    dbPromise = openDB<VerdeFormaDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const projects = db.createObjectStore('projects', { keyPath: 'id' })
        projects.createIndex('by-updated', 'updatedAt')
        db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true })
        db.createObjectStore('photos', { keyPath: 'projectId' })
      },
    })
  }
  return dbPromise
}

export async function getProject(id: string): Promise<LocalProject | null> {
  const db = await getDb()
  const project = await db.get('projects', id)
  return project ?? null
}

export async function getAllProjects(): Promise<LocalProject[]> {
  const db = await getDb()
  return db.getAllFromIndex('projects', 'by-updated')
}

export async function putProject(project: LocalProject): Promise<void> {
  const db = await getDb()
  await db.put('projects', project)
}

export async function deleteProjectDb(id: string): Promise<void> {
  const db = await getDb()
  await db.delete('projects', id)
}

export async function addSyncQueue(item: Omit<SyncQueueItem, 'id' | 'createdAt' | 'attempts'>): Promise<void> {
  const db = await getDb()
  await db.add('syncQueue', { ...item, createdAt: new Date().toISOString(), attempts: 0 })
}

export async function getSyncQueue(): Promise<SyncQueueItem[]> {
  const db = await getDb()
  return db.getAll('syncQueue')
}

export async function removeSyncQueue(id: number): Promise<void> {
  const db = await getDb()
  await db.delete('syncQueue', id)
}

export async function putPhoto(projectId: string, blob: Blob, contentType: string): Promise<void> {
  const db = await getDb()
  await db.put('photos', { projectId, blob, contentType })
}

export async function getPhoto(projectId: string): Promise<{ blob: Blob; contentType: string } | null> {
  const db = await getDb()
  const photo = await db.get('photos', projectId)
  return photo ?? null
}

export async function clearDatabase(): Promise<void> {
  const db = await getDb()
  await db.clear('projects')
  await db.clear('syncQueue')
  await db.clear('photos')
}
