const db = require('../structures/modelStore');
const PREFIX = 'matrix:guild-settings:';
const defaults = () => ({ welcome: { autodel: 0, enabled: false, channel: null, content: '', embed: {} }, autorole: [], leaveChannel: null });
function settings(data = {}) {
  const result = { ...defaults(), ...data };
  result.welcome = { ...defaults().welcome, ...(data.welcome || {}) };
  result.autorole = Array.isArray(data.autorole) ? data.autorole : [];
  result.save = async function() {
    const plain = { ...this }; delete plain.save;
    await db.set(PREFIX + this._id, plain);
    return this;
  };
  return result;
}
module.exports = {
  getSettingsar: async guild => {
    if (!guild?.id) throw new Error('Guild ID is required.');
    let value = await db.get(PREFIX + guild.id);
    if (!value) {
      value = {
        _id: guild.id,
        data: {
          name: guild.name,
          region: guild.preferredLocale,
          owner: { id: guild.ownerId, tag: guild.members?.cache?.get(guild.ownerId)?.user?.tag },
          joinedAt: guild.joinedAt
        },
        ...defaults()
      };
      await db.set(PREFIX + guild.id, value);
    }
    return settings(value);
  },
  updateSettingsar: async (guildID, data) => {
    const current = await db.get(PREFIX + guildID) || { _id: guildID, ...defaults() };
    const updated = { ...current, ...data };
    await db.set(PREFIX + guildID, updated);
    return settings(updated);
  }
};
