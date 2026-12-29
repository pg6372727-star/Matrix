const chalk = require('chalk');
module.exports = class Logger {
  static log(content, type = 'log') {
    const watermark = `[${chalk.gray('Kaaju 💤')}] ||• `;
    const labels = { log: chalk.green('[Info]'), warn: chalk.yellow('[Warn]'), error: chalk.red('[Error]'), debug: chalk.magenta('[Debug]'), event: chalk.green('[Event]'), cmd: chalk.green('[Cmd]'), ready: chalk.green('[Ready]'), shard: chalk.green('[Shard]') };
    console.log(`${watermark} ${chalk.blue('>>>')} ${labels[type] || labels.log} ${content}`);
  }
  static error(value) { this.log(value, 'error'); }
  static warn(value) { this.log(value, 'warn'); }
  static debug(value) { this.log(value, 'debug'); }
  static cmd(value) { this.log(value, 'cmd'); }
  static event(value) { this.log(value, 'event'); }
  static ready(value) { this.log(value, 'ready'); }
  static shard(value) { this.log(value, 'shard'); }
};
