const { MessageEmbed } = require('discord.js');
const axios = require('axios');

module.exports = {
    name: 'banner',
    category: 'info',
    premium: true,

    run: async (client, message, args) => {
        try {
            if (!args[0]) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(
'**<:matrixx_cross:1303862206999298138> | Please specify what you want to fetch:**\n' +
'`&banner user <user ID/@user>` - Fetch a user\'s banner\n' +
'`&banner guild` - Fetch the server\'s banner'
                            )
                            .setFooter('Provide a user ID, mention, or use "guild" for the server banner.')
                    ]
                });
            }

            if (args[0].toLowerCase() === 'guild') {
                const guild = message.guild;
                if (!guild.banner) {
                    return message.channel.send({
                        embeds: [
                            new MessageEmbed()
                                .setColor(client.color)
                                .setDescription('This server does not have a banner.')
                        ]
                    });
                }

                const url = `https://cdn.discordapp.com/banners/${guild.id}/${guild.banner}.${guild.banner.startsWith('a_') ? 'gif' : 'png'}?size=4096`;
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setTitle(`**Banner of ${guild.name}**`)
                            .setImage(url)
                            .setFooter(`Requested by: ${message.author.tag}`)
                    ]
                });
            }

            if (args[0].toLowerCase() === 'user') {
                const user = message.mentions.users.first() || await client.users.fetch(args[1]).catch(() => null) || message.author;
                if (!user) {
                    return message.channel.send({
                        embeds: [
                            new MessageEmbed()
                                .setColor(client.color)
                                .setDescription('Please provide a valid user mention or ID.')
                        ]
                    });
                }

                const data = await axios.get(`https://discord.com/api/v10/users/${user.id}`, {
                    headers: { Authorization: `Bot ${client.token}` },
                }).then(res => res.data);

                if (data.banner) {
                    const isGif = data.banner.startsWith('a_');
                    const url = `https://cdn.discordapp.com/banners/${user.id}/${data.banner}.${isGif ? 'gif' : 'png'}?size=4096`;
                    return message.channel.send({
                        embeds: [
                            new MessageEmbed()
                                .setColor(client.color)
                                .setTitle(`**Banner of ${user.tag}**`)
                                .setImage(url)
                                .setFooter(`Requested by: ${message.author.tag}`)
                        ]
                    });
                }

                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`**${user.tag} does not have a banner.**`)
                    ]
                });
            }
        } catch (error) {
            console.error(error);
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('An error occurred while fetching the banner. Please try again later.')
                ]
            });
        }
    },
};
