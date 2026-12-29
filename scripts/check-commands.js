require('module-alias/register');
require('../structures/compat');

const fs = require('fs');
const path = require('path');
const root = path.resolve(__dirname, '..', 'commands');
const names = new Map();
const failures = [];
let filesChecked = 0;
let valid = 0;

for (const category of fs.readdirSync(root)) {
  const directory = path.join(root, category);
  if (!fs.statSync(directory).isDirectory()) continue;

  for (const fileName of fs.readdirSync(directory).filter(name => name.endsWith('.js'))) {
    const filePath = path.join(directory, fileName);
    filesChecked++;
    try {
      const command = require(filePath);
      if (!command || typeof command.name !== 'string' || typeof command.run !== 'function') {
        failures.push(`${category}/${fileName}: missing command name or run() function`);
        continue;
      }
      const key = command.name.toLowerCase();
      if (names.has(key)) {
        failures.push(`${category}/${fileName}: duplicate command name "${command.name}" (also in ${names.get(key)})`);
        continue;
      }
      names.set(key, `${category}/${fileName}`);
      valid++;
    } catch (error) {
      failures.push(`${category}/${fileName}: ${error.stack || error.message}`);
    }
  }
}

console.log(`Loaded ${valid} command modules from ${filesChecked} source files.`);
if (failures.length) {
  console.error(`Found ${failures.length} command loading issue(s):`);
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}
