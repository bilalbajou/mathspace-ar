import { createAsyncStorageBackend, type StorageBackend } from './storage/backend';
import { createLocalStore } from './storage/localStore';
import { STORAGE_NAMESPACE } from './storage/keys';

/** Removes every key the app owns. Used by "Reset local data" in Settings. */
export async function resetLocalData(
  backend: StorageBackend = createAsyncStorageBackend(),
): Promise<void> {
  await createLocalStore(backend).clearNamespace(STORAGE_NAMESPACE);
}
