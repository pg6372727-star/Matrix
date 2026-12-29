const { Message, Client, MessageEmbed } = require('discord.js');
module.exports = {
    name: 'ban',
    aliases: ['hackban', 'fuckban', 'fuckoff'],
    category: 'mod',
    premium: true,

    /**
     *
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const botOwners = ['1125130243045326949', '1291126175971938421']; // Replace with the bot owner IDs

        if (!message.member.permissions.has('BAN_MEMBERS')) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | You must have \`Ban Members\` permissions to use this command.`
                        ),
                ],
            });
        }

        if (!message.guild.me.permissions.has('BAN_MEMBERS')) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | I must have \`Ban Members\` permissions to use this command.`
                        ),
                ],
            });
        }

        let user;
        try {
            user = await getUserFromMention(message, args[0]);
            if (!user) user = await client.users.fetch(args[0]);
        } catch (error) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | Please provide a valid user ID or mention a member.`
                        ),
                ],
            });
        }

        if (botOwners.includes(user.id)) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | I can't ban my owner!`
                        ),
                ],
            });
        }

        if (user.id === client.user.id) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | If you ban me, who will protect your server, dumb!?`
                        ),
                ],
            });
        }

        if (user.id === message.guild.ownerId) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | I can't ban the owner of this server.`
                        ),
                ],
            });
        }

        // Additional checks and ban logic...
        let rea = args.slice(1).join(' ') || 'No Reason Provided';
        rea = `${message.author.tag} (${message.author.id}) | ` + rea;

        try {
            await message.guild.members.ban(user.id, { reason: rea });
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.tick} | Successfully banned **${user.tag}** from the server.`
                        ),
                ],
            });
        } catch (error) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | I couldn't ban **${user.tag}**. Ensure my role is higher than theirs.`
                        ),
                ],
            });
        }
    },
};

function getUserFromMention(message, mention) {
    if (!mention) return null;

    const matches = mention.match(/^<@!?(\d+)>$/);
    if (!matches) return null;

    const id = matches[1];
    return message.client.users.fetch(id);
}