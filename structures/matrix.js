const { Client, Collection } = require('discord.js');
const fs = require('fs');
const Utils = require('./util');
const Sweepers = require('./Sweepers');
const { QuickDB } = require('quick.db');

module.exports = class Matrix extends Client {
  constructor() {
    super({
      intents: 3276543,
      fetchAllMembers: false,
      shards: 'auto',
      disableEveryone: true
    });

    this.config = require(`${process.cwd()}/config.json`);
    this.logger = require('./logger');
    this.commands = new Collection();
    this.categories = fs.readdirSync('./commands/').filter(name =>
      fs.statSync(`./commands/${name}`).isDirectory()
    );
    this.ignoreCache = new Collection();
    this.customCommandsCache = new Collection();
    this.blacklist = new Set();
    this.blacklistserver = new Set();
    this.noprefix = new Set();
    this.emoji = {
      tick: '<:tick:1317818894546898985>',
      cross: '<:cross:1317733546261217300>',
      dot: '<:reddot:1317860462028914700>',
      drax: '<:stolen_emoji:1290697912745066527>',
      dev: '<:stolen_emoji:1290698015090409473>',
      qt: '<:stolen_emoji:1290698153892249682>',
      dil: '<:stolen_emoji:1290697774891012228>',
      arrow: '<:stolen_emoji:1290698179536224309>'
    };
    this.util = new Utils(this);
    this.Sweeper = new Sweepers(this);
    this.color = '#E8A23A';
    this.support = 'https://discord.gg/uxwbXCkndv';
    this.cooldowns = new Collection();
    this.snek = require('axios');

    this.on('error', error => console.error('[Kaaju] Client error:', error));
    process.on('unhandledRejection', error => console.error('[Matrix] Unhandled rejection:', error));
    process.on('uncaughtException', error => console.error('[Matrix] Uncaught exception:', error));
    process.on('warning', warning => console.warn('[Matrix] Warning:', warning));
    this.on('rateLimit', info => console.warn('[Matrix] Rate limit:', info));
  }

  async initializedata() {
    if (!this.data) this.data = new QuickDB({ filePath: './json.sqlite' });
    this.db = this.data; // Both legacy interfaces use the same SQLite store.
    this.logger.log('SQLite database connected.', 'ready');
    return this.data;
  }

  // Kept as a compatibility alias for older startup integrations.
  async initializeMongoose() {
    return this.initializedata();
  }

  async loadEvents() {
    for (const file of fs.readdirSync('./events/').filter(name => name.endsWith('.js'))) {
      require(`${process.cwd()}/events/${file}`)(this);
      this.logger.log(`Loaded event ${file}.`, 'event');
    }
  }

  async loadlogs() {
    for (const file of fs.readdirSync('./logs/').filter(name => name.endsWith('.js'))) {
      require(`${process.cwd()}/logs/${file}`)(this);
      this.logger.log(`Loaded log handler ${file}.`, 'event');
    }
  }

  async loadMain() {
    const root = `${process.cwd()}/commands`;
    const directories = fs.readdirSync(root).filter(name =>
      fs.statSync(`${root}/${name}`).isDirectory()
    );
    for (const directory of directories) {
      const files = fs.readdirSync(`${root}/${directory}`).filter(name => name.endsWith('.js'));
      for (const fileName of files) {
        try {
          const file = require(`${root}/${directory}/${fileName}`);
          if (!file || typeof file.name !== 'string' || typeof file.run !== 'function') {
            this.logger.log(`Skipped invalid command module: ${directory}/${fileName}`, 'warn');
            continue;
          }
          if (this.commands.has(file.name)) {
            this.logger.log(`Duplicate command name "${file.name}" in ${directory}/${fileName}; later file skipped.`, 'warn');
            continue;
          }
          this.commands.set(file.name, { directory, ...file });
        } catch (error) {
          this.logger.log(`Failed loading ${directory}/${fileName}: ${error.message}`, 'error');
        }
      }
    }
    this.logger.log(`Loaded ${this.commands.size} Kaaju 💤 commands.`, 'cmd');
  }
};
