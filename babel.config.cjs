function transformImportMetaEnv() {
  return {
    visitor: {
      MemberExpression(path) {
        if (
          path.node.object &&
          path.node.object.type === 'MetaProperty' &&
          path.node.object.meta.name === 'import' &&
          path.node.object.property.name === 'meta' &&
          path.node.property.name === 'env'
        ) {
          path.replaceWithSourceString('process.env');
        }
      },
    },
  };
}

module.exports = {
  presets: [
    ['@babel/preset-env', { targets: { node: 'current' } }],
    ['@babel/preset-react', { runtime: 'automatic' }],
  ],
  plugins: [transformImportMetaEnv],
};
