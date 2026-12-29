const { QuickDB } = require('quick.db');
const db = new QuickDB({ filePath: './json.sqlite' });
module.exports = db;
