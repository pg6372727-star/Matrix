const discord = require('discord.js');

// Keep builder aliases available to commands written for either discord.js API.
discord.EmbedBuilder = discord.EmbedBuilder || discord.MessageEmbed;
discord.ActionRowBuilder = discord.ActionRowBuilder || discord.MessageActionRow;
discord.ButtonBuilder = discord.ButtonBuilder || discord.MessageButton;
discord.StringSelectMenuBuilder = discord.StringSelectMenuBuilder || discord.MessageSelectMenu;
discord.ModalBuilder = discord.ModalBuilder || discord.Modal;
discord.TextInputBuilder = discord.TextInputBuilder || discord.TextInputComponent;

if (!discord.ButtonStyle) {
  discord.ButtonStyle = {
    Primary: 'PRIMARY',
    Secondary: 'SECONDARY',
    Success: 'SUCCESS',
    Danger: 'DANGER',
    Link: 'LINK'
  };
}

if (!discord.PermissionsBitField && discord.Permissions?.FLAGS) {
  const flags = {};
  for (const [key, value] of Object.entries(discord.Permissions.FLAGS)) {
    const camelName = key.toLowerCase().split('_').map(part => part[0].toUpperCase() + part.slice(1)).join('');
    flags[camelName] = value;
  }
  discord.PermissionsBitField = { Flags: flags };
}

const majorVersion = Number(String(discord.version || '13').split('.')[0]);
const embedPrototype = discord.MessageEmbed?.prototype;
if (embedPrototype && !embedPrototype.__kaajuBuilderCompat) {
  const originalSetFooter = embedPrototype.setFooter;
  const originalSetAuthor = embedPrototype.setAuthor;

  embedPrototype.setFooter = function (footer, iconURL) {
    if (footer && typeof footer === 'object') {
      return majorVersion >= 14
        ? originalSetFooter.call(this, footer)
        : originalSetFooter.call(this, footer.text || '', footer.iconURL);
    }
    return originalSetFooter.call(this, footer, iconURL);
  };

  embedPrototype.setAuthor = function (author, iconURL, url) {
    if (author && typeof author === 'object') {
      return majorVersion >= 14
        ? originalSetAuthor.call(this, author)
        : originalSetAuthor.call(this, author.name || '', author.iconURL, author.url);
    }
    return originalSetAuthor.call(this, author, iconURL, url);
  };

  Object.defineProperty(embedPrototype, '__kaajuBuilderCompat', { value: true });
}

module.exports = discord;
