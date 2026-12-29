const { MessageEmbed } = require('discord.js');
const Giveaway = require('../../models/Giveaway'); // MongoDB model

module.exports = {
    name: 'greroll',
    description: 'Reroll a giveaway.',
    category: 'giveaway',
    usage: 'greroll <message_id>',

    async run(client, message, args) {
        // Check permissions
        if (!message.member.permissions.has('MANAGE_GUILD')) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setDescription('<:matrixx_cross:1303862206999298138> | You need `Manage Server` permission to reroll a giveaway.')
                        .setColor('RED')
                ]
            });
        }

        // Get giveaway message ID
        const giveawayMessageId = args[0];
        if (!giveawayMessageId) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setDescription('<:matrixx_cross:1303862206999298138> | Please provide a valid giveaway message ID.')
                        .setColor('RED')
                ]
            });
        }

        // Fetch giveaway from database
        const giveaway = await Giveaway.findOne({ messageId: giveawayMessageId });
        if (!giveaway) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setDescription('<:matrixx_cross:1303862206999298138> | No giveaway found with that message ID.')
                        .setColor('RED')
                ]
            });
        }

        // Fetch the giveaway message
        try {
            const giveawayMessage = await message.channel.messages.fetch(giveawayMessageId);

            // Fetch reactions
            const reaction = giveawayMessage.reactions.cache.get('🎉');
            if (!reaction) {
                return message.reply({
                    embeds: [
                        new MessageEmbed()
                            .setDescription('<:matrixx_cross:1303862206999298138> | Giveaway message has no reactions!')
                            .setColor('RED')
                    ]
                });
            }

            // Get users who reacted
            const users = await reaction.users.fetch();
            const participants = users.filter((u) => !u.bot).map((u) => u.id);

            if (participants.length < giveaway.winnerCount) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setDescription('<:matrixx_cross:1303862206999298138> | Not enough participants to reroll!')
                            .setColor('RED')
                    ]
                });
            }

            // Select new winners
            const newWinners = [];
            while (newWinners.length < giveaway.winnerCount) {
                const winner = participants[Math.floor(Math.random() * participants.length)];
                if (!newWinners.includes(winner)) newWinners.push(winner);
            }

            // Announce new winners
            message.channel.send({
                embeds: [
                    new MessageEmbed()
.setTitle('<a:giftr_gift:1303862171507228714> __**Giveaway Rerolled**__ <a:giftr_gift:1303862171507228714> ')
.setDescription(`**Prize:** ${giveaway.prize}
**New Winners:** ${newWinners.map((id) => `<@${id}>`).join(', ')}
 **Hosted By:** ${message.author}`)
.setColor('BLACK')
                ]
            });

        } catch (error) {
            console.error('<:matrixx_cross:1303862206999298138> | Error fetching giveaway message:', error);
        }
    },
};
