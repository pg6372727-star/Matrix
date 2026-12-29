const { MessageEmbed } = require('discord.js');

const MAX_GLOBAL_SLASH_COMMANDS = 100;

module.exports = (client) => {
  const registeredNames = new Set();

  client.on('ready', async () => {
    try {
      const definitions = [];
      const categoryPriority = ['information', 'moderation', 'automod', 'voice', 'welcomer', 'ticket', 'giveway', 'logs', 'premium', 'fun', 'create2join', 'coustomrole', 'dev'];
      const orderedCommands = [...client.commands.values()].sort((a, b) =>
        categoryPriority.indexOf(a.directory) - categoryPriority.indexOf(b.directory) ||
        String(a.name).localeCompare(String(b.name))
      );
      for (const command of orderedCommands) {
        const name = String(command.name || '').toLowerCase();
        if (!/^[a-z0-9_-]{1,32}$/.test(name) || registeredNames.has(name)) continue;
        registeredNames.add(name);
        definitions.push({
          name,
          description: String(command.description || `Kaaju ${name} command`).slice(0, 100),
          options: [{
            type: 3,
            name: 'arguments',
            description: 'Command arguments (mentions and IDs can be typed here)',
            required: false
          }]
        });
        if (definitions.length >= MAX_GLOBAL_SLASH_COMMANDS) break;
      }

      await client.application.commands.set(definitions);
      client.logger.log(`Registered ${definitions.length} Kaaju 💤 slash commands globally. ${Math.max(0, client.commands.size - definitions.length)} commands remain prefix-only because Discord allows 100 global commands.`, 'ready');
    } catch (error) {
      client.logger.log(`Slash command registration failed: ${error.message}`, 'error');
    }
  });

  client.on('interactionCreate', async (interaction) => {
    if (!interaction.isCommand || !interaction.isCommand()) return;

    if (!interaction.guild) {
      return interaction.reply({ content: 'Kaaju commands are available inside servers.', ephemeral: true }).catch(() => {});
    }

    const command = client.commands.get(interaction.commandName) || client.commands.find(item => String(item.name).toLowerCase() === interaction.commandName);
    if (!command || typeof command.run !== 'function') {
      return interaction.reply({ content: 'This Kaaju command is unavailable. Please use the prefix command or contact support.', ephemeral: true }).catch(() => {});
    }

    if (command.premium) {
      const [userPremium, serverPremium] = await Promise.all([
        client.db.get(`uprem_${interaction.user.id}`),
        client.db.get(`sprem_${interaction.guildId}`)
      ]);
      const isOwner = Array.isArray(client.config.owner) && client.config.owner.includes(interaction.user.id);
      if (!isOwner && !userPremium && !serverPremium) {
        return interaction.reply({
          content: 'This Kaaju 💤 command requires Premium. Visit the support server for details.',
          ephemeral: true
        }).catch(() => {});
      }
    }

    const rawArgs = interaction.options.getString('arguments') || '';
    const args = rawArgs.trim() ? rawArgs.trim().split(/\s+/) : [];
    const prefix = (await client.db.get(`prefix_${interaction.guildId}`)) || '.';
    interaction.guild.prefix = prefix;
    const mentionIds = [...rawArgs.matchAll(/<@!?(\d+)>/g)].map(match => match[1]);
    const userMentions = mentionIds.map(id => client.users.cache.get(id)).filter(Boolean);
    const memberMentions = mentionIds.map(id => interaction.guild.members.cache.get(id)).filter(Boolean);
    const roleIds = [...rawArgs.matchAll(/<@&(\d+)>/g)].map(match => match[1]);
    const roleMentions = roleIds.map(id => interaction.guild.roles.cache.get(id)).filter(Boolean);

    let firstResponse = true;
    const send = async (payload) => {
      const data = typeof payload === 'string' ? { content: payload } : payload;
      if (firstResponse) {
        firstResponse = false;
        return interaction.editReply(data);
      }
      return interaction.followUp(data);
    };

    const message = {
      id: interaction.id,
      content: `${prefix}${interaction.commandName}${rawArgs ? ' ' + rawArgs : ''}`,
      author: interaction.user,
      member: interaction.member,
      guild: interaction.guild,
      channel: {
        id: interaction.channelId,
        name: interaction.channel?.name,
        guild: interaction.guild,
        send
      },
      client,
      createdTimestamp: Date.now(),
      mentions: {
        users: { first: () => userMentions[0] || null, cache: new Map(userMentions.map(user => [user.id, user])), some: fn => userMentions.some(fn) },
        members: { first: () => memberMentions[0] || null, cache: new Map(memberMentions.map(member => [member.id, member])) },
        roles: { first: () => roleMentions[0] || null, cache: new Map(roleMentions.map(role => [role.id, role])) }
      },
      reply: send,
      react: async () => null,
      delete: async () => null,
      toJSON: () => ({ id: interaction.id, content: `${prefix}${interaction.commandName} ${rawArgs}`, author: interaction.user })
    };

    try {
      await interaction.deferReply();
      await command.run(client, message, args);
      if (firstResponse) await interaction.editReply({ content: 'Kaaju 💤 command completed.' });
    } catch (error) {
      console.error(`[Kaaju] Slash command /${interaction.commandName} failed:`, error);
      const payload = { content: 'Kaaju 💤 could not complete that command. Check the bot logs for details.', ephemeral: true };
      if (interaction.deferred || interaction.replied) await interaction.followUp(payload).catch(() => {});
      else await interaction.reply(payload).catch(() => {});
    }
  });
};
