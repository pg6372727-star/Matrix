// Local configuration validation only. Never upload config files or credentials.
module.exports = async function validateConfig() {
  const fs = require('fs');
  const path = require('path');
  const file = path.join(process.cwd(), 'config.json');
  if (!fs.existsSync(file)) throw new Error('config.json is missing.');
  const config = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!config || typeof config !== 'object') throw new Error('config.json must contain an object.');
};
