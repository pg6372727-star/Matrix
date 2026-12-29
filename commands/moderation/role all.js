const { Permissions } = require('discord.js');

const cooldowns = new Map();

module.exports = {
  name: 'massrole',
  description: 'Assign a role to all members who do not already have it.',
  category: 'MOD',
  aliases: ['roleall', 'giverole'],
  async run(client, message, args) {
    const cooldownTime = 30 * 1000; // 30 seconds cooldown
    const userId = message.author.id;

    if (cooldowns.has(userId)) {
      const expirationTime = cooldowns.get(userId) + cooldownTime;
      if (Date.now() < expirationTime) {
        const remainingTime = ((expirationTime - Date.now()) / 1000).toFixed(1);
        return await message.reply(
          `<:matrixx_cross:1303862206999298138> | You must wait ${remainingTime} more seconds before using this command again.`
        );
      }
    }

    cooldowns.set(userId, Date.now());
    setTimeout(() => cooldowns.delete(userId), cooldownTime);

    if (!message.member.permissions.has(Permissions.FLAGS.MANAGE_ROLES)) {
      return await message.reply(
        '<:matrixx_cross:1303862206999298138> | You do not have permission to manage roles.'
      );
    }

    if (!message.guild.me.permissions.has(Permissions.FLAGS.MANAGE_ROLES)) {
      return await message.reply(
        '<:matrixx_cross:1303862206999298138> | I do not have permission to manage roles.'
      );
    }

    let role = message.mentions.roles.first() || message.guild.roles.cache.get(args[0]);

    if (!role) {
      return await message.reply(
        '<:matrixx_cross:1303862206999298138> | Please provide a valid role mention or role ID.'
      );
    }

    if (role.managed) {
      return await message.reply(
        '<:matrixx_cross:1303862206999298138> | Managed roles cannot be assigned.'
      );
    }

    if (role.position >= message.guild.me.roles.highest.position) {
      return await message.reply(
        '<:matrixx_cross:1303862206999298138> | I cannot assign a role higher or equal to my highest role.'
      );
    }

    // Check for dangerous permissions
    const dangerousPermissions = [
      'ADMINISTRATOR', 'MANAGE_GUILD', 'MANAGE_ROLES', 'BAN_MEMBERS', 
      'KICK_MEMBERS', 'MANAGE_CHANNELS', 'MANAGE_WEBHOOKS', 'MENTION_EVERYONE'
    ];

    if (dangerousPermissions.some(perm => role.permissions.has(Permissions.FLAGS[perm]))) {
      return await message.reply(
        `<:matrixx_cross:1303862206999298138> | This role contains **dangerous permissions**, and cannot be assigned.`
      );
    }

    // Fetch all members to ensure full data availability
    await message.guild.members.fetch();

    // Get members who don't have the role
    const membersToAssign = message.guild.members.cache.filter(member => 
      !member.user.bot && !member.roles.cache.has(role.id)
    );

    if (membersToAssign.size === 0) {
      return await message.reply(
        `<:matrixx_cross:1303862206999298138> | All members already have the **${role.name}** role.`
      );
    }

    await message.channel.send(
      `<a:gears:1311940359974031371> | Assigning the role **${role.name}** to ${membersToAssign.size} members. Please wait...`
    );

    let count = 0;
    let failedMembers = [];

    // Assign roles in batches of 5 to avoid rate limits
    const membersArray = [...membersToAssign.values()];
    const batchSize = 5; // Assign roles in groups of 5
    let batchIndex = 0;

    async function processBatch() {
      if (batchIndex >= membersArray.length) {
        // Final message after processing all members
        if (failedMembers.length > 0) {
          await message.channel.send(
            `<:matrixx_tick:1303862364956921899> | Finished assigning roles, but the following members could not be updated:\n\`\`\`\n${failedMembers.join('\n')}\n\`\`\``
          );
        } else {
          await message.channel.send(
            `<:matrixx_tick:1303862364956921899> | Successfully assigned the role **${role.name}** to ${count} members.`
          );
        }
        return;
      }

      const batch = membersArray.slice(batchIndex, batchIndex + batchSize);
      batchIndex += batchSize;

      await Promise.allSettled(
        batch.map(async member => {
          try {
            await member.roles.add(role);
            count++;
          } catch (error) {
            console.error(`Failed to assign role to ${member.user.tag}:`, error);
            failedMembers.push(member.user.tag);
          }
        })
      );

      setTimeout(processBatch, 1600); // 2-second delay between batches
    }

    // Start processing batches
    processBatch();
  },
};
