/**
 * A build without the Viro native modules: requiring `@reactvision/react-viro`
 * throws, which is exactly what used to take Settings down at launch.
 */
const mockImportFailure = new Error(
  'ViroMaterials: MaterialManager (NativeModules.VRTMaterialManager) is not available!',
);

jest.mock('@reactvision/react-viro', () => {
  throw mockImportFailure;
});

import { describeViroLoadFailure } from '../../src/ar/status';
import { loadViroModule, resetViroModuleCache } from '../../src/ar/viroModule';

describe('describeViroLoadFailure', () => {
  it('keeps the message of an Error', () => {
    expect(describeViroLoadFailure(new Error('boom'))).toBe('boom');
  });

  it('reads a thrown string', () => {
    expect(describeViroLoadFailure('  plain text  ')).toBe('plain text');
  });

  it('reads an object that only carries a message', () => {
    expect(describeViroLoadFailure({ message: 'from an object' })).toBe('from an object');
  });

  it('falls back to a sentence when there is nothing to read', () => {
    expect(describeViroLoadFailure(undefined)).toBe(
      'The native react-viro module is not part of this build.',
    );
    expect(describeViroLoadFailure({})).toBe(
      'The native react-viro module is not part of this build.',
    );
  });
});

describe('loadViroModule when the import fails', () => {
  beforeEach(() => {
    resetViroModuleCache();
  });

  it('reports unavailable instead of throwing', () => {
    expect(loadViroModule()).toEqual({
      status: 'unavailable',
      reason: mockImportFailure.message,
    });
  });

  it('remembers the outcome, so the failed import is not retried on every screen', () => {
    const first = loadViroModule();
    const second = loadViroModule();
    expect(second).toBe(first);
  });
});
