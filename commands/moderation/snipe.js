const { MessageEmbed } = require('discord.js');

module.exports = {
    name: 'snipe',
    aliases: [],
    category: 'info',
    run: async (client, message, args) => {
        if (!message.member.permissions.has('MANAGE_MESSAGES')) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `You must have \`Manage Messages\` permissions to run this command.`
                        )
                ]
            });
        }

        let snipe = await client.data.get(
            `snipe_${message.guild.id}_${message.channel.id}`
        );

        if (!snipe) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`There are no deleted messages.`)
                ]
            });
        }

        client.on('messageDelete', async (deletedMessage) => {
            if (!deletedMessage.guild || deletedMessage.author.bot) return;
        
            const snipeData = {
                content: deletedMessage.content || 'No content available',
                author: deletedMessage.author.tag || 'Unknown Author',
                authorId: deletedMessage.author.id,
                timestamp: deletedMessage.createdTimestamp,
                imageUrl: deletedMessage.attachments.size > 0 ? deletedMessage.attachments.first().url : null
            };
        
            await client.data.set(
                `snipe_${deletedMessage.guild.id}_${deletedMessage.channel.id}`,
                snipeData
            );
        });
        

        const embed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('Sniped Message')
            .addFields([
                { name: ` Author`, value: `[${snipe.author}](https://discord.com/users/${snipe.authorId})`, inline: true },
                { name: ` Author ID`, value: `\`${snipe.authorId}\``, inline: true },
                { name: ` Deleted`, value: `<t:${Math.floor(snipe.timestamp / 1000)}:R>`, inline: false },
                { name: ` Message Content`, value: `\`\`\`${snipe.content || 'No content'}\`\`\`` }
            ])
            .setFooter({
                text: `Requested by ${message.author.tag}`,
                iconURL: message.author.displayAvatarURL()
            });

        message.channel.send({ embeds: [embed] });
    }
};
