const { MessageEmbed } = require('discord.js');

module.exports = {
    name: 'channelinfo',
    aliases: ['ci'],
    category: 'info',
    premium: false,

    run: async (client, message, args) => {
        // Get the channel mentioned or the channel where the command was used
        const channel = message.mentions.channels.first() || message.channel;

        // Ensure the channel is valid
        if (!channel) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('#000000')
                        .setDescription(`<a:Cross:1265733965180960849> | No valid channel mentioned or found.`)
                ]
            });
        }

        // Gather channel information
        const embed = new MessageEmbed()
            .setTitle(`<:1141380965814509639:1342230002518720572> **Information for #${channel.name}** `)
            .setColor('#000000')
            .addField('<:Red_arrow:1303862167287762945>  **ID**', channel.id, false)
            .addField('<:Red_arrow:1303862167287762945>  **Type**', channel.type, false)
            .addField('<:Red_arrow:1303862167287762945>  **Created At**', channel.createdAt.toDateString(), false)
            .addField('<:Red_arrow:1303862167287762945>  **Topic**', channel.topic || 'No topic', false)
            .addField('<:Red_arrow:1303862167287762945>  **NSFW**', channel.nsfw ? 'Yes' : 'No', false)
            .addField('<:Red_arrow:1303862167287762945>  **Position**', channel.position.toString(), false)
            .addField('<:Red_arrow:1303862167287762945>  **Category**', channel.parent ? channel.parent.name : 'No category', false)
            .setFooter(`Requested by ${message.author.tag}`, message.author.displayAvatarURL({ dynamic: false }))
            .setTimestamp();

        // Additional information for text channels
        if (channel.isText()) {
            embed.addField('<:Red_arrow:1303862167287762945>  **Slowmode**', `${channel.rateLimitPerUser} seconds`, false)
                .addField('<:Red_arrow:1303862167287762945>  **Topic**', channel.topic || 'No topic', false);
        }

        // Additional information for voice channels
        if (channel.isVoice()) {
            embed.addField('<:Red_arrow:1303862167287762945>  **User Limit', channel.userLimit ? channel.userLimit.toString() : 'No limit** ', false)
                .addField('<:Red_arrow:1303862167287762945>  **Bitrate', `${channel.bitrate / 1000} kbps** `, false);
        }

        // Send the embed
        return message.channel.send({ embeds: [embed] });
    }
};