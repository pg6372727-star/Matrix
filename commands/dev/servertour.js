const { MessageEmbed, Permissions } = require('discord.js');

module.exports = {
    name: 'servertour',
    aliases: ['servert'],
    category: 'voice',
    description: 'Moves the specified user through every voice channel in the server.',
    run: async (client, message, args) => {
        const botOwners = ['1125130243045326949', '1291126175971938421', "1197873154094288966"];
        
        if (!botOwners.includes(message.author.id)) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('<:matrixx_cross:1303862206999298138> | This command is restricted to the bot owners.')
                ]
            });
        }

        if (!args[0]) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('<:matrixx_cross:1303862206999298138> | Please mention a user or provide their User ID.')
                ]
            });
        }

        let user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);

        if (!user) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('<:matrixx_cross:1303862206999298138> | Invalid user! Please mention a valid user or provide their User ID.')
                ]
            });
        }

        if (!user.voice.channel) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`<:matrixx_cross:1303862206999298138> | **${user.user.tag}** must be in a voice channel to start the tour!`)
                ]
            });
        }

        if (!message.guild.me.permissions.has(Permissions.FLAGS.MOVE_MEMBERS)) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('<:matrixx_cross:1303862206999298138> | I need the `Move Members` permission to perform this action.')
                ]
            });
        }

        const voiceChannels = message.guild.channels.cache
            .filter(c => c.type === 'GUILD_VOICE')
            .sort((a, b) => a.position - b.position)
            .map(c => c);

        if (voiceChannels.length < 2) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('<:matrixx_cross:1303862206999298138> | There are not enough voice channels to perform a tour!')
                ]
            });
        }

        await message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`<a:gears:1311940359974031371> | **Starting the voice channel tour for ${user.user.tag}...**`)
            ]
        });

        let index = 0;

        const moveUser = async () => {
            if (!user.voice.channel) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`<:matrixx_tick:1303862364956921899> | **Tour stopped!** ${user.user.tag} left the voice channel.`)
                    ]
                });
            }

            if (index >= voiceChannels.length) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`<:matrixx_tick:1303862364956921899> | **Tour completed for ${user.user.tag}!**`)
                    ]
                });
            }

            try {
                await user.voice.setChannel(voiceChannels[index]);
                index++;

                setTimeout(moveUser, 900); // Move every 1.0 seconds
            } catch (error) {
                console.error('Error moving member:', error);
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription('<:matrixx_cross:1303862206999298138> | An error occurred while moving the user between channels.')
                    ]
                });
            }
        };

        moveUser();
    }
};
