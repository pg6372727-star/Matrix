

const { MessageEmbed } = require('discord.js');

// Create a Map to store edited message data temporarily
const editedMessageMap = new Map();

module.exports = {
    name: 'esnipe',
    aliases: [],
    category: 'info',
    run: async (client, message, args) => {
        // Event listener for edited messages
        client.on('messageUpdate', async (oldMessage, newMessage) => {
            if (oldMessage.author.bot || newMessage.author.bot) return;

            const editedData = {
                oldContent: oldMessage.content || 'No content available',
                newContent: newMessage.content || 'No content available',
                author: oldMessage.author.tag || 'Unknown Author',
                timestamp: oldMessage.createdTimestamp
            };

            // Store edited message data in the Map
            editedMessageMap.set(
                `${oldMessage.guild.id}_${oldMessage.channel.id}`,
                editedData
            );
        });

        let editedMessage = editedMessageMap.get(
            `${message.guild.id}_${message.channel.id}`
        );

        if (!editedMessage) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`There are no edited messages.`)
                ]
            });
        }

        const embed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('Edited Message')
            .addFields([
                {
                    name: `Author`,
                    value: `${editedMessage.author}`
                },
                {
                    name: `Timestamp`,
                    value: `${new Date(editedMessage.timestamp).toLocaleString()}`
                },
                {
                    name: `Original Content`,
                    value: `${editedMessage.oldContent}`
                },
                {
                    name: `Updated Content`,
                    value: `${editedMessage.newContent}`
                }
            ]);

        message.channel.send({ embeds: [embed] });
    }
}