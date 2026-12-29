const { MessageEmbed, MessageActionRow, MessageButton, MessageSelectMenu, Modal, TextInputComponent, Permissions } = require('discord.js');

module.exports = {
    name: 'ticketsetup',
    description: 'Sets up the ticket panel for the server.',
    category: 'ticket',
    run: async (client, message, args) => {
        if (!message.member.permissions.has(Permissions.FLAGS.ADMINISTRATOR)) {
            return message.channel.send({
                embeds: [new MessageEmbed().setColor('RED').setDescription('<:matrixx_cross:1303862206999298138> | Only server administrators can use this command.')],
            });
        }

        // Get channel
        const channelMention = args[0];
        const channelId = channelMention?.replace(/[<#>]/g, '');
        const channel = message.guild.channels.cache.get(channelId);

        if (!channel || channel.type !== 'GUILD_TEXT') {
            return message.channel.send({
                embeds: [new MessageEmbed().setColor('RED').setDescription('<:matrixx_cross:1303862206999298138> | Please mention a valid text channel.')],
            });
        }

        // Ensure a ticket category exists
        let ticketCategory = message.guild.channels.cache.find(
            (ch) => ch.name === 'Matrix Ticket' && ch.type === 'GUILD_CATEGORY'
        );

        if (!ticketCategory) {
            ticketCategory = await message.guild.channels.create('Matrix Ticket', {
                type: 'GUILD_CATEGORY',
                permissionOverwrites: [{ id: message.guild.id, deny: [Permissions.FLAGS.VIEW_CHANNEL] }],
            });
        }

        // Ensure a Ticket Manager role exists
        let ticketManagerRole = message.guild.roles.cache.find(role => role.name === 'Ticket Manager');
        if (!ticketManagerRole) {
            ticketManagerRole = await message.guild.roles.create({
                name: 'Ticket Manager',
                color: 'BLUE',
                permissions: []
            });
        }

        // Ticket panel embed
        const ticketPanelEmbed = new MessageEmbed()
            .setTitle('Matrix Ticket Panel')
            .setDescription('Click the button below to create a ticket. You will be prompted to provide a reason.')
            .setColor('BLACK')
            .setThumbnail(client.user.displayAvatarURL());

        const ticketPanelButton = new MessageActionRow().addComponents(
            new MessageButton()
                .setCustomId('create_ticket')
                .setLabel('Create Ticket')
                .setStyle('PRIMARY')
        );

        await channel.send({
            embeds: [ticketPanelEmbed],
            components: [ticketPanelButton],
        });

        message.channel.send({
            embeds: [new MessageEmbed().setColor('GREEN').setDescription(`<:matrixx_tick:1303862364956921899> | Ticket system setup complete in ${channel}.`)],
        });

        // Interaction event for ticket creation
        client.on('interactionCreate', async (interaction) => {
            if (!interaction.isButton()) return;
            if (interaction.customId !== 'create_ticket') return;

            // Create a modal for reason input
            const modal = new Modal()
                .setCustomId('ticket_reason_modal')
                .setTitle('Ticket Creation')
                .addComponents(
                    new MessageActionRow().addComponents(
                        new TextInputComponent()
                            .setCustomId('ticket_reason')
                            .setLabel('Reason for creating this ticket')
                            .setStyle('PARAGRAPH')
                            .setRequired(true)
                    )
                );
            
            await interaction.showModal(modal);
        });
    },
};
