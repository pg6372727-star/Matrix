const db = require('../structures/modelStore');
const PREFIX = 'matrix:afk:';
class AFK {
  constructor(data = {}) { Object.assign(this, { Reason: "I'm AFK :) ", Time: Date.now(), ...data }); }
  async save() {
    if (!this.Member) throw new Error('AFK Member is required.');
    await db.set(PREFIX + this.Member, { ...this });
    return this;
  }
  static async findOne(query = {}) {
    if (!query.Member) return null;
    const value = await db.get(PREFIX + query.Member);
    if (!value || (query.Guild && value.Guild !== query.Guild)) return null;
    return new AFK(value);
  }
}
module.exports = AFK;
