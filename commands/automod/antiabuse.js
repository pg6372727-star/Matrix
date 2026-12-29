const { MessageEmbed } = require('discord.js');

let enable = `<:matrixx_tick:1303862364956921899>`;
let disable = `<:matrixx_cross:1303862206999298138>`;
let protect = `<:Ishh:1292438586263863316> `;

module.exports = {
    name: 'antiabuse',
    aliases: [],
    cooldown: 5,
    category: 'automod',
    subcommand: ['enable', 'disable', 'punishment', 'words'],

    run: async (client, message, args) => {
        const embed = new MessageEmbed().setColor(client.color);

        if (message.guild.memberCount < 30) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `${client.emoji.cross} | Your Server Doesn't Meet My 30 Member Criteria`
                    )
                ]
            });
        }

        if (!message.member.permissions.has('ADMINISTRATOR')) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `${client.emoji.cross} | You must have \`Administrator\` permissions to use this command.`
                    )
                ]
            });
        }

        if (!message.guild.me.permissions.has('MANAGE_GUILD')) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `${client.emoji.cross} | I don't have \`Manage Server\` permissions to execute this command.`
                    )
                ]
            });
        }

        const prefix = message.guild.prefix || '&';
        const option = args[0];
        const isActivatedAlready =
            (await client.db.get(`antiabuse_${message.guild.id}`)) ?? null;

        const antiabuseEmbed = new MessageEmbed()
            .setThumbnail(client.user.avatarURL({ dynamic: true }))
            .setColor(client.color)
            .setTitle('__**AntiAbuse**__')
            .setDescription(
                "Protect your server from abusive language! Our system detects and takes action against abusive messages to keep your community safe."
            )
            .addField(
                '__**AntiAbuse Enable**__',
                `To Enable AntiAbuse, use \`${prefix}antiabuse enable\``
            )
            .addField(
                '__**AntiAbuse Disable**__',
                `To Disable AntiAbuse, use \`${prefix}antiabuse disable\``
            )
            .addField(
                '__**AntiAbuse punishment**__',
                'Configure the punishment for users using abusive language.'
            )
            .addField(
                '__**Abusive Words**__',
                `To add/remove words, use \`${prefix}antiabuse words <add|remove> <word>\``
            )
            .addField(
                '__**List Abusive Words**__',
                `To list abusive words, use \`${prefix}antiabuse words list\``
            )
            .addField(
                '__**AutoConfig Abusive Words**__',
                `To enable/disable pre-saved abusive words, use \`${prefix}antiabuse words autoconfig <enable|disable>\``
            )
            .addField(
                'Options',
                '`ban` - Ban users, `kick` - Kick users, `mute` - Mute users'
            )
            .setTimestamp()
            .setFooter(client.user.username, client.user.displayAvatarURL());

        switch (option) {
            case undefined:
                return message.channel.send({ embeds: [antiabuseEmbed] });

            case 'enable':
                if (!isActivatedAlready) {
                    await client.db.set(`antiabuse_${message.guild.id}`, true);
                    await client.db.set(`antiabusep_${message.guild.id}`, {
                        data: 'mute'
                    });

                    const enableEmbed = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('AntiAbuse Enabled')
                        .setDescription(
                            '**Congratulations! AntiAbuse has been successfully enabled on your server.**'
                        )
                        .addField(
                            'Enhanced Protection',
                            'Enjoy enhanced protection against abusive language!'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    return message.channel.send({ embeds: [enableEmbed] });
                } else {
                    const alreadyEnabledEmbed = new MessageEmbed()
                        .setTitle(
                            `AntiAbuse Settings for ${message.guild.name} ${protect}`
                        )
                        .setColor(client.color)
                        .setDescription(
                            '**AntiAbuse is already enabled on your server.**'
                        )
                        .addField(
                            'Current Status',
                            `AntiAbuse is already enabled on your server.\n\nCurrent Status: ${enable}`
                        )
                        .addField(
                            'To Disable',
                            `To disable AntiAbuse, use \`${prefix}antiabuse disable\``
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    return message.channel.send({ embeds: [alreadyEnabledEmbed] });
                }

            case 'disable':
                if (isActivatedAlready) {
                    await client.db.set(`antiabuse_${message.guild.id}`, false);
                    await client.db.set(`antiabusep_${message.guild.id}`, {
                        data: null
                    });

                    const disableEmbed = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('AntiAbuse Disabled')
                        .setDescription(
                            '**AntiAbuse has been successfully disabled on your server.**'
                        )
                        .addField(
                            'Impact',
                            'Your server will no longer be protected against abusive language.'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    return message.channel.send({ embeds: [disableEmbed] });
                } else {
                    const alreadyDisabledEmbed = new MessageEmbed()
                        .setTitle(
                            `AntiAbuse Settings for ${message.guild.name} ${protect}`
                        )
                        .setColor(client.color)
                        .setDescription(`**AntiAbuse Status**`)
                        .addField(
                            'Current Status',
                            `AntiAbuse is currently disabled on your server.\n\nCurrent Status: ${disable}`
                        )
                        .addField(
                            'To Enable',
                            `To enable AntiAbuse, use \`${prefix}antiabuse enable\``
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    return message.channel.send({ embeds: [alreadyDisabledEmbed] });
                }

            case 'punishment':
                const punishment = args[1];
                if (!['ban', 'kick', 'mute'].includes(punishment)) {
                    const invalidPunishmentEmbed = new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('**Invalid Punishment**')
                        .addField('Valid Options', '`ban`, `kick`, `mute`')
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    return message.channel.send({ embeds: [invalidPunishmentEmbed] });
                }

                await client.db.set(`antiabusep_${message.guild.id}`, {
                    data: punishment
                });

                const punishmentEmbed = new MessageEmbed()
                    .setColor(client.color)
                    .setTitle('Punishment Configured')
                    .setDescription(
                        `The punishment has been successfully configured to **${punishment}**.`
                    )
                    .setTimestamp()
                    .setFooter(
                        client.user.username,
                        client.user.displayAvatarURL()
                    );

                return message.channel.send({ embeds: [punishmentEmbed] });

                case 'words':
                    const subOption = args[1]
                    const word = args.slice(2).join(' ').toLowerCase()
                    if (!subOption) {
                        const invalidOptionEmbed = new MessageEmbed()
                            .setColor(client.color)
                            .setAuthor({
                                name: message.author.tag,
                                iconURL: message.author.displayAvatarURL({
                                    dynamic: true
                                })
                            })
                            .setDescription('**Invalid Subcommand**')
                            .addField(
                                'Error',
                                'Please provide a valid subcommand.'
                            )
                            .addField(
                                'Usage',
                                `\`${prefix}antiabuse words <add|remove|list|autoconfig> [word]\``
                            )
                            .setTimestamp()
                            .setFooter(
                                client.user.username,
                                client.user.displayAvatarURL()
                            )
    
                        return message.channel.send({ embeds: [invalidOptionEmbed] })
                    }
    
                    const abusiveWords = (await client.db.get(`abusiveWords_${message.guild.id}`)) || []
    
                    if (subOption === 'add') {
                        if (!word) {
                            const invalidWordEmbed = new MessageEmbed()
                                .setColor(client.color)
                                .setAuthor({
                                    name: message.author.tag,
                                    iconURL: message.author.displayAvatarURL({
                                        dynamic: true
                                    })
                                })
                                .setDescription('**Invalid Arguments**')
                                .addField(
                                    'Error',
                                    'Please provide a word to add.'
                                )
                                .addField(
                                    'Usage',
                                    `\`${prefix}antiabuse words add <word>\``
                                )
                                .setTimestamp()
                                .setFooter(
                                    client.user.username,
                                    client.user.displayAvatarURL()
                                )
    
                            return message.channel.send({ embeds: [invalidWordEmbed] })
                        }
    
                        if (abusiveWords.includes(word)) {
                            const alreadyAddedEmbed = new MessageEmbed()
                                .setColor(client.color)
                                .setDescription(`**The word "${word}" is already in the list of abusive words.**`)
                                .setTimestamp()
                                .setFooter(
                                    client.user.username,
                                    client.user.displayAvatarURL()
                                )
    
                            return message.channel.send({ embeds: [alreadyAddedEmbed] })
                        }
    
                        abusiveWords.push(word)
                        await client.db.set(`abusiveWords_${message.guild.id}`, abusiveWords)
    
                        const addedWordEmbed = new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`**The word "${word}" has been added to the list of abusive words.**`)
                            .setTimestamp()
                            .setFooter(
                                client.user.username,
                                client.user.displayAvatarURL()
                            )
    
                        await message.channel.send({ embeds: [addedWordEmbed] })
                    } else if (subOption === 'remove') {
                        if (!word) {
                            const invalidWordEmbed = new MessageEmbed()
                                .setColor(client.color)
                                .setAuthor({
                                    name: message.author.tag,
                                    iconURL: message.author.displayAvatarURL({
                                        dynamic: true
                                    })
                                })
                                .setDescription('**Invalid Arguments**')
                                .addField(
                                    'Error',
                                    'Please provide a word to remove.'
                                )
                                .addField(
                                    'Usage',
                                    `\`${prefix}antiabuse words remove <word>\``
                                )
                                .setTimestamp()
                                .setFooter(
                                    client.user.username,
                                    client.user.displayAvatarURL()
                                )
    
                            return message.channel.send({ embeds: [invalidWordEmbed] })
                        }
    
                        if (!abusiveWords.includes(word)) {
                            const notInListEmbed = new MessageEmbed()
                                .setColor(client.color)
                                .setDescription(`**The word "${word}" is not in the list of abusive words.**`)
                                .setTimestamp()
                                .setFooter(
                                    client.user.username,
                                    client.user.displayAvatarURL()
                                )
    
                            return message.channel.send({ embeds: [notInListEmbed] })
                        }
    
                        const updatedWords = abusiveWords.filter(w => w !== word)
                        await client.db.set(`abusiveWords_${message.guild.id}`, updatedWords)
    
                        const removedWordEmbed = new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`**The word "${word}" has been removed from the list of abusive words.**`)
                            .setTimestamp()
                            .setFooter(
                                client.user.username,
                                client.user.displayAvatarURL()
                            )
    
                        await message.channel.send({ embeds: [removedWordEmbed] })
                    } else if (subOption === 'list') {
                        const listEmbed = new MessageEmbed()
                            .setColor(client.color)
                            .setTitle('List of Abusive Words')
                            .setDescription(abusiveWords.length ? abusiveWords.join(', ') : 'No abusive words found.')
                            .setTimestamp()
                            .setFooter(
                                client.user.username,
                                client.user.displayAvatarURL()
                            )
    
                        await message.channel.send({ embeds: [listEmbed] })
                    } else if (subOption === 'autoconfig') {
                        const autoConfigOption = args[2]
                        if (!autoConfigOption || !['enable', 'disable'].includes(autoConfigOption)) {
                            const invalidAutoConfigEmbed = new MessageEmbed()
                                .setColor(client.color)
                                .setAuthor({
                                    name: message.author.tag,
                                    iconURL: message.author.displayAvatarURL({
                                        dynamic: true
                                    })
                                })
                                .setDescription('**Invalid Subcommand**')
                                .addField(
                                    'Error',
                                    'Please provide a valid subcommand.'
                                )
                                .addField(
                                    'Usage',
                                    `\`${prefix}antiabuse words autoconfig <enable|disable>\``
                                )
                                .setTimestamp()
                                .setFooter(
                                    client.user.username,
                                    client.user.displayAvatarURL()
                                )
    
                            return message.channel.send({ embeds: [invalidAutoConfigEmbed] })
                        }
    
                        if (autoConfigOption === 'enable') {
                            await client.db.set(`autoConfigAbusiveWords_${message.guild.id}`, true)
    
                            const enabledAutoConfigEmbed = new MessageEmbed()
                                .setColor(client.color)
                                .setDescription('**AutoConfig for abusive words has been enabled.**')
                                .setTimestamp()
                                .setFooter(
                                    client.user.username,
                                    client.user.displayAvatarURL()
                                )
    
                            await message.channel.send({ embeds: [enabledAutoConfigEmbed] })
                        } else if (autoConfigOption === 'disable') {
                            await client.db.set(`autoConfigAbusiveWords_${message.guild.id}`, false)
    
                            const disabledAutoConfigEmbed = new MessageEmbed()
                                .setColor(client.color)
                                .setDescription('**AutoConfig for abusive words has been disabled.**')
                                .setTimestamp()
                                .setFooter(
                                    client.user.username,
                                    client.user.displayAvatarURL()
                                )
    
                            await message.channel.send({ embeds: [disabledAutoConfigEmbed] })
                        }
                    } else {
                        const invalidOptionEmbed = new MessageEmbed()
                            .setColor(client.color)
                            .setAuthor({
                                name: message.author.tag,
                                iconURL: message.author.displayAvatarURL({
                                    dynamic: true
                                })
                            })
                            .setDescription('**Invalid Subcommand**')
                            .addField(
                                'Error',
                                'Please provide a valid subcommand.'
                            )
                            .addField(
                                'Usage',
                                `\`${prefix}antiabuse words <add|remove|list|autoconfig> [word]\``
                            )
                            .setTimestamp()
                            .setFooter(
                                client.user.username,
                                client.user.displayAvatarURL()
                            )
    
                        await message.channel.send({ embeds: [invalidOptionEmbed] })
                    }
                    break
    
                default:
                    const unknownOptionEmbed = new MessageEmbed()
                        .setColor(client.color)
                        .setAuthor({
                            name: message.author.tag,
                            iconURL: message.author.displayAvatarURL({
                                dynamic: true
                            })
                        })
                        .setDescription('**Unknown Subcommand**')
                        .addField(
                            'Error',
                            'Please provide a valid subcommand.'
                        )
                        .addField(
                            'Available Subcommands',
                            '`enable`, `disable`, `punishment`, `words`'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        )
    
                    await message.channel.send({ embeds: [unknownOptionEmbed] })
            }
        }
    }