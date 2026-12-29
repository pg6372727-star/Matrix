const { MessageEmbed } = require('discord.js');

module.exports = {
    name: 'ignorecommand',
    aliases: ['igcmd'],
    category: 'mod',
    premium: {
        server: true,
        user: false,
    },
    run: async (client, message, args) => {
        const botOwnerID = ['1125130243045326949', '677952614390038559'];

        if (message.author.id !== botOwnerID && !message.member.permissions.has('MANAGE_GUILD')) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('You need the "Manage Server" permission to run this command.')
                ]
            });
        }

        let prefix = '&' || message.guild.prefix;
        const option = args[0] ? args[0].toLowerCase() : null;

        const ignorecommand = new MessageEmbed()
            .setThumbnail(client.user.avatarURL({ dynamic: true }))
            .setColor(client.color)
            .setTitle('__**Ignore Command**__')
            .setDescription('This command allows you to ignore certain commands for all users in this server, with options to bypass for specific users or roles.')
            .setFooter({ text: '© Powered By Mxtrix Devlopment', iconURL: client.user.displayAvatarURL() })
            .addFields([
                {
                    name: '__**Ignore Command Add**__',
                    value: `To ignore a command, use - \`${prefix}ignorecommand add <commandname>\``
                },
                {
                    name: '__**Ignore Command Remove**__',
                    value: `To remove an ignored command, use - \`${prefix}ignorecommand remove <commandname>\``
                },
                {
                    name: '__**Ignore Command List**__',
                    value: `To list ignored commands, use - \`${prefix}ignorecommand list\``
                },
                {
                    name: '__**Ignore Command Reset**__',
                    value: `To reset ignored commands, use - \`${prefix}ignorecommand reset\``
                },
                {
                    name: '__**Ignore Command Bypass**__',
                    value: `To bypass an ignored command for users or roles, use - \`${prefix}ignorecommand bypass <add|remove|list|reset> <user|role>\``
                }
            ]);

        if (!option) {
            return message.channel.send({ embeds: [ignorecommand] });
        }

        const commandName = args[1];

        if (option === 'add') {
            if (!commandName) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription('Please provide a command name to ignore.')
                    ]
                });
            }

            // Check if the command exists
            const command = client.commands.get(commandName.toLowerCase()) || client.commands.find(cmd => cmd.aliases && cmd.aliases.includes(commandName.toLowerCase()));
            if (!command) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`No command named \`${commandName}\` found.`)
                    ]
                });
            }

            let ignoredCommands = await client.db.get(`ignoredCommands_${message.guild.id}`) || [];
            if (ignoredCommands.includes(commandName.toLowerCase())) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`Command \`${commandName}\` is already in the ignored list.`)
                    ]
                });
            }

            await client.db.push(`ignoredCommands_${message.guild.id}`, commandName.toLowerCase());
            message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`Successfully ignored command \`${commandName}\` for this server.`)
                ]
            });
        } else if (option === 'remove') {
            if (!commandName) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription('Please provide a command name to remove from the ignored list.')
                    ]
                });
            }

            let ignoredCommands = await client.db.get(`ignoredCommands_${message.guild.id}`);
            if (!ignoredCommands.includes(commandName.toLowerCase())) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`Command \`${commandName}\` is not in the ignored list.`)
                    ]
                });
            }

            ignoredCommands = ignoredCommands.filter(cmd => cmd !== commandName.toLowerCase());
            await client.db.set(`ignoredCommands_${message.guild.id}`, ignoredCommands);

            message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`Successfully removed command \`${commandName}\` from the ignored list.`)
                ]
            });
        } else if (option === 'list') {
            const ignoredCommands = await client.db.get(`ignoredCommands_${message.guild.id}`) || [];

            const embed = new MessageEmbed()
                .setColor(client.color)
                .setTitle('Ignored Commands')
                .setDescription(ignoredCommands.length ? ignoredCommands.join(', ') : 'No commands are currently ignored.');

            message.channel.send({ embeds: [embed] });
        } else if (option === 'reset') {
            await client.db.set(`ignoredCommands_${message.guild.id}`, []);
            message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('Successfully reset ignored commands.')
                ]
            });
        } else if (option === 'bypass') {
            const subOption = args[1] ? args[1].toLowerCase() : null;
            const target = getUserOrRoleFromMention(message, args[2]);

            if (!subOption) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription('Please provide a valid subcommand (`add`, `remove`, `list`, or `reset`).')
                    ]
                });
            }

            let bypassList = await client.db.get(`bypassList_${message.guild.id}`) || { users: [], roles: [] };

            if (subOption === 'add') {
                if (!target) {
                    return message.channel.send({
                        embeds: [
                            new MessageEmbed()
                                .setColor(client.color)
                                .setDescription('Please provide a valid user or role.')
                        ]
                    });
                }

                const id = target.id;
                const isRole = target instanceof message.guild.roles.cache.first().constructor;

                if ((isRole && bypassList.roles.includes(id)) || (!isRole && bypassList.users.includes(id))) {
                    return message.channel.send({
                        embeds: [
                            new MessageEmbed()
                                .setColor(client.color)
                                .setDescription(`This ${isRole ? 'role' : 'user'} is already in the bypass list.`)
                        ]
                    });
                }

                if (isRole) {
                    bypassList.roles.push(id);
                } else {
                    bypassList.users.push(id);
                }

                await client.db.set(`bypassList_${message.guild.id}`, bypassList);

                message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`Successfully added ${target} to the bypass list.`)
                    ]
                });
            } else if (subOption === 'remove') {
                if (!target) {
                    return message.channel.send({
                        embeds: [
                            new MessageEmbed()
                                .setColor(client.color)
                                .setDescription('Please provide a valid user or role.')
                        ]
                    });
                }

                const id = target.id;
                const isRole = target instanceof message.guild.roles.cache.first().constructor;

                if ((isRole && !bypassList.roles.includes(id)) || (!isRole && !bypassList.users.includes(id))) {
                    return message.channel.send({
                        embeds: [
                            new MessageEmbed()
                                .setColor(client.color)
                                .setDescription(`This ${isRole ? 'role' : 'user'} is not in the bypass list.`)
                        ]
                    });
                }

                if (isRole) {
                    bypassList.roles = bypassList.roles.filter(roleId => roleId !== id);
                } else {
                    bypassList.users = bypassList.users.filter(userId => userId !== id);
                }

                await client.db.set(`bypassList_${message.guild.id}`, bypassList);

                message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`Successfully removed ${target} from the bypass list.`)
                    ]
                });
            } else if (subOption === 'list') {
                const bypassList = await client.db.get(`bypassList_${message.guild.id}`) || { users: [], roles: [] };

                const userEntries = bypassList.users.map(id => {
                    const member = message.guild.members.cache.get(id);
                    return member ? member.toString() : `<@${id}>`;
                });

                const roleEntries = bypassList.roles.map(id => {
                    const role = message.guild.roles.cache.get(id);
                    return role ? role.toString() : `<@&${id}>`;
                });

                const embed = new MessageEmbed()
                    .setColor(client.color)
                    .setTitle('Bypass List');

                if (userEntries.length) {
                    embed.addField('Bypassed Users', userEntries.join(', '), false);
                }

                if (roleEntries.length) {
                    embed.addField('Bypassed Roles', roleEntries.join(', '), false);
                }

                if (!userEntries.length && !roleEntries.length) {
                    embed.setDescription('No users or roles are currently bypassed.');
                }

                message.channel.send({ embeds: [embed] });
            } else if (subOption === 'reset') {
                await client.db.set(`bypassList_${message.guild.id}`, { users: [], roles: [] });
                message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription('Successfully reset the bypass list.')
                    ]
                });
            }
        }
    }
};

function getUserOrRoleFromMention(message, mention) {
    if (!mention) return null;

    const matches = mention.match(/^<@&?(\d+)>$/);
    if (!matches) return null;

    const id = matches[1];
    return message.guild.roles.cache.get(id) || message.guild.members.cache.get(id);
}