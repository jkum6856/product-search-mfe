const { merge } = require("webpack-merge");
const singleSpaDefaults = require("webpack-config-single-spa-react-ts");
const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");

module.exports = (webpackConfigEnv, argv) => {
  const defaultConfig = singleSpaDefaults({
    orgName: "syscolabs",
    projectName: "product-search",
    webpackConfigEnv,
    argv,
    outputSystemJS: false,
  });

  const config = merge(defaultConfig, {
    output: {
      publicPath: "http://localhost:9003/",
      clean: true
    },
    plugins: [
      new ModuleFederationPlugin({
        name: 'productSearch',
        library: { type: 'var', name: 'productSearch' },
        filename: 'remoteEntry.js',
        remotes: {
          root: 'root@http://localhost:9001/remoteEntry.js'
        },
        exposes: {
          './syscolabs-product-search': './src/syscolabs-product-search'
        },
        shared: {
          react: { 
            singleton: true,
            eager: true,
            requiredVersion: '18.2.0'
          },
          'react-dom': { 
            singleton: true,
            eager: true,
            requiredVersion: '18.2.0'
          },
          'single-spa-react': {
            singleton: true,
            eager: true,
            requiredVersion: '^6.0.2'
          },
          '@reduxjs/toolkit': {
            singleton: true,
            eager: true,
            requiredVersion: '^2.9.0'
          },
          'react-redux': {
            singleton: true,
            eager: true,
            requiredVersion: '^9.2.0'
          },
          '@reduxjs/toolkit/query/react': {
            singleton: true,
            eager: true
          }
        }
      })
    ]
  });

  // Disable minification for development
  if (!webpackConfigEnv.production) {
    config.optimization = {
      minimize: false
    };
  }

  return config;
};
