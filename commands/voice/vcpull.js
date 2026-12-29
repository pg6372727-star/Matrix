

const {
    Message,
    Client,
    MessageEmbed
} = require('discord.js');

module.exports = {
    name: 'vcpull',
    category: 'voice',
    run: async (client, message, args) => {
        if (!message.member.permissions.has('MOVE_MEMBERS')) {
            const error = new MessageEmbed()
                .setColor(client.color)
                .setDescription(`You must have \`Move members\` permission to use this command.`);
            return message.channel.send({ embeds: [error] });
        }
        if (!message.guild.me.permissions.has('MOVE_MEMBERS')) {
            const error = new MessageEmbed()
                .setColor(client.color)
                .setDescription(`I must have \`Move members\` permission to use this command.`);
            return message.channel.send({ embeds: [error] });
        }

        const user = message.mentions.members.first();
        const targetVoiceChannel = message.member.voice.channel;

        if (!targetVoiceChannel) {
            return message.reply('You must be in a voice channel first!');
        }

        if (!user) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`Please mention a user to pull.`)
                ]
            });
        }

        if (!user.voice.channel) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`The mentioned user is not in a voice channel.`)
                ]
            });
        }

        await user.voice.setChannel(targetVoiceChannel);
        message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`Pulled ${user} to your voice channel.`)
            ]
        });
    }
}