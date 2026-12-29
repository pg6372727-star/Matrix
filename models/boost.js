const db = require('../structures/modelStore');
const PREFIX = 'matrix:boost:';
class Boost {
  constructor(data = {}) { Object.assign(this, data); }
  async save() {
    if (!this.Guild) throw new Error('Boost Guild is required.');
    await db.set(PREFIX + this.Guild, { ...this });
    return this;
  }
  static async findOne(query = {}) {
    if (!query.Guild) return null;
    const value = await db.get(PREFIX + query.Guild);
    return value ? new Boost(value) : null;
  }
}
module.exports = Boost;
