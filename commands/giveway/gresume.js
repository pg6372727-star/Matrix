const { MessageEmbed } = require('discord.js');
const Giveaway = require('../../models/Giveaway'); // MongoDB Giveaway model

module.exports = {
    name: 'gresume',
    description: 'Resume a paused giveaway.',
    category: 'giveaway',
    usage: 'gresume <giveaway_message_id>',

    async run(client, message, args) {
        // Check if the user has the necessary permissions
        if (!message.member.permissions.has('MANAGE_GUILD')) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setDescription('<:matrixx_cross:1303862206999298138> | You need `Manage Server` permission to resume a giveaway.')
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

        // Check if the giveaway is already active
        if (!giveaway.paused) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setDescription('<:matrixx_cross:1303862206999298138> | This giveaway is already active.')
                        .setColor('RED')
                ]
            });
        }

        // Update giveaway status in the database
        giveaway.paused = false;
        await giveaway.save();

        // Fetch and edit the giveaway message to show it's resumed
        try {
            const giveawayMessage = await message.channel.messages.fetch(giveawayMessageId);
            await giveawayMessage.edit({
                embeds: [
                    new MessageEmbed()
.setTitle('<a:giftr_gift:1303862171507228714> __**Giveaway Resumed**__ <a:giftr_gift:1303862171507228714> ')
.setDescription(`**<a:Black_Dot:1262468871160598638> Prize:** ${giveaway.prize}
**<a:Black_Dot:1262468871160598638> New Winners:** ${giveaway.winnerCount}
**<a:Black_Dot:1262468871160598638> Hosted By:** ${message.author}
**Status:** **Resumed**`)
.setColor('BLACK')
.setFooter('🎉 React with 🎉 to enter!')
                ]
            });
        } catch (error) {
            console.error('Error editing giveaway message:', error);
        }

        message.reply({
            embeds: [
                new MessageEmbed()
                    .setDescription('<:matrixx_tick:1303862364956921899> | The giveaway has been resumed. Participants can now join!')
                    .setColor('GREEN')
            ]
        });
    },
};
