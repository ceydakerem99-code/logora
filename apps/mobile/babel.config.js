const path = require('path');

module.exports = function (api) {
  api.cache(true);
  const sharedRoot = path.resolve(__dirname, '../../packages/shared/src');

  return {
    presets: ['babel-preset-expo'],
    plugins: [
      'nativewind/babel',
      [
        'module-resolver',
        {
          root: [path.resolve(__dirname)],
          alias: {
            '@logora/shared': sharedRoot,
          },
          extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
        },
      ],
      'react-native-reanimated/plugin',
    ],
  };
};
