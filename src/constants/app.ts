export const APP = {
  name: 'MathSpace AR',
  tagline: 'Mathematics, made visible.',
  version: '0.1.0',
  repository: 'https://github.com/bilalbajou/mathspace-ar',
  platform: 'Android',
} as const;

/** Pinned on purpose: ViroReact 3.5.x only runs on Expo SDK 58 / React Native 0.88. */
export const STACK = {
  expo: '58',
  reactNative: '0.88',
  viroReact: '3.5.1',
} as const;
