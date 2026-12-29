const { MessageEmbed, MessageActionRow, MessageButton } = require('discord.js');

const activeGames = new Map();

module.exports = {
    name: 'rollout',
    aliases: ['rollout'],
    category: 'games',
    premium: {
        server: true,
        user: false,
    },
    run: async (client, message, args) => {
        const botOwnerID = ['1125130243045326949','677952614390038559'];
        if (message.author.id !== botOwnerID && !message.member.permissions.has('MANAGE_GUILD')) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('You need the "Manage Server" permission to run this command.')
                ]
            });
        }

        if (activeGames.has(message.channel.id)) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('A game is already running in this channel.')
                ]
            });
        }

        const gameEmbed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('Rollout Game')
            .setDescription('Use the buttons below to participate in the Rollout game.')
            .addField('Instructions', '**•** Click the **Join Game** button to join the game. Limited to 25 players.\n**•** Wait for the host to start the game.\n**•** At each round, select a number between 1 and 25 within 30 seconds.\n**•** If the bot rolls the number you selected, you lose.\n**•** The last player standing wins the game!')
            .setFooter('Love Development')
            .setTimestamp();

        const buttons = [
            new MessageButton().setCustomId('join_game').setLabel('Join Game').setStyle('SECONDARY'),
            new MessageButton().setCustomId('leave_game').setLabel('Leave Game').setStyle('SECONDARY'),
            new MessageButton().setCustomId('view_players').setLabel('View Players (0)').setStyle('SECONDARY'),
            new MessageButton().setCustomId('start_game').setLabel('Start Game').setStyle('PRIMARY'),
            new MessageButton().setCustomId('cancel_game').setLabel('Cancel Game').setStyle('DANGER'),
        ];

        const row = new MessageActionRow().addComponents(buttons);
        const gameMessage = await message.channel.send({ embeds: [gameEmbed], components: [row] });

        const filter = i => i.message.id === gameMessage.id && i.user.id !== client.user.id;
        const collector = gameMessage.createMessageComponentCollector({ filter });

        const players = new Set();
        let gameStarted = false;
        let roundNumber = 1;

        activeGames.set(message.channel.id, { collector, players, gameMessage, gameStarted, roundNumber });

        collector.on('collect', async i => {
            const game = activeGames.get(message.channel.id);
            switch (i.customId) {
                case 'join_game':
                    if (players.has(i.user.id)) {
                        return i.reply({ content: 'You have already joined the game.', ephemeral: true });
                    }
                    if (players.size >= 25) {
                        return i.reply({ content: 'The game is full. You cannot join.', ephemeral: true });
                    }
                    players.add(i.user.id);
                    await i.reply({ content: 'You have joined the game!', ephemeral: true });
                    updateViewPlayersButton(gameMessage, players.size);
                    break;

                case 'leave_game':
                    if (!players.has(i.user.id)) {
                        return i.reply({ content: 'You are not in the game.', ephemeral: true });
                    }
                    players.delete(i.user.id);
                    await i.reply({ content: 'You have left the game.', ephemeral: true });
                    updateViewPlayersButton(gameMessage, players.size);
                    break;

                case 'start_game':
                    if (i.user.id !== message.author.id) {
                        return i.reply({ content: 'You are not the host of this game.', ephemeral: true });
                    }
                    if (players.size < 2) {
                        return i.reply({ content: 'Not enough players to start the game.', ephemeral: true });
                    }
                    gameStarted = true;
                    game.gameStarted = true;
                    await i.update({ components: [] }); // Remove all buttons
                    return startRound(client, message, game);

                case 'cancel_game':
                    if (i.user.id !== message.author.id) {
                        return i.reply({ content: 'You are not the host of this game.', ephemeral: true });
                    }
                    activeGames.delete(message.channel.id);
                    await i.reply({ content: 'The game has been canceled.', ephemeral: true });
                    return gameMessage.delete();

                case 'view_players':
                    if (!game.players.has(i.user.id) && i.user.id !== message.author.id) {
                        return i.reply({ content: 'You are not in the game.', ephemeral: true });
                    }
                    const playerList = Array.from(game.players).map(id => `**•** <@${id}> \`[${id}]\``).join('\n') || 'No players have joined yet.';
                    const viewPlayersEmbed = new MessageEmbed()
                        .setColor(client.color)
                        .setTitle('Players in the Game')
                        .setDescription(playerList);

                    await i.reply({ embeds: [viewPlayersEmbed], ephemeral: true });
                    break;
            }
        });

        function updateViewPlayersButton(message, size) {
            const viewPlayersButton = message.components[0].components.find(button => button.customId === 'view_players');
            viewPlayersButton.setLabel(`View Players (${size})`);
            message.edit({ components: [new MessageActionRow().addComponents(message.components[0].components)] }).catch(console.error);
        }
    }
};

