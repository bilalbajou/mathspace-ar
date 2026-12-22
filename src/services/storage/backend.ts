import AsyncStorage from '@react-native-async-storage/async-storage';

/** The small slice of key/value storage the app needs, so tests can swap it. */
export interface StorageBackend {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
  getAllKeys(): Promise<readonly string[]>;
  multiRemove(keys: string[]): Promise<void>;
}

export function createAsyncStorageBackend(): StorageBackend {
  return {
    getItem: (key) => AsyncStorage.getItem(key),
    setItem: (key, value) => AsyncStorage.setItem(key, value),
    removeItem: (key) => AsyncStorage.removeItem(key),
    getAllKeys: () => AsyncStorage.getAllKeys(),
    multiRemove: (keys) => AsyncStorage.multiRemove(keys),
  };
}

/** In-memory backend for tests and for the static web preview. */
export function createMemoryBackend(seed: Record<string, string> = {}): StorageBackend {
  const data = new Map<string, string>(Object.entries(seed));
  return {
    getItem: async (key) => data.get(key) ?? null,
    setItem: async (key, value) => {
      data.set(key, value);
    },
    removeItem: async (key) => {
      data.delete(key);
    },
    getAllKeys: async () => Array.from(data.keys()),
    multiRemove: async (keys) => {
      keys.forEach((key) => data.delete(key));
    },
  };
}
