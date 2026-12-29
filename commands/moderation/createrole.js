


const { MessageEmbed, MessageActionRow, MessageButton, MessageSelectMenu, Client, Message } = require('discord.js');

module.exports = {
    name: 'createrole',
    aliases: ['cr'],
    category: 'mod',

    /**
     *
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const embed = new MessageEmbed().setColor(client.color);

        if (message.author.id !== client.config.owner) {
            if (!message.member.permissions.has('MANAGE_ROLES')) {
                return message.channel.send({
                    embeds: [
                        embed.setColor(client.color).setDescription(
                            `You must have \`Manage Roles\` permissions to use this command.`
                        ),
                    ],
                });
            }
            if (!message.guild.me.permissions.has('MANAGE_ROLES')) {
                return message.channel.send({
                    embeds: [
                        embed.setColor(client.color).setDescription(
                            `I don't have \`Manage Roles\` permissions to execute this command.`
                        ),
                    ],
                });
            }
        }

        let roleName = args.join(' ');
        if (!roleName) {
            return message.channel.send({
                embeds: [
                    embed.setColor(client.color).setDescription(
                        `Please provide a role name.\n\`${message.guild.prefix}createrole <name>\``
                    ),
                ],
            });
        }

        const roleNameConfirmEmbed = new MessageEmbed()
            .setColor(client.color)
            .setDescription(`Role name \`${roleName}\` confirmed. What should be its color? Please provide a hex code.`);

        message.channel.send({ embeds: [roleNameConfirmEmbed] });

        const filter = response => response.author.id === message.author.id;
        const colorResponse = await message.channel.awaitMessages({ filter, max: 1, time: 60000, errors: ['time'] }).catch(() => null);

        if (!colorResponse) {
            return message.channel.send({
                embeds: [embed.setColor(client.color).setDescription(`Time out! You did not provide a hex code in time.`)],
            });
        }

        const color = colorResponse.first().content;

        const colorConfirmEmbed = new MessageEmbed()
            .setColor(color)
            .setDescription(`Color \`${color}\` confirmed. Do you want to select the permissions manually or use predefined permissions?`);

        const row = new MessageActionRow().addComponents(
            new MessageButton()
                .setCustomId('select_manually')
                .setLabel('Select Manually')
                .setStyle('PRIMARY'),
            new MessageButton()
                .setCustomId('predefined')
                .setLabel('Predefined Permissions')
                .setStyle('SECONDARY')
        );

        const interactionMessage = await message.channel.send({
            embeds: [colorConfirmEmbed],
            components: [row],
        });

        const collector = interactionMessage.createMessageComponentCollector({ componentType: 'BUTTON', time: 60000 });

        collector.on('collect', async interaction => {
            if (interaction.customId === 'select_manually') {
                const permissions = [ 
    { label: 'Administrator', value: 'ADMINISTRATOR'}, 
    { label: 'View Audit Log', value: 'VIEW_AUDIT_LOG' }, 
    { label: 'Manage Server', value: 'MANAGE_GUILD' }, 
    { label: 'Manage Roles', value: 'MANAGE_ROLES' }, 
    { label: 'Manage Channels', value: 'MANAGE_CHANNELS' }, 
    { label: 'Kick Members', value: 'KICK_MEMBERS' }, 
    { label: 'Ban Members', value: 'BAN_MEMBERS' }, 
    { label: 'Create Instant Invite', value: 'CREATE_INSTANT_INVITE' }, 
    { label: 'Change Nickname', value: 'CHANGE_NICKNAME' }, 
    { label: 'Manage Nicknames', value: 'MANAGE_NICKNAMES' }, 
    { label: 'Manage Emojis', value: 'MANAGE_EMOJIS_AND_STICKERS' }, 
    { label: 'Manage Webhooks', value: 'MANAGE_WEBHOOKS' }, 
    { label: 'Read Messages', value: 'VIEW_CHANNEL' }, 
    { label: 'Send Messages', value: 'SEND_MESSAGES' }, 
    { label: 'Send TTS Messages', value: 'SEND_TTS_MESSAGES' }, 
    { label: 'Manage Messages', value: 'MANAGE_MESSAGES' }, 
    { label: 'Embed Links', value: 'EMBED_LINKS' }, 
    { label: 'Attach Files', value: 'ATTACH_FILES' }, 
    { label: 'Read Message History', value: 'READ_MESSAGE_HISTORY' }, 
    { label: 'Mention Everyone', value: 'MENTION_EVERYONE' }, 
    { label: 'Use External Emojis', value: 'USE_EXTERNAL_EMOJIS' }, 
    { label: 'Add Reactions', value: 'ADD_REACTIONS' }, 
    { label: 'Connect', value: 'CONNECT' }, 
    { label: 'Speak', value: 'SPEAK' }, 
    { label: 'Stream', value: 'STREAM' }
];

                const menu = new MessageSelectMenu()
                    .setCustomId('permissions_select')
                    .setPlaceholder('Select Permissions')
                    .addOptions(permissions)
                    .setMinValues(1)
                    .setMaxValues(25);
                    

                const row = new MessageActionRow().addComponents(menu);

                await interactionMessage.edit({
                    embeds: [new MessageEmbed().setColor(color).setDescription(`Please select the permissions from the dropdown menu.`)],
                    components: [row],
                });

                collector.stop();
            } else if (interaction.customId === 'predefined') {
                const predefinedPermissions = [
                    { label: 'Administrator', value: 'admin' },
                    { label: 'Moderator', value: 'moderator' },
                    { label: 'Manager', value: 'manager' },
                    { label: 'Member', value: 'member' },
                ];

                const predefinedMenu = new MessageSelectMenu()
                    .setCustomId('predefined_select')
                    .setPlaceholder('Select Predefined Permissions')
                    .addOptions(predefinedPermissions);

                const row = new MessageActionRow().addComponents(predefinedMenu);

                await interactionMessage.edit({
                    embeds: [new MessageEmbed().setColor(color).setDescription(`Please select from the predefined permissions below.`)],
                    components: [row],
                });

                collector.stop();
            }
        });

        const predefinedCollector = interactionMessage.createMessageComponentCollector({ componentType: 'SELECT_MENU', time: 60000 });

        predefinedCollector.on('collect', async interaction => {
            if (interaction.customId === 'permissions_select') {
                const selectedPermissions = interaction.values;

                message.guild.roles.create({
                    name: roleName,
                    color: color,
                    permissions: selectedPermissions,
                    reason: `Role created by ${message.author.tag} (${message.author.id})`,
                }).then(role => {
                    const roleCreateEmbed = new MessageEmbed()
                        .setColor(role.color)
                        .setDescription(`Role \`${role.name}\` created successfully with color \`${role.color}\` and permissions: \`${selectedPermissions.join(', ')}\`.`);

                    message.channel.send({ embeds: [roleCreateEmbed] });
                }).catch(err => {
                    message.channel.send({
                        embeds: [embed.setColor(client.color).setDescription(`An error occurred while creating the role.`)],
                    });
                    console.error(err);
                });

                interactionMessage.edit({ components: [] });
                predefinedCollector.stop();
            } else if (interaction.customId === 'predefined_select') {
                let selectedPredefined = interaction.values[0];
                let predefinedPerms = [];

                switch (selectedPredefined) {
                    case 'admin':
                        predefinedPerms = ['ADMINISTRATOR'];
                        break;
                    case 'moderator':
                        predefinedPerms = [
                            'KICK_MEMBERS',
                            'BAN_MEMBERS',
                            'MANAGE_MESSAGES',
                            'MANAGE_ROLES',
                            'VIEW_AUDIT_LOG'
                        ];
                        break;
                    case 'manager':
                        predefinedPerms = [
                            'MANAGE_GUILD',
                            'MANAGE_ROLES',
                            'MANAGE_CHANNELS',
                            'MANAGE_NICKNAMES',
                            'MANAGE_EMOJIS_AND_STICKERS',
                            'MANAGE_WEBHOOKS'
                        ];
                        break;
                    case 'member':
                        predefinedPerms = [
                            'VIEW_CHANNEL',
                            'SEND_MESSAGES',
                            'READ_MESSAGE_HISTORY'
                        ];
                        break;
                }

                message.guild.roles.create({
                    name: roleName,
                    color: color,
                    permissions: predefinedPerms,
                    reason: `Role created by ${message.author.tag} (${message.author.id})`,
                }).then(role => {
                    const roleCreateEmbed = new MessageEmbed()
                        .setColor(role.color)
                        .setDescription(`Role \`${role.name}\` created successfully with color \`${role.color}\` and predefined permissions: \`${selectedPredefined}\`.`);

                    message.channel.send({ embeds: [roleCreateEmbed] });
}).catch(err => {
                    message.channel.send({
                        embeds: [embed.setColor(client.color).setDescription(`An error occurred while creating the role.`)],
                    });
                    console.error(err);
                });

                interactionMessage.edit({ components: [] });
                predefinedCollector.stop();
            }
        });
    }
};