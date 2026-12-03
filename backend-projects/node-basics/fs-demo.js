/**
 * Core `fs` (File System) Module Demo
 * Demonstrates async/await file write, read, append, and cleanup with proper error handling.
 */

const fs = require('fs/promises');
const path = require('path');

const demoFile = path.join(__dirname, 'sample-note.txt');

async function runFsDemo() {
  try {
    await fs.writeFile(demoFile, 'Line 1: Node.js fs/promises demo.\n', 'utf8');
    await fs.appendFile(demoFile, 'Line 2: Appended asynchronously.\n', 'utf8');

    const content = await fs.readFile(demoFile, 'utf8');
    console.log('--- File Content ---');
    console.log(content.trim());

    await fs.unlink(demoFile);
    console.log('--- Cleanup Complete (sample-note.txt removed) ---');
  } catch (err) {
    console.error('File system operation failed:', err.message);
    process.exitCode = 1;
  }
}

runFsDemo();
