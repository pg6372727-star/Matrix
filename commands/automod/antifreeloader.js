







const { MessageEmbed } = require('discord.js');

let enable = `<:matrixx_cross:1303862206999298138><:matrixx_tick:1303862364956921899>`;
let disable = `<:Matrix_Dyes:1247838565455364130><:Matrix_Eno:1247838629150326794>`;
let protect = `Protected`;

module.exports = {
    name: 'antifreeloader',
    aliases: [],
    cooldown: 5,
    category: 'automod',
    subcommand: ['enable', 'disable', 'punishment', 'days'],

    run: async (client, message, args) => {
        const embed = new MessageEmbed().setColor(client.color);

        if (message.guild.memberCount < 30) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(
                            `${client.emoji.cross} | Your Server Doesn't Meet My 30 Member Criteria`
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
                            `${client.emoji.cross} | You must have \`Administrator\` permissions to use this command.`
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
                            `${client.emoji.cross} | I don't have \`Manage Server\` permissions to execute this command.`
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
            });
        }

        let prefix = message.guild.prefix || '&'; // Correct way to define default prefix

        const option = args[0];
        const isActivatedAlready =
            (await client.db.get(`antifreeloader_${message.guild.id}`)) ?? null;

        const antifreeloader = new MessageEmbed()
            .setThumbnail(client.user.avatarURL({ dynamic: true }))
            .setColor(client.color)
            .setTitle('__**Antifreeloader**__')
            .setDescription(
                'Prevent freeloaders and ensure active participation in your server with Antifreeloader! Our advanced algorithms swiftly detect and handle freeloading behavior, ensuring an engaging and interactive environment for your community.'
            )
            .addField(
                '__**Antifreeloader Enable**__',
                `To Enable Antifreeloader, use \`${prefix}antifreeloader enable\``
            )
            .addField(
                '__**Antifreeloader Disable**__',
                `To Disable Antifreeloader, use \`${prefix}antifreeloader disable\``
            )
            .addField(
                '__**Antifreeloader Punishment**__',
                'Configure the punishment for freeloaders.'
            )
            .addField(
                'Options',
                '`ban` - Permanently ban freeloaders, `tempban` - Temporarily ban freeloaders for 15 days'
            )
            .addField(
                '__**Antifreeloader Days**__',
                `To set the days limit for antifreeloader, use \`${prefix}antifreeloader days <number of days>\``
            )
            .setTimestamp()
            .setFooter(client.user.username, client.user.displayAvatarURL());

        switch (option) {
            case undefined:
                message.channel.send({ embeds: [antifreeloader] });
                break;

            case 'enable':
                if (!isActivatedAlready) {
                    await client.db.set(`antifreeloader_${message.guild.id}`, true);
                    await client.db.set(`antifreeloaderlimit_${message.guild.id}`, 3); // Default to 3 days
                    await client.db.set(`antifreeloaderp_${message.guild.id}`, {
                        data: 'tempban'
                    });

                    const antifreeloaderEnableMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('Antifreeloader Enabled')
                        .setDescription(
                            '**Congratulations! Antifreeloader has been successfully enabled on your server.**'
                        )
                        .addField(
                            'Enhanced Protection',
                            'Enjoy enhanced protection against freeloaders!'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );

                    await message.channel.send({
                        embeds: [antifreeloaderEnableMessage]
                    });
                } else {
                    const antifreeloaderSettingsEmbed = new MessageEmbed()
                        .setTitle(
                            `Antifreeloader Settings for ${message.guild.name} ${protect}`
                        )
                        .setColor(client.color)
                        .setDescription(`**Antifreeloader Status**`)
                        .addField(
                            'Current Status',
                            `Antifreeloader is already enabled on your server.\n\nCurrent Status: ${enable}`
                        )
                        .addField(
                            'To Disable',
                            `To disable Antifreeloader, use \`${prefix}antifreeloader disable\``
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );
                    await message.channel.send({
                        embeds: [antifreeloaderSettingsEmbed]
                    });
                }
                break;

            case 'disable':
                if (isActivatedAlready) {
                    await client.db.set(`antifreeloader_${message.guild.id}`, false);
                    await client.db.set(`antifreeloaderp_${message.guild.id}`, {
                        data: null
                    });
                    const embedMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('**Antifreeloader Disabled**')
                        .addField(
                            'Status',
                            'Antifreeloader has been successfully disabled on your server.'
                        )
                        .addField(
                            'Impact',
                            'Your server will no longer be protected against freeloaders.'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );
                    return message.channel.send({ embeds: [embedMessage] });
                } else {
                    const embedMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`**Antifreeloader Status**`)
                        .addField(
                            'Current Status',
                            `Antifreeloader is already disabled on your server.\n\nCurrent Status: ${disable}`
                        )
                        .addField(
                            'To Enable',
                            `To enable Antifreeloader, use \`${prefix}antifreeloader enable\``
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );
                    return message.channel.send({ embeds: [embedMessage] });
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
                        .setDescription(
                            '**Error:** Please provide valid punishment arguments.'
                        )
                        .addField(
                            'Valid Punishments',
                            'Valid options are: `ban`, `tempban`.'
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );
                    return message.channel.send({ embeds: [embedMessage] });
                }
                if (punishment === 'ban') {
                    await client.db.set(`antifreeloaderp_${message.guild.id}`, {
                        data: 'ban'
                    });
                    const embedMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('Anti-Freeloader Punishment Configured')
                        .setDescription(
                            'The anti-freeloader punishment has been successfully configured.'
                        )
                        .addField('Punishment Type', 'Permanent Ban')
                        .addField(
                            'Action Taken',
                            'Any user caught freeloading will be permanently banned.'
                        )
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );
                    await message.channel.send({ embeds: [embedMessage] });
                }
                if (punishment === 'tempban') {
                    await client.db.set(`antifreeloaderp_${message.guild.id}`, {
                        data: 'tempban'
                    });
                    const embedMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('Anti-Freeloader Punishment Configured')
                        .setDescription(
                            'The anti-freeloader punishment has been successfully configured.'
                        )
                        .addField('Punishment Type', 'Temporary Ban')
                        .addField(
                            'Action Taken',
                            'Any user caught freeloading will be banned for 15 days.'
                        )
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );
                    await message.channel.send({ embeds: [embedMessage] });
                }
                break;

            case 'days':
                let days = parseInt(args[1]);
                if (!days || days < 1) {
                    const embedMessage = new MessageEmbed()
                        .setColor(client.color)
                        .setAuthor({
                            name: message.author.tag,
                            iconURL: message.author.displayAvatarURL({
                                dynamic: true
                            })
                        })
                        .setDescription(
                            '**Error:** Please provide a valid number of days.'
                        )
                        .addField(
                            'Usage',
                            `\`${prefix}antifreeloader days <number of days>\``
                        )
                        .setTimestamp()
                        .setFooter(
                            client.user.username,
                            client.user.displayAvatarURL()
                        );
                    return message.channel.send({ embeds: [embedMessage] });
                }
                await client.db.set(`antifreeloaderlimit_${message.guild.id}`, days);
                const embedMessage = new MessageEmbed()
                    .setColor(client.color)
                    .setTitle('Antifreeloader Days Configured')
                    .setDescription(
                        'The number of days for antifreeloader has been successfully configured.'
                    )
                    .addField('Days Set', `${days} days`)
                    .setFooter(
                        client.user.username,
                        client.user.displayAvatarURL()
                    );
                await message.channel.send({ embeds: [embedMessage] });
                break;

            default:
                const defaultMessage = new MessageEmbed()
                    .setColor(client.color)
                    .setTitle('Invalid Subcommand')
                    .setDescription(
                        'Please provide a valid subcommand. Available subcommands are: `enable`, `disable`, `punishment`, `days`.'
                    )
                    .addField(
                        '__**Usage**__',
                        `Use \`${prefix}antifreeloader <subcommand>\` to manage the antifreeloader settings.`
                    )
                    .setTimestamp()
                    .setFooter(
                        client.user.username,
                        client.user.displayAvatarURL()
                    );
                await message.channel.send({ embeds: [defaultMessage] });
                break;
        }
    }
};