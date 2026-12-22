import { createJSONStorage, type PersistStorage } from 'zustand/middleware';
import { createAsyncStorageBackend, type StorageBackend } from './backend';

/** Bridges the app's storage backend into a Zustand `persist` storage. */
export function createZustandStorage<T>(
  backend: StorageBackend = createAsyncStorageBackend(),
): PersistStorage<T> {
  return createJSONStorage<T>(() => ({
    getItem: (key) => backend.getItem(key),
    setItem: (key, value) => backend.setItem(key, value),
    removeItem: (key) => backend.removeItem(key),
  })) as PersistStorage<T>;
}
