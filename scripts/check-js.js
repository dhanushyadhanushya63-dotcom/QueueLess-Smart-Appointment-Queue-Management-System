/**
 * QueueLess – Local JavaScript Syntax Validator
 * Usage: node scripts/check-js.js
 */


const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const jsDir = path.join(__dirname, '..', 'js');
const files = fs.readdirSync(jsDir).filter((f) => f.endsWith('.js')).sort();

let failed = false;
for (const file of files) {
  const fullPath = path.join(jsDir, file);
  try {
    execFileSync(process.execPath, ['--check', fullPath], { stdio: 'inherit' });
    console.log(`OK  js/${file}`);
  } catch {
    console.error(`ERR js/${file}`);
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}
console.log(`\nValidated ${files.length} JavaScript files with zero syntax errors.`);
