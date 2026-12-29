

const { Message, Client, MessageEmbed } = require('discord.js');

module.exports = {
    name: 'freezenick',
    aliases: ['fnick'],
    category: 'mod',

    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */

    run: async (client, message, args) => {
        // Check if the message author has administrator permissions
        if (!message.member.permissions.has('MANAGE_NICKNAMES')) {
            return message.channel.send('You must have `Manage Nicknames` permissions to freeze a nickname.');
        }

        // Get the user mentioned or by ID
        let user = message.mentions.members.first() || message.guild.members.cache.get(args[0]);
        if (!user) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('#2f3136')
                        .setDescription('Please provide a valid user.')
                ]
            });
        }

        // Check if the targeted user is the bot owner
        if (user.id === ['1125130243045326949', '677952614390038559']) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('#2f3136')
                        .setDescription('You cannot freeze the nickname of my owner.')
                ]
            });
        }

        // Get the nickname from the arguments or use the current nickname/username
        let nickname = args.slice(1).join(' ');
        if (!nickname) {
            nickname = user.nickname || user.user.username;
        }

        // Store the current and frozen nicknames
        const oldNickname = user.nickname || user.user.username;
        const frozenNicknames = await client.data.get(`frozenNicknames_${message.guild.id}`) || {};
        frozenNicknames[user.id] = {
            frozenNick: nickname,
            oldNick: oldNickname
        };
        await client.data.set(`frozenNicknames_${message.guild.id}`, frozenNicknames);

        // Attempt to set the new nickname
        try {
            await user.setNickname(nickname);
        } catch (error) {
            console.error('Failed to freeze nickname:', error);
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('#2f3136')
                        .setDescription(`Failed to freeze the nickname of **__${user.user.tag}__**.`)
                ]
            });
        }

        // Send confirmation message
        const freezeNickEmbed = new MessageEmbed()
            .setColor('#2f3136')
            .setDescription(`Successfully frozen the nickname of **__${user.user.tag}__** to **${nickname}**.`);
        
        await message.channel.send({ embeds: [freezeNickEmbed] });
    }
};