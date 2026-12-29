



const { Message, Client, MessageEmbed } = require('discord.js');

module.exports = {
    name: 'unfreezenick',
    aliases: ['unfnick'],
    category: 'mod',

    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */

    run: async (client, message, args) => {
        // Check if the message author has administrator permissions
        if (!message.member.permissions.has('MANAGE_NICKNAMES')) {
            return message.channel.send('You must have `Manage Nicknames` permissions to unfreeze a nickname.');
        }

        // Get the user mentioned or by ID
        let user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        if (!user) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('#2f3136')
                        .setDescription('Please provide a valid user.')
                ]
            });
        }

        // Retrieve the frozen nicknames from the database
        const frozenNicknames = await client.data.get(`frozenNicknames_${message.guild.id}`) || {};

        // Check if the user's nickname was frozen
        if (!frozenNicknames[user.id]) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('#2f3136')
                        .setDescription(`The nickname of **__${user.user.tag}__** is not frozen.`)
                ]
            });
        }

        // Retrieve the old nickname
        const oldNickname = frozenNicknames[user.id].oldNick;

        // Remove the frozen nickname from the database
        delete frozenNicknames[user.id];
        await client.data.set(`frozenNicknames_${message.guild.id}`, frozenNicknames);

        // Attempt to reset the nickname to the old nickname
        try {
            await user.setNickname(oldNickname);
        } catch (error) {
            console.error('Failed to unfreeze nickname:', error);
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('#2f3136')
                        .setDescription(`Failed to unfreeze the nickname of **__${user.user.tag}__**.`)
                ]
            });
        }

        // Send confirmation message
        const unfreezeNickEmbed = new MessageEmbed()
            .setColor('#2f3136')
            .setDescription(`Successfully unfrozen the nickname of **__${user.user.tag}__**.`);
        
        await message.channel.send({ embeds: [unfreezeNickEmbed] });
    }
};