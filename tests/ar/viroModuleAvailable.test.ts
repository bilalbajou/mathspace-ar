/**
 * A development build that does carry the Viro native modules: the lazy import
 * succeeds, ARCore is asked, and nothing about the previous behaviour changes.
 */
const mockIsARSupported = jest.fn(async () => ({ isARSupported: true }));

jest.mock('@reactvision/react-viro', () => ({
  isARSupportedOnDevice: () => mockIsARSupported(),
}));

import { NativeModules } from 'react-native';
import { checkARSupport } from '../../src/ar/deviceSupport.android';
import { AR_UNAVAILABLE_DETAIL } from '../../src/ar/status';
import {
  loadViroModule,
  missingViroNativeModules,
  resetViroModuleCache,
} from '../../src/ar/viroModule';

const nativeModules = NativeModules as unknown as Record<string, unknown>;

function registerViroNativeModules(): void {
  nativeModules.VRTMaterialManager = {};
  nativeModules.VRTARSceneNavigator = {};
}

function unregisterViroNativeModules(): void {
  delete nativeModules.VRTMaterialManager;
  delete nativeModules.VRTARSceneNavigator;
}

describe('with the native modules in the build', () => {
  beforeEach(() => {
    registerViroNativeModules();
    resetViroModuleCache();
    mockIsARSupported.mockClear();
    mockIsARSupported.mockImplementation(async () => ({ isARSupported: true }));
  });

  it('finds no missing native module', () => {
    expect(missingViroNativeModules()).toEqual([]);
  });

  it('loads ViroReact on demand', () => {
    expect(loadViroModule().status).toBe('ready');
  });

  it('asks ARCore and reports the device as supported', async () => {
    await expect(checkARSupport()).resolves.toEqual({
      status: 'supported',
      detail: 'ARCore is available on this device.',
    });
    expect(mockIsARSupported).toHaveBeenCalledTimes(1);
  });

  it('reports a phone without ARCore as unsupported', async () => {
    mockIsARSupported.mockImplementation(async () => ({ isARSupported: false }));
    const support = await checkARSupport();
    expect(support.status).toBe('unsupported-device');
  });
});

describe('when the JS loads but the native modules are absent', () => {
  beforeEach(() => {
    unregisterViroNativeModules();
    resetViroModuleCache();
  });

  it('names the missing modules', () => {
    expect(missingViroNativeModules()).toEqual(['VRTMaterialManager', 'VRTARSceneNavigator']);
  });

  it('reports unavailable with that reason, without asking ARCore', () => {
    expect(loadViroModule()).toEqual({
      status: 'unavailable',
      reason: 'VRTMaterialManager, VRTARSceneNavigator is not registered in this build.',
    });
  });

  it('turns into an AR support answer a screen can show', async () => {
    const support = await checkARSupport();
    expect(support.status).toBe('unavailable');
    expect(support.detail).toBe(AR_UNAVAILABLE_DETAIL);
    expect(support.reason).toContain('VRTMaterialManager');
  });
});
