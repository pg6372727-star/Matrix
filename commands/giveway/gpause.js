const { MessageEmbed } = require('discord.js');
const Giveaway = require('../../models/Giveaway'); // MongoDB Giveaway model

module.exports = {
    name: 'gpause',
    description: 'Pause an ongoing giveaway.',
    category: 'giveaway',
    usage: 'gpause <giveaway_message_id>',

    async run(client, message, args) {
        // Check if the user has the necessary permissions
        if (!message.member.permissions.has('MANAGE_GUILD')) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setDescription('<:matrixx_cross:1303862206999298138> | You need `Manage Server` permission to pause a giveaway.')
                        .setColor('RED')
                ]
            });
        }

        // Get the giveaway message ID
        const giveawayMessageId = args[0];
        if (!giveawayMessageId) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setDescription('<:matrixx_cross:1303862206999298138> | Please specify a valid giveaway message ID.')
                        .setColor('RED')
                ]
            });
        }

        // Find the giveaway in the database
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

        // Check if the giveaway is already paused
        if (giveaway.paused) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setDescription('<:matrixx_cross:1303862206999298138> | This giveaway is already paused.')
                        .setColor('RED')
                ]
            });
        }

        // Update giveaway status in the database
        giveaway.paused = true;
        await giveaway.save();

        // Fetch and edit the giveaway message to show it's paused
        try {
            const giveawayMessage = await message.channel.messages.fetch(giveawayMessageId);
            await giveawayMessage.edit({
                embeds: [
                    new MessageEmbed()
                        .setTitle('<a:giftr_gift:1303862171507228714> __**Giveaway Paused**__ <a:giftr_gift:1303862171507228714> ')
.setDescription(`**<a:Black_Dot:1262468871160598638> Prize:** ${giveaway.prize}
 **<a:Black_Dot:1262468871160598638> New Winners:** ${giveaway.winnerCount}
 **<a:Black_Dot:1262468871160598638> Hosted By:** ${message.author}
**Status:** **Paused*`)
.setColor('BLACK')
.setFooter('<:matrixx_cross:1303862206999298138> | Giveaway is paused. No new reactions allowed!')
                ]
            });
        } catch (error) {
            console.error('<:matrixx_cross:1303862206999298138> | Error editing giveaway message:', error);
        }

        message.reply({
            embeds: [
                new MessageEmbed()
                    .setDescription('<:matrixx_cross:1303862206999298138> | The giveaway has been paused. No new participants can join until it is resumed.')
                    .setColor('GREEN')
            ]
        });
    },
};
