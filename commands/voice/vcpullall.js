const {
    Message,
    Client,
    MessageEmbed
} = require('discord.js');

module.exports = {
    name: 'vcpullall',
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

        const targetVoiceChannel = message.member.voice.channel;

        if (!targetVoiceChannel) {
            return message.reply('You must be in a voice channel first!');
        }

        const sourceVoiceChannel = message.guild.channels.cache.get(args[0]);
        if (!sourceVoiceChannel || sourceVoiceChannel.type !== 'GUILD_VOICE') {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`Please provide a valid voice channel ID.`)
                ]
            });
        }

        const members = sourceVoiceChannel.members;
        if (!members.size) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`No members found in the specified voice channel.`)
                ]
            });
        }

        members.forEach(async member => {
            await member.voice.setChannel(targetVoiceChannel);
        });

        message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`Pulled all members from ${sourceVoiceChannel} to your voice channel.`)
            ]
        });
    }
}