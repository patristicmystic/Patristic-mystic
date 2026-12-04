module.exports = function(api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          alias: {
            '@': './src',
            '@components': './src/components',
            '@navigation': './src/navigation',
            '@screens': './src/screens',
            '@services': './src/services',
            '@hooks': './src/hooks',
            '@store': './src/store',
            '@database': './src/database',
            '@utils': './src/utils',
            '@theme': './src/theme',
            '@config': './src/config',
            '@data': './src/data',
            '@types': './src/types'
          }
        }
      ],
      'react-native-reanimated/plugin'
    ]
  };
};
