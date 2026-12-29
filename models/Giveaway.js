const db = require('../structures/modelStore');
const PREFIX = 'matrix:giveaway:';

class Giveaway {
  constructor(data = {}) {
    Object.assign(this, data);
  }

  async save() {
    if (!this.messageId) throw new Error('Giveaway messageId is required.');
    await db.set(PREFIX + this.messageId, { ...this });
    return this;
  }

  static async find(query = {}) {
    const rows = await db.all();
    return rows
      .filter(row => row?.id?.startsWith(PREFIX))
      .map(row => new Giveaway(row.value || {}))
      .filter(giveaway =>
        Object.entries(query).every(([key, value]) => giveaway[key] === value)
      );
  }

  static async findOne(query = {}) {
    const matches = await this.find(query);
    return matches[0] || null;
  }

  static async create(data) {
    const item = new Giveaway(data);
    return item.save();
  }

  static async deleteOne(query = {}) {
    const matches = await this.find(query);
    if (!matches.length) return { deletedCount: 0 };
    await db.delete(PREFIX + matches[0].messageId);
    return { deletedCount: 1 };
  }
}

module.exports = Giveaway;
