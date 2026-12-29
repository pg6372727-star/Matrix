

const { Message, Client, MessageEmbed } = require('discord.js');

module.exports = {
    name: 'listfrozenicks',
    aliases: ['flist'],
    category: 'mod',

    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */

    run: async (client, message, args) => {
        // Check if the message author has administrator permissions
        if (!message.member.permissions.has('ADMINISTRATOR')) {
            return message.channel.send('You must have `Administration` permissions to list frozen nicknames.');
        }

        // Get the frozen nicknames from the database
        const frozenNicknames = await client.data.get(`frozenNicknames_${message.guild.id}`) || {};

        // If there are no frozen nicknames, send a message indicating so
        if (Object.keys(frozenNicknames).length === 0) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('#2f3136')
                        .setDescription('There are no users with frozen nicknames in this server.')
                ]
            });
        }

        // Create a formatted list of frozen nicknames
        const frozenNickList = Object.entries(frozenNicknames).map(([userId, { frozenNick, oldNick }]) => {
            const user = message.guild.members.cache.get(userId);
            if (user) {
                return `\`${user.user.tag}\` [\`${userId}\`]\nFrozen Nickname: **${frozenNick}**\nOld Nickname: **${oldNick}**`;
            }
        }).filter(Boolean).join('\n\n');

        // Send the list in an embed message
        const listEmbed = new MessageEmbed()
            .setColor('#2f3136')
            .setTitle('Frozen Nicknames List')
            .setDescription(frozenNickList || 'No users with frozen nicknames found.');

        await message.channel.send({ embeds: [listEmbed] });
    }
};