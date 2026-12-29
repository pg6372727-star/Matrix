const { MessageEmbed, MessageActionRow, MessageButton, MessageSelectMenu } = require('discord.js');

const PAGE_SIZE = 20;
const clean = (value) => String(value || 'other').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'other';
const CATEGORY_LABELS = {
    automod: 'Auto Moderation',
    coustomrole: 'Custom Roles',
    create2join: 'Join to Create',
    dev: 'Developer',
    fun: 'Fun',
    giveway: 'Giveaways',
    information: 'Information & Utility',
    logs: 'Logging',
    moderation: 'Moderation',
    premium: 'Premium',
    ticket: 'Tickets',
    voice: 'Voice',
    welcomer: 'Welcomer'
};

module.exports = {
    name: 'help',
    aliases: ['h'],
    category: 'info',
    premium: false,
    description: 'Browse Kaaju commands by category.',
    run: async (client, message) => {
        const prefix = message.guild?.prefix || '.';
        const allCommands = [...client.commands.values()]
            .filter(command => command && command.name)
            .sort((a, b) => String(a.name).localeCompare(String(b.name)));

        const categoryMap = new Map();
        for (const command of allCommands) {
            // The loader's directory is the canonical category. Legacy command.category
            // values are inconsistent across old modules, so never group by them.
            const key = clean(command.directory || command.category || 'other');
            if (!categoryMap.has(key)) categoryMap.set(key, []);
            categoryMap.get(key).push(command);
        }

        const categories = [...categoryMap.keys()].sort((a, b) => (CATEGORY_LABELS[a] || a).localeCompare(CATEGORY_LABELS[b] || b));
        const options = [
            { label: 'All commands', value: 'all', description: 'Browse every loaded command.' },
            ...categories.slice(0, 24).map(key => ({
                label: (CATEGORY_LABELS[key] || key.replace(/[-_]/g, ' ').replace(/\b\w/g, char => char.toUpperCase())).slice(0, 25),
                value: key.slice(0, 100),
                description: `Browse all ${categoryMap.get(key).length} commands in this category.`.slice(0, 100)
            }))
        ];

        const menu = new MessageSelectMenu()
            .setCustomId('kaaju_help_category')
            .setPlaceholder('Choose a command category')
            .addOptions(options);

        const controls = (page, totalPages, home = false) => new MessageActionRow().addComponents(
            new MessageButton().setCustomId('kaaju_help_prev').setLabel('Previous').setStyle('SECONDARY').setDisabled(home || page <= 0),
            new MessageButton().setCustomId('kaaju_help_next').setLabel('Next').setStyle('SECONDARY').setDisabled(home || page >= totalPages - 1),
            new MessageButton().setCustomId('kaaju_help_home').setLabel('Home').setStyle('PRIMARY').setDisabled(home),
            new MessageButton().setCustomId('kaaju_help_delete').setLabel('Delete').setStyle('DANGER')
        );

        const homeEmbed = new MessageEmbed()
            .setColor(client.color || '#D4AF37')
            .setAuthor({ name: message.author.tag, iconURL: message.author.displayAvatarURL({ dynamic: true }) })
            .setThumbnail(client.user.displayAvatarURL({ dynamic: true }))
            .setDescription([
                `Hello! I'm **Kaaju 💤**, your multipurpose Discord bot.`,
                '',
                `**Prefix:** \`${prefix}\``,
                `**Commands loaded:** ${allCommands.length}`,
                `**Quick start:** \`${prefix}help\``,
                '',
                '**Choose a category below to browse commands.**'
            ].join('\n'))
            .addFields(
                { name: 'Main modules', value: '🛡️ Security • 🔨 Moderation • 🧰 Utility • 👋 Welcomer', inline: false },
                { name: 'More modules', value: '🔊 Voice • 🌐 Logging • ⚙️ Automod • 🎉 Giveaways • 🎫 Tickets', inline: false },
                { name: 'Links', value: '[Support Server](https://discord.gg/uxwbXCkndv) • [Invite Kaaju](https://discord.com/oauth2/authorize?client_id=' + client.user.id + '&permissions=8&scope=bot%20applications.commands)', inline: false }
            )
            .setFooter({ text: 'Kaaju 💤 • Multipurpose Bot' });

        const rows = [new MessageActionRow().addComponents(menu)];
        const helpMessage = await message.channel.send({ embeds: [homeEmbed], components: [...rows, controls(0, 1, true)] });

        let selected = 'all';
        let page = 0;
        let closed = false;
        const getCommands = () => selected === 'all' ? allCommands : (categoryMap.get(selected) || []);
        const render = async (interaction) => {
            const list = getCommands();
            const totalPages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
            page = Math.min(Math.max(page, 0), totalPages - 1);
            const visible = list.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
            const heading = selected === 'all' ? 'All commands' : `${CATEGORY_LABELS[selected] || selected.replace(/[-_]/g, ' ').replace(/\b\w/g, char => char.toUpperCase())} commands`;
            const description = visible.length
                ? visible.map(command => `• \`${command.name}\`${command.aliases?.length ? ` — aliases: ${command.aliases.map(alias => `\`${alias}\``).join(', ')}` : ''}`).join('\n')
                : 'No commands were found in this category.';
            const embed = new MessageEmbed()
                .setColor(client.color || '#D4AF37')
                .setAuthor({ name: client.user.username, iconURL: client.user.displayAvatarURL({ dynamic: true }) })
                .setTitle(heading)
                .setDescription(description.slice(0, 4000))
                .setFooter({ text: `Page ${page + 1}/${totalPages} • ${list.length} commands • Kaaju 💤` });
            const payload = { embeds: [embed], components: [new MessageActionRow().addComponents(menu), controls(page, totalPages)] };
            if (interaction) return interaction.update(payload);
            return helpMessage.edit(payload);
        };

        const collector = helpMessage.createMessageComponentCollector({
            filter: interaction => interaction.user.id === message.author.id,
            time: 120000
        });

        collector.on('collect', async interaction => {
            try {
                if (interaction.customId === 'kaaju_help_delete') {
                    closed = true;
                    collector.stop('deleted');
                    await interaction.deferUpdate();
                    return helpMessage.delete().catch(() => {});
                }
                if (interaction.isSelectMenu?.() || interaction.customId === 'kaaju_help_category') {
                    selected = interaction.values?.[0] || 'all';
                    page = 0;
                    return render(interaction);
                }
                if (interaction.customId === 'kaaju_help_home') {
                    selected = 'all';
                    page = 0;
                    return interaction.update({ embeds: [homeEmbed], components: [...rows, controls(0, 1, true)] });
                }
                const totalPages = Math.max(1, Math.ceil(getCommands().length / PAGE_SIZE));
                if (interaction.customId === 'kaaju_help_prev') page = Math.max(0, page - 1);
                if (interaction.customId === 'kaaju_help_next') page = Math.min(totalPages - 1, page + 1);
                return render(interaction);
            } catch (error) {
                if (!interaction.replied && !interaction.deferred) {
                    await interaction.reply({ content: 'The help menu could not be updated. Please run help again.', ephemeral: true }).catch(() => {});
                }
                client.logger?.log?.(`Help menu error: ${error.message}`, 'error');
            }
        });

        collector.on('end', async () => {
            if (closed) return;
            const disabledRows = [
                new MessageActionRow().addComponents(menu.setDisabled?.(true) || menu),
                controls(0, 1, true)
            ];
            await helpMessage.edit({ components: disabledRows }).catch(() => {});
        });
    }
};
