const db = require('../structures/modelStore');
const PREFIX = 'matrix:giveaway:';
class Giveaway {
  constructor(data = {}) { Object.assign(this, data); }
  async save() {
    if (!this.messageId) throw new Error('Giveaway messageId is required.');
    await db.set(PREFIX + this.messageId, { ...this });
    return this;
  }
  static async findOne(query = {}) {
    if (query.messageId) {
      const value = await db.get(PREFIX + query.messageId);
      return value ? new Giveaway(value) : null;
    }
    const rows = await db.all();
    const row = rows.find(item => item.id && item.id.startsWith(PREFIX) &&
      Object.entries(query).every(([key, value]) => item.value?.[key] === value));
    return row ? new Giveaway(row.value) : null;
  }
  static async create(data) { const item = new Giveaway(data); return item.save(); }
}
module.exports = Giveaway;
