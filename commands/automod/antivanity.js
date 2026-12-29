const { MessageEmbed } = require('discord.js');
const wait = require('wait');

module.exports = {
    name: 'antivanity',
    aliases: [],
    cooldown: 5,
    category: 'automod',
    subcommand: ['enable', 'disable', 'punishment', 'bypass'],

    run: async (client, message, args) => {
        const embed = new MessageEmbed().setColor(client.color);
        if (message.guild.memberCount < 30) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            'Your Server Doesn\'t Meet My 30 Member Criteria'
                        )
                ]
            });
        }

        let own = message.author.id == message.guild.ownerId;
        if (!message.member.permissions.has('ADMINISTRATOR')) {
            return message.channel.send({
                embeds: [
                    embed
                        .setColor(client.color)
                        .setDescription(
                            'You must have `Administrator` permissions to use this command.'
                        )
                ]
            });
        }
        if (!message.guild.me.permissions.has('MANAGE_GUILD')) {
            return message.channel.send({
                embeds: [
                    embed
                        .setColor(client.color)
                        .setDescription(
                            'I don\'t have `Manage Server` permissions to execute this command.'
                        )
                ]
            });
        }
        if (
            !own &&
            message.member.roles.highest.position <=
                message.guild.me.roles.highest.position
        ) {
            return message.channel.send({
                embeds: [
                    embed
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | You must have a higher role than me to use this command.`
                        )
                ]
            })
        }

        let prefix = message.guild.prefix || '&';

        const option = args[0];
        const isActivatedAlready =
            (await client.db.get(`antivanity_${message.guild.id}`)) ?? null;

        const antivanity = new MessageEmbed()
            .setThumbnail(client.user.avatarURL({ dynamic: true }))
            .setColor(client.color)
            .setTitle('__**Antivanity**__')
            .setDescription(
                "Enhance your server's protection with Antivanity! Our advanced algorithms swiftly identify suspicious changes to the vanity URL and take immediate action against them, safeguarding your community from potential threats."
            )
            .addField(
                '__**Antivanity Enable**__',
                `To Enable Antivanity, use \`${prefix}antivanity enable\``
            )
            .addField(
                '__**Antivanity Disable**__',
                `To Disable Antivanity, use \`${prefix}antivanity disable\``
            )
            .addField(
                '__**Antivanity Punishment**__',
                'Configure the punishment for users making unauthorized changes to the vanity URL.'
            )
            .addField(
                'Options',
                '`ban` - Ban users, `kick` - Kick users, `mute` - Timeout users'
            )
            .setTimestamp()
            .setFooter(client.user.username, client.user.displayAvatarURL());

        switch (option) {
            case undefined:
                message.channel.send({ embeds: [antivanity] });
                break;

            case 'enable':
                if (!isActivatedAlready) {
                    await client.db.set(`antivanity_${message.guild.id}`, true);
                    await client.db.set(`antivanityp_${message.guild.id}`, {
                        data: 'mute'
                    });

                    const antivanityEnableMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('Antivanity Enabled')
                        .setDescription(
                            '**Congratulations! Antivanity has been successfully enabled on your server.**'
                        )
                        .addField(
                            'Enhanced Protection',
                            'Enjoy enhanced protection against unauthorized vanity URL changes!'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    await message.channel.send({
                        embeds: [antivanityEnableMessage]
                    });
                } else {
                    const antivanitySettingsEmbed = new MessageEmbed()
                        .setTitle(
                            `Antivanity Settings for ${message.guild.name}`
                        )
                        .setColor(client.color)
                        .setDescription(
                            '**Antivanity is already enabled on your server.**'
                        )
                        .addField(
                            'Current Status',
                            `Antivanity is already enabled on your server.\n\nCurrent Status: Enabled`
                        )
                        .addField(
                            'To Disable',
                            `To disable Antivanity, use \`${prefix}antivanity disable\``
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );
                    await message.channel.send({
                        embeds: [antivanitySettingsEmbed]
                    });
                }

                break;

            case 'disable':
                if (isActivatedAlready) {
                    await client.db.set(`antivanity_${message.guild.id}`, false);
                    await client.db.set(`antivanityp_${message.guild.id}`, {
                        data: null
                    });
                    const antivanityDisableMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('Antivanity Disabled')
                        .setDescription(
                            '**Antivanity has been successfully disabled on your server.**'
                        )
                        .addField(
                            'Impact',
                            'Your server will no longer be protected against unauthorized vanity URL changes.'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    await message.channel.send({
                        embeds: [antivanityDisableMessage]
                    });
                } else {
                    const antivanitySettingsEmbed = new MessageEmbed()
                        .setTitle(
                            `Antivanity Settings for ${message.guild.name} `
                        )
                        .setColor(client.color)
                        .setDescription(`**Antivanity Status**`)
                        .addField(
                            'Current Status',
                            `Antivanity is currently disabled on your server.\n\nCurrent Status: __Disabled__`
                        )
                        .addField(
                            'To Enable',
                            `To enable Antivanity, use \`${prefix}antivanity enable\``
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );
                    await message.channel.send({
                        embeds: [antivanitySettingsEmbed]
                    });
                }
                break;

            case 'punishment':
                let punishment = args[1];
                if (!punishment) {
                    const embedMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setAuthor({
                            name: message.author.tag,
                            iconURL: message.author.displayAvatarURL({
                                dynamic: true
                            })
                        })
                        .setDescription('**Invalid Punishment**')
                        .addField(
                            'Error',
                            'Please provide valid punishment arguments.'
                        )
                        .addField('Valid Options', '`ban`, `kick`, `mute`')
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    return message.channel.send({ embeds: [embedMessage] });
                }
                if (punishment === 'ban') {
                    await client.db.set(`antivanityp_${message.guild.id}`, {
                        data: 'ban'
                    });
                    const embedMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('Punishment Configured')
                        .setDescription(
                            'The punishment has been successfully configured.'
                        )
                        .addField('Punishment Type', 'Ban')
                        .addField(
                            'Action Taken',
                            'Any user violating the rules will be banned from the server.'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );
                    await message.channel.send({ embeds: [embedMessage] });
                }
                if (punishment === 'kick') {
                    await client.db.set(`antivanityp_${message.guild.id}`, {
                        data: 'kick'
                    });
                    const embedMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('Punishment Configured')
                        .setDescription(
                            'The punishment has been successfully configured.'
                        )
                        .addField('Punishment Type', 'Kick')
                        .addField(
                            'Action Taken',
                            'Any user violating the rules will be kicked from the server.'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    await message.channel.send({ embeds: [embedMessage] });
                }
                if (punishment === 'mute') {
                    await client.db.set(`antivanityp_${message.guild.id}`, {
                        data: 'mute'
                    });
                    const embedMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('Antivanity Punishment Configured')
                        .setDescription(
                            'The antivanity punishment has been successfully configured.'
                        )
                        .addField('Punishment Type', 'Mute (Timeout)')
                        .addField(
                            'Action Taken',
                            'Any user caught changing the vanity URL will be timed out.'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    await message.channel.send({ embeds: [embedMessage] });
                }
                break;

            case 'bypass':
                let bypassAction = args[1];
                let bypassTarget = args[2];
                let bypassList = await client.db.get(`antivanity_bypass_${message.guild.id}`) || { users: [], roles: [] };

                // Declare these variables outside the switch block
                let targetUser;
                let targetRole;

                switch (bypassAction) {
                    case 'add':
                        if (!bypassTarget) {
                            return message.channel.send({
                                embeds: [
                                    embed
                                        .setColor(client.color)
                                        .setDescription('Please specify a user or role to bypass.')
                                ]
                            });
                        }

                        targetUser = message.mentions.users.first() || message.guild.members.cache.get(bypassTarget);
                        targetRole = message.mentions.roles.first() || message.guild.roles.cache.get(bypassTarget);

                        if (targetUser) {
                            if (!bypassList.users.includes(targetUser.id)) {
                                bypassList.users.push(targetUser.id);
                                await client.db.set(`antivanity_bypass_${message.guild.id}`, bypassList);
                                return message.channel.send({
                                    embeds: [
                                        embed
                                            .setColor(client.color)
                                            .setDescription(`${targetUser.tag} has been added to the bypass list.`)
                                    ]
                                });
                            } else {
                                return message.channel.send({
                                    embeds: [
                                        embed
                                            .setColor(client.color)
                                            .setDescription(`${targetUser.tag} is already in the bypass list.`)
                                    ]
                                });
                            }
                        }

                        if (targetRole) {
                            if (!bypassList.roles.includes(targetRole.id)) {
                                bypassList.roles.push(targetRole.id);
                                await client.db.set(`antivanity_bypass_${message.guild.id}`, bypassList);
                                return message.channel.send({
                                    embeds: [
                                        embed
                                            .setColor(client.color)
                                            .setDescription(`${targetRole.name} has been added to the bypass list.`)
                                    ]
                                });
                            } else {
                                return message.channel.send({
                                    embeds: [
                                        embed
                                            .setColor(client.color)
                                            .setDescription(`${targetRole.name} is already in the bypass list.`)
                                    ]
                                });
                            }
                        }

                        return message.channel.send({
                            embeds: [
                                embed
                                    .setColor(client.color)
                                    .setDescription('Invalid user or role specified.')
                            ]
                        });

                    case 'remove':
                        if (!bypassTarget) {
                            return message.channel.send({
                                embeds: [
                                    embed
                                        .setColor(client.color)
                                        .setDescription('Please specify a user or role to remove from the bypass list.')
                                ]
                            });
                        }

                        targetUser = message.mentions.users.first() || message.guild.members.cache.get(bypassTarget);
                        targetRole = message.mentions.roles.first() || message.guild.roles.cache.get(bypassTarget);

                        if (targetUser) {
                            if (bypassList.users.includes(targetUser.id)) {
                                bypassList.users = bypassList.users.filter(id => id !== targetUser.id);
                                await client.db.set(`antivanity_bypass_${message.guild.id}`, bypassList);
                                return message.channel.send({
                                    embeds: [
                                        embed
                                            .setColor(client.color)
                                            .setDescription(`${targetUser.tag} has been removed from the bypass list.`)
                                    ]
                                });
                            } else {
                                return message.channel.send({
                                    embeds: [
                                        embed
                                            .setColor(client.color)
                                            .setDescription(`${targetUser.tag} is not in the bypass list.`)
                                    ]
                                });
                            }
                        }

                        if (targetRole) {
                            if (bypassList.roles.includes(targetRole.id)) {
                                bypassList.roles = bypassList.roles.filter(id => id !== targetRole.id);
                                await client.db.set(`antivanity_bypass_${message.guild.id}`, bypassList);
                                return message.channel.send({
                                    embeds: [
                                        embed
                                            .setColor(client.color)
                                            .setDescription(`${targetRole.name} has been removed from the bypass list.`)
                                    ]
                                });
                            } else {
                                return message.channel.send({
                                    embeds: [
                                        embed
                                            .setColor(client.color)
                                            .setDescription(`${targetRole.name} is not in the bypass list.`)
                                    ]
                                });
                            }
                        }

                        return message.channel.send({
                            embeds: [
                                embed
                                    .setColor(client.color)
                                    .setDescription('Invalid user or role specified.')
                            ]
                        });

                    case 'list':
                        const users = bypassList.users.map(id => `<@${id}>`).join(', ') || 'No users bypassed.';
                        const roles = bypassList.roles.map(id => `<@&${id}>`).join(', ') || 'No roles bypassed.';

                        return message.channel.send({
                            embeds: [
                                embed
                                    .setColor(client.color)
                                    .setTitle('Antivanity Bypass List')
                                    .addField('Users', users)
                                    .addField('Roles', roles)
                            ]
                        });

                    case 'reset':
                        await client.db.set(`antivanity_bypass_${message.guild.id}`, { users: [], roles: [] });
                        return message.channel.send({
                            embeds: [
                                embed
                                    .setColor(client.color)
                                    .setDescription('Antivanity bypass list has been reset.')
                            ]
                        });

                    default:
                        return message.channel.send({
                            embeds: [
                                embed
                                    .setColor(client.color)
                                    .setDescription('Invalid subcommand for bypass. Use `add`, `remove`, `list`, or `reset`.')
                            ]
                        });
                }

            default:
                return message.channel.send({
                    embeds: [
                        embed
                            .setColor(client.color)
                            .setDescription('Invalid subcommand. Use `enable`, `disable`, `punishment`, or `bypass`.')
                    ]
                });
        }
    }
};