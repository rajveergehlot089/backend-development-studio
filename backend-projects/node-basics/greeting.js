/**
 * Local Module Example (CommonJS)
 *
 * CommonJS vs ESM note:
 * - CommonJS (used here, default in Node.js): uses `require()` and `module.exports`.
 * - ES Modules (ESM): uses `import` / `export` (requires `"type": "module"` in package.json or `.mjs` extension).
 */

function formatGreeting(name = 'Developer') {
  const cleanName = String(name).trim() || 'Developer';
  return `Hello, ${cleanName}! Welcome to Node.js Backend Development Studio.`;
}

function getServerInfo() {
  return {
    runtime: 'Node.js',
    nodeVersion: process.version,
    platform: process.platform,
    moduleSystem: 'CommonJS',
  };
}

module.exports = {
  formatGreeting,
  getServerInfo,
};