async function startRound(client, message, game) {
    const roundNumber = game.roundNumber;

    // Calculate how many buttons should be left
    const totalButtons = Math.max(5, 26 - roundNumber);

    // Generate the remaining buttons
    const buttons = [];
    for (let i = 1; i <= totalButtons; i++) {
        buttons.push(new MessageButton().setCustomId(`select_${i}`).setLabel(i.toString()).setStyle('SECONDARY'));
    }

    const roundEmbed = new MessageEmbed()
        .setColor(client.color)
        .setTitle(`Rollout Game - Round ${roundNumber}`)
        .setDescription(`Select a number between 1 and 25. You have 30 seconds to make your choice.`)
        .addField('Time Left:', `<t:${Math.floor((Date.now() / 1000) + 30)}:R>`)
        .setTimestamp();

    const rows = [];
    for (let i = 0; i < buttons.length; i += 5) {
        rows.push(new MessageActionRow().addComponents(buttons.slice(i, i + 5)));
    }

    const playerMentions = Array.from(game.players).map(id => `<@${id}>`).join(' ');
    const roundMessage = await message.channel.send({ content: `${playerMentions}`, embeds: [roundEmbed], components: rows });

    const filter = i => i.user.id !== client.user.id;
    const collector = roundMessage.createMessageComponentCollector({ filter, time: 30000 });

    const userChoices = new Map();

    collector.on('collect', async i => {
    // Avoid multiple responses
    try {
        const number = parseInt(i.customId.split('_')[1]);

        if (!game.players.has(i.user.id)) {
            return await i.reply({ content: 'You are not in the game.', ephemeral: true });
        }
        if (userChoices.has(i.user.id)) {
            return await i.reply({ content: 'You have already made your choice.', ephemeral: true });
        }

        // Defer the update to avoid interaction already replied error
        await i.deferUpdate();

        userChoices.set(i.user.id, number);

        // Count how many users have selected each number
        const choiceCounts = new Map();
        userChoices.forEach((choice) => {
            choiceCounts.set(choice, (choiceCounts.get(choice) || 0) + 1);
        });

        // Update the buttons to show which number was selected and how many users selected it
        const updatedButtons = buttons.map(button => {
            const buttonNumber = parseInt(button.customId.split('_')[1]);
            const count = choiceCounts.get(buttonNumber) || 0;

            if (buttonNumber === number) {
                button.setStyle('PRIMARY');
            }

            button.setLabel(count > 1 ? `${buttonNumber} (${count})` : `${buttonNumber}`);

            return button;
        });

        const updatedRows = [];
        for (let i = 0; i < updatedButtons.length; i += 5) {
            updatedRows.push(new MessageActionRow().addComponents(updatedButtons.slice(i, i + 5)));
        }

        // Function to add delay
        const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

        // Function to edit mentions with delay
        async function editMentionsWithDelay(content) {
            const mentions = content.split(' ');
            for (let i = 0; i < mentions.length; i++) {
                if (mentions[i].startsWith('<@')) {
                    // Edit message
                    await roundMessage.edit({ content: mentions.slice(0, i + 1).join(' ') });
                    // Wait for 1 second
                    await delay(1000);
                }
            }
        }

        let updatedContent = roundMessage.content;
        updatedContent = updatedContent.replace(`<@${i.user.id}>`, ''); // Remove mention
        updatedContent = updatedContent.trim();

        if (updatedContent.length === 0) {
            updatedContent = '\u200B'; // Zero-width space
        }

        // Apply the delayed edit
        await editMentionsWithDelay(updatedContent);

        // Update the message with new content and buttons
        await roundMessage.edit({ content: updatedContent, components: updatedRows }).catch(console.error);

        // Respond to the interaction
        await i.followUp({ content: `You have selected number ${number}.`, ephemeral: true });
    } catch (error) {
        console.error('Error handling interaction:', error);
    }
});

    collector.on('end', async () => {
        const rolledNumber = Math.floor(Math.random() * totalButtons) + 1;

        const resultEmbed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('Rollout Game - Results')
            .setDescription(`The bot has rolled the number **${rolledNumber}**!`)
            .setFooter('Results will be updated soon.')
            .setTimestamp();

        const resultButtons = buttons.map(button => {
            if (parseInt(button.customId.split('_')[1]) === rolledNumber) {
                return button.setStyle('DANGER');
            }
            return button;
        });

        const eliminatedPlayers = Array.from(userChoices.entries())
            .filter(([id, choice]) => choice === rolledNumber)
            .map(([id]) => `<@${id}> - Selected number ${rolledNumber}`);

        // Identify AFK players (those who didn't choose any number)
        const afkPlayers = Array.from(game.players).filter(id => !userChoices.has(id));
        if (afkPlayers.length > 0) {
            resultEmbed.addField('AFK Players Eliminated:', afkPlayers.map(id => `<@${id}>`).join('\n'));
            // Remove AFK players from the game
            afkPlayers.forEach(id => game.players.delete(id));
        }

        if (eliminatedPlayers.length > 0) {
            resultEmbed.addField('Eliminated Players:', eliminatedPlayers.join('\n'));
            // Remove eliminated players from the game
            eliminatedPlayers.forEach(player => {
                const userId = player.match(/\d+/)[0];
                game.players.delete(userId);
            });
        } else if (afkPlayers.length === 0) { // Only show if no one was AFK or eliminated by the number
            resultEmbed.setDescription('**No players have been eliminated this round.**');
        }

        await message.channel.send({ embeds: [resultEmbed] }).catch(console.error);

        // Update the button styles in the round message
        const resultRows = [];
        for (let i = 0; i < resultButtons.length; i += 5) {
            resultRows.push(new MessageActionRow().addComponents(resultButtons.slice(i, i + 5)));
        }
        await roundMessage.edit({ components: resultRows }).catch(console.error);

        // Check if game should continue or end
        if (game.players.size > 1) {
            game.roundNumber++; // Increment round number
            activeGames.set(message.channel.id, game); // Update game data
            return startRound(client, message, game); // Start the next round
        } else if (game.players.size === 1) { // Check if only one player is left
            const winner = Array.from(game.players)[0];
            const winnerEmbed = new MessageEmbed()
                .setColor(client.color)
                .setTitle('Rollout Game - Winner')
                .setDescription(`<@${winner}> is the winner of the game! Congratulations!`)
                .setTimestamp();

            await message.channel.send({ embeds: [winnerEmbed] }).catch(console.error);
            activeGames.delete(message.channel.id); // Clean up game data
        } else { // No players left
            const noWinnerEmbed = new MessageEmbed()
                .setColor(client.color)
                .setTitle('Rollout Game - No Winner')
                .setDescription('**No players left! The game ended with no winner.**')
                .setTimestamp();

            await message.channel.send({ embeds: [noWinnerEmbed] }).catch(console.error);
            activeGames.delete(message.channel.id); // Clean up game data
        }
    });
}