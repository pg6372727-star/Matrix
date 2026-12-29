

const { Message, Client, MessageEmbed } = require('discord.js');

module.exports = {
    name: 'removefreezenick',
    aliases: ['unfnick'],
    category: 'dev',

    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */

    run: async (client, message, args) => {
        // Check if the message author has administrator permissions
        if (!message.member.permissions.has('ADMINISTRATOR')) {
            return message.channel.send('You must have `Administration` permissions to unfreeze a nickname.');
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

        // Fetch the frozen nicknames from the database
        const frozenNicknames = await client.data.get(`frozenNicknames_${message.guild.id}`) || {};

        // Check if the user has a frozen nickname
        if (!frozenNicknames[user.id]) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('#2f3136')
                        .setDescription('This user does not have a frozen nickname.')
                ]
            });
        }

        // Remove the user from the frozen nicknames list
        delete frozenNicknames[user.id];
        await client.data.set(`frozenNicknames_${message.guild.id}`, frozenNicknames);

        // Send confirmation message
        const unfreezeNickEmbed = new MessageEmbed()
            .setColor('#2f3136')
            .setDescription(`Successfully removed **__${user.user.tag}__** from the frozen nickname list.`);
        
        await message.channel.send({ embeds: [unfreezeNickEmbed] });
    }
};