const { MessageEmbed } = require('discord.js');
const { getSettingsar, updateSettingsar } = require('../../models/autorole');

module.exports = {
    name: 'leavechannel',
    category: 'welcomer',
    run: async (client, message, args) => {
        if (message.guild.memberCount < 5) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            "<:matrixx_cross:1303862206999298138> | Your server doesn't meet my 5-member criteria."
                        )
                ]
            });
        }

        if (!message.member.permissions.has('ADMINISTRATOR')) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription("You must have `Administrator` permissions to run this command.")
                ]
            });
        }

        let channel = message.mentions.channels.first() || message.guild.channels.cache.get(args[0]);
        if (!channel) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            "<:matrixx_cross:1303862206999298138> | You didn't mention a valid channel to set as the leave message channel."
                        )
                ]
            });
        }

        // ✅ Update database with the leave channel
        await updateSettingsar(message.guild.id, { leaveChannel: channel.id });

        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`Leave messages will now be sent in ${channel}.`)
            ]
        });
    }
};
