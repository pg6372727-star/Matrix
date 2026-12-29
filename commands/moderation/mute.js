const { MessageEmbed } = require('discord.js');
const ms = require('ms');

module.exports = {
    name: 'mute',
    aliases: ['timeout', 'stfu'],
    category: 'mod',
    run: async (client, message, args) => {
        const botOwners = ['1125130243045326949', '1291126175971938421']; // Replace with the bot owner IDs

        if (!message.member.permissions.has('MODERATE_MEMBERS')) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | You must have \`Timeout Members\` permissions to use this command.`
                        ),
                ],
            });
        }

        if (!message.guild.me.permissions.has('MODERATE_MEMBERS')) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | I must have \`Timeout Members\` permissions to run this command.`
                        ),
                ],
            });
        }

        let user = await getUserFromMention(message, args[0]);
        if (!user) {
            try {
                user = await message.guild.members.fetch(args[0]);
            } catch (error) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(
                                `${client.emoji.cross} | You didn't mention the member you want to mute.\n${message.guild.prefix}mute \`<member>\` \`<time>\` \`<reason>\``
                            ),
                    ],
                });
            }
        }

        if (botOwners.includes(user.id)) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`${client.emoji.cross} | I can't mute my owner!`),
                ],
            });
        }

        if (user.id === client.user.id) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`${client.emoji.cross} | You can't mute me.`),
                ],
            });
        }

        if (user.id === message.guild.ownerId) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`${client.emoji.cross} | You can't mute the server owner.`),
                ],
            });
        }

        if (user.id === message.member.id) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`${client.emoji.cross} | You can't mute yourself.`),
                ],
            });
        }

        let reason = args.slice(2).join(' ');
        if (!reason) reason = 'No reason given';

        let time = args[1];
        if (!time) time = '27d'; // Default time duration for mute

        let dur = ms(time);

        if (!dur) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | Invalid duration format. Use something like \`1h\`, \`30m\`, etc.`
                        ),
                ],
            });
        }

        if (user.communicationDisabledUntil && user.communicationDisabledUntil > new Date()) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`${client.emoji.cross} | <@${user.user.id}> is already muted.`),
                ],
            });
        }

        let member =
            message.mentions.members.first() ||
            message.guild.members.cache.get(args[0])
        if (!member) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | You didn't mentioned the member whom you want to mute.`
                        )
                ]
            })
        }

        if (user.permissions.has('ADMINISTRATOR')) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`${client.emoji.cross} | <@${user.user.id}> has \`Administrator\` perms!`),
                ],
            });
        }
        if (!user.manageable) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`${client.emoji.cross} | I don't have permission to mute <@${user.user.id}>.`),
                ],
            });
        }

        const muteMessage = new MessageEmbed()
            .setAuthor(
                message.author.tag,
                message.author.displayAvatarURL({ dynamic: true })
            )
            .setDescription(
                `You have been muted in ${message.guild.name} \nExecutor: ${message.author.tag} \nReason: \`${reason}\``
            )
            .setColor(client.color)
            .setThumbnail(message.author.displayAvatarURL({ dynamic: true }));

        await user
            .timeout(dur, `${message.author.tag} | ${reason}`)
            .then(() => user.send({ embeds: [muteMessage] }))
            .catch(() => null);

        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`${client.emoji.tick} | Successfully muted <@${user.user.id}>!`),
            ],
        });
    },
};

function getUserFromMention(message, mention) {
    if (!mention) return null;

    const matches = mention.match(/^<@!?(\d+)>$/);
    if (!matches) return null;

    const id = matches[1];
    return message.guild.members.fetch(id);
}