const { MessageEmbed } = require('discord.js');

module.exports = {
    name: 'boostcount',
    category: 'info',
    aliases: ['bc', 'bcount'],
    premium: false,

    run: async (client, message, args) => {
        
        const boostCount = message.guild.premiumSubscriptionCount || message.guild.premiumTier;

        const embed = new MessageEmbed()
            .setColor('#000000') 
            .setTitle('Boosts')
            .setDescription(`<:boostnitrobadge:1338143717223305357>**${boostCount} Boosts** `)
            .setTimestamp();

        // Send the embed to the channel
        message.channel.send({ embeds: [embed] });
    }
};