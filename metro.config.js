const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Force hermes-stable transform profile so babel-preset-expo does NOT wrap
// classes in IIFEs via @babel/plugin-transform-classes. Without this,
// MessageQueue's static method loses its class name binding inside the IIFE.
config.transformer.unstable_transformProfile = 'hermes-stable';

const originalGetPolyfills = config.serializer.getPolyfills;
config.serializer.getPolyfills = (options) => {
  const base = originalGetPolyfills
    ? originalGetPolyfills.call(config.serializer, options)
    : require('react-native/rn-get-polyfills')();
  return [path.resolve(__dirname, 'polyfills.js'), ...base];
};

module.exports = config;
