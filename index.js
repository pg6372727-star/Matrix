require('dotenv').config();
require('module-alias/register');
require('./structures/compat');

const Matrix = require('./structures/matrix.js');
const client = new Matrix();

async function main() {
  try {
    await require('./structures/validation')();
    await client.initializedata();
    await client.loadEvents();
    await client.loadlogs();
    await client.loadMain();

    const token = process.env.DISCORD_TOKEN || client.config.TOKEN;
    if (!token || token === 'token_dalo_bhaiya') {
      throw new Error('Set DISCORD_TOKEN in your hosting environment.');
    }
    await client.login(token);
  } catch (error) {
    console.error('[Matrix] Startup failed:', error);
    process.exitCode = 1;
  }
}

main();
