const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// 3D models for future AR scenes.
config.resolver.assetExts.push('glb', 'gltf');

module.exports = config;
