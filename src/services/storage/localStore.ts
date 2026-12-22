import type { ZodType } from 'zod';
import type { StorageBackend } from './backend';

export interface LocalStore {
  readJSON<T>(key: string, schema: ZodType<T>): Promise<T | null>;
  writeJSON<T>(key: string, value: T): Promise<void>;
  remove(key: string): Promise<void>;
  clearNamespace(prefix: string): Promise<void>;
}

/**
 * JSON on top of a key/value backend, validated on the way in. A payload that no
 * longer matches its schema is dropped instead of crashing a screen.
 */
export function createLocalStore(backend: StorageBackend): LocalStore {
  return {
    async readJSON<T>(key: string, schema: ZodType<T>): Promise<T | null> {
      const raw = await backend.getItem(key);
      if (raw === null) {
        return null;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        await backend.removeItem(key);
        return null;
      }

      const result = schema.safeParse(parsed);
      if (!result.success) {
        await backend.removeItem(key);
        return null;
      }
      return result.data;
    },

    async writeJSON<T>(key: string, value: T): Promise<void> {
      await backend.setItem(key, JSON.stringify(value));
    },

    async remove(key: string): Promise<void> {
      await backend.removeItem(key);
    },

    async clearNamespace(prefix: string): Promise<void> {
      const keys = await backend.getAllKeys();
      const owned = keys.filter((key) => key === prefix || key.startsWith(`${prefix}/`));
      if (owned.length > 0) {
        await backend.multiRemove([...owned]);
      }
    },
  };
}
