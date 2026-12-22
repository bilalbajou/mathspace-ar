import { z } from 'zod';
import { createMemoryBackend } from '../../src/services/storage/backend';
import { createLocalStore } from '../../src/services/storage/localStore';

const schema = z.object({ name: z.string(), count: z.number() });

describe('local store', () => {
  it('round-trips a valid payload', async () => {
    const store = createLocalStore(createMemoryBackend());
    await store.writeJSON('mathspace-ar/thing', { name: 'cube', count: 2 });
    await expect(store.readJSON('mathspace-ar/thing', schema)).resolves.toEqual({
      name: 'cube',
      count: 2,
    });
  });

  it('returns null for a missing key', async () => {
    const store = createLocalStore(createMemoryBackend());
    await expect(store.readJSON('mathspace-ar/missing', schema)).resolves.toBeNull();
  });

  it('drops a payload that no longer matches the schema', async () => {
    const backend = createMemoryBackend({ 'mathspace-ar/thing': JSON.stringify({ name: 42 }) });
    const store = createLocalStore(backend);
    await expect(store.readJSON('mathspace-ar/thing', schema)).resolves.toBeNull();
    await expect(backend.getItem('mathspace-ar/thing')).resolves.toBeNull();
  });

  it('drops invalid JSON without throwing', async () => {
    const backend = createMemoryBackend({ 'mathspace-ar/thing': '{not json' });
    const store = createLocalStore(backend);
    await expect(store.readJSON('mathspace-ar/thing', schema)).resolves.toBeNull();
  });

  it('clears only its own namespace', async () => {
    const backend = createMemoryBackend({
      'mathspace-ar/a': '1',
      'mathspace-ar/b': '2',
      'other-app/c': '3',
    });
    const store = createLocalStore(backend);
    await store.clearNamespace('mathspace-ar');
    await expect(backend.getAllKeys()).resolves.toEqual(['other-app/c']);
  });
});
