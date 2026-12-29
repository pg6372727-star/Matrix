

const { MessageEmbed, MessageActionRow, MessageButton } = require('discord.js');

const activeGames = new Map();
const MAX_LIST_SIZE = 20;

module.exports = {
    name: 'blackout',
    aliases: ['blackout'],
    category: 'games',
    premium: {
        server: true,
        user: false,
    },
    run: async (client, message, args) => {
        const botOwnerID = ['1125130243045326949', '677952614390038559']; // Replace with actual bot owner ID

        if (message.author.id !== botOwnerID && !message.member.permissions.has('MANAGE_GUILD')) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('You need the "Manage Server" permission to run this command.')
                ]
            });
        }

        const option = args[0] ? args[0].toLowerCase() : null;

        if (option === 'list') {
            return manageList(client, message, args);
        } else if (option === 'start') {
            return startGame(client, message);
        } else if (option === 'stop') {
            return stopGame(message);
        } else {
            return showHelp(message);
        }
    }
};

async function manageList(client, message, args) {
    // Check if a game is running in any channel of the server
    for (let [channelId, { gameState }] of activeGames) {
        if (gameState.players && gameState.players.size > 0 && message.guild.channels.cache.has(channelId)) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('The list command cannot be used while a game is running in any channel of this server.')
                ]
            });
        }
    }

    const action = args[1] ? args[1].toLowerCase() : null;
    const items = args.slice(2).join(' ').split(',').map(item => item.trim()).filter(item => item.length > 0);

    if (!action || !['add', 'remove', 'view', 'reset'].includes(action)) {
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('Usage: `blackout list add/remove <prizes>` or `blackout list view` or `blackout list reset`')
            ]
        });
    }

    if (action === 'view') {
        return viewList(client, message);
    }

    if (action === 'reset') {
        await client.data.set(`blackoutList_${message.guild.id}`, []);
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('The prize list has been reset.')
            ]
        });
    }

    if (items.length === 0) {
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('Usage: `blackout list add/remove <prizes>`')
            ]
        });
    }

    let list = await client.data.get(`blackoutList_${message.guild.id}`) || [];

    if (action === 'add') {
        if (list.length + items.length > MAX_LIST_SIZE) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`The list will exceed the maximum of ${MAX_LIST_SIZE} prizes.`)
                ]
            });
        }

        list.push(...items);
        await client.data.set(`blackoutList_${message.guild.id}`, list);

        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`Prizes added: ${items.join(', ')}`)
            ]
        });
    } else if (action === 'remove') {
        const indices = args.slice(2).join(' ').split(/\s+/).map(index => parseInt(index)).filter(index => !isNaN(index) && index > 0 && index <= list.length);

        if (indices.length === 0) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('Usage: `blackout list remove 1 2 ...`')
                ]
            });
        }

        indices.sort((a, b) => b - a); // Sort in descending order to remove from the end first

        for (const index of indices) {
            list.splice(index - 1, 1);
        }

        await client.data.set(`blackoutList_${message.guild.id}`, list);

        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`Prizes removed at indices: ${indices.join(', ')}`)
            ]
        });
    }
}

async function viewList(client, message) {
    const list = await client.data.get(`blackoutList_${message.guild.id}`) || [];
    if (list.length === 0) {
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('The prize list is currently empty.')
            ]
        });
    }

    const listEmbed = new MessageEmbed()
        .setColor(client.color)
        .setTitle('Blackout Prize List')
        .setDescription(list.length === 0 ? 'No prizes in the list.' : list.map((prize, index) => `\`${index + 1}.\` ${prize}`).join('\n'));

    message.channel.send({ embeds: [listEmbed] });
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

async function startGame(client, message) {
    let list = await client.data.get(`blackoutList_${message.guild.id}`) || [];

    if (list.length === 0) {
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('The prize list is empty. Please add prizes before starting the game.')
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

    // Shuffle the prize list
    list = shuffleArray(list);
    await client.data.set(`blackoutList_${message.guild.id}`, list);

    const activeGame = {
        list,
        revealed: new Set(),
        currentIndex: 0,
        players: new Set() // Track players who have joined in the current round
    };

    async function sendJoinEmbed() {
        const joinEmbed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('Blackout Game')
            .setDescription('Click the button below to join the game. You can only join once.')
            .setFooter('The game will start shortly.');

        const joinButton = new MessageButton()
            .setCustomId('join_blackout_game')
            .setLabel('Join Game')
            .setStyle('SECONDARY');

        const row = new MessageActionRow().addComponents(joinButton);

        const joinMessage = await message.channel.send({ embeds: [joinEmbed], components: [row] });

        const filter = i => i.customId === 'join_blackout_game' && i.user.id !== client.user.id;
        const collector = joinMessage.createMessageComponentCollector({ filter, time: 40000 }); // 40 seconds

        return { joinMessage, collector };
    }

    async function sendCountdownEmbed() {
        const countdownEmbed = new MessageEmbed()
            .setColor(client.color)
            .setDescription('A new round will start in 10 seconds.');

        await message.channel.send({ embeds: [countdownEmbed] });
    }

    async function startRound() {
        if (activeGame.revealed.size >= activeGame.list.length) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('All prizes have been revealed. The game is now over.')
                ]
            });
        }

        const { joinMessage, collector } = await sendJoinEmbed();

        // Reset the players set for the new round
        const newActiveGame = {
            list: activeGame.list,
            revealed: activeGame.revealed,
            currentIndex: 0,
            players: new Set(), // Reset the players set
            skipCount: new Map() // Map to track how many times a player has been skipped
        };

        // Update the activeGames map
        activeGames.set(message.channel.id, { collector, players: newActiveGame.players, gameState: newActiveGame });

        collector.on('collect', async i => {
            if (newActiveGame.players.has(i.user.id)) {
                return i.reply({ content: 'You have already joined the game.', ephemeral: true });
            }
            newActiveGame.players.add(i.user.id);
            await i.reply({ content: 'You have joined the blackout game!', ephemeral: true });
        });

        collector.on('end', async () => {
            const gameState = activeGames.get(message.channel.id);
            if (!gameState) return;

            const { players, gameState: { list, revealed, currentIndex, skipCount } } = gameState;

            if (players.size === 0) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription('No players joined the game. Game canceled.')
                    ]
                });
            }

            async function proceedToNextPlayer() {
                if (revealed.size >= list.length) {
                    return message.channel.send({
                        embeds: [
                            new MessageEmbed()
                                .setColor(client.color)
                                .setDescription('All prizes have been revealed.')
                        ]
                    });
                }

                const playerArray = Array.from(players);
                if (currentIndex >= playerArray.length) {
                    await sendCountdownEmbed();

                    setTimeout(async () => {
                        const { joinMessage: newJoinMessage, collector: newCollector } = await sendJoinEmbed();

                        // Reset the players set for the new round
                        const updatedGameState = {
                            list,
                            revealed,
                            currentIndex: 0,
                            players: new Set(), // Reset the players set
                            skipCount: new Map() // Reset the skip count map
                        };

                        // Update the activeGames map
                        activeGames.set(message.channel.id, { collector: newCollector, players: updatedGameState.players, gameState: updatedGameState });

                        joinMessage.delete();
                        gameState.collector.stop();

                        newCollector.on('collect', async i => {
                            if (updatedGameState.players.has(i.user.id)) {
                                return i.reply({ content: 'You have already joined the game.', ephemeral: true });
                            }
                            updatedGameState.players.add(i.user.id);
                            await i.reply({ content: 'You have joined the blackout game!', ephemeral: true });
                        });

                        newCollector.on('end', proceedToNextPlayer);

                    }, 10000); // 10 seconds delay before starting the next round

                    return;
                }

                const selectedPlayerId = playerArray[currentIndex];
                const selectedPlayer = await client.users.fetch(selectedPlayerId);
                const selectedMember = message.guild.members.cache.get(selectedPlayerId);

                const chooseEmbed = new MessageEmbed()
                    .setColor(client.color)
                    .setTitle('Blackout Game - Your Turn!')
                    .setDescription('Please choose a number between 1 and ' + list.length + '.')
                    .setFooter('You have 30 seconds to respond.');

                await message.channel.send({ content: `<@${selectedPlayer.id}>`, embeds: [chooseEmbed] });

                if (selectedMember) {
                    await message.channel.permissionOverwrites.edit(selectedMember.id, { SEND_MESSAGES: true });
                }

                const responseFilter = response => {
                    return response.author.id === selectedPlayerId && !isNaN(response.content) && response.content >= 1 && response.content <= list.length;
                };

                let skippedCount = 0; // Count of consecutive skips
                const maxSkips = 4; // Maximum number of skips before stopping the game

                const responseCollector = message.channel.createMessageCollector({ filter: responseFilter, time: 30000 }); // 30 seconds

                responseCollector.on('collect', async response => {
                    const numberChosen = parseInt(response.content);
                    if (revealed.has(numberChosen)) {
                        return response.reply({ content: 'That number has already been chosen. Please choose another number.', ephemeral: true });
                    }

                    const prize = list[numberChosen - 1];
                    if (prize) {
                        revealed.add(numberChosen);
                        list[numberChosen - 1] = `${prize} ( ${selectedPlayer.username} )`;
                        await client.data.set(`blackoutList_${message.guild.id}`, list);

                        const resultEmbed = new MessageEmbed()
                            .setColor(client.color)
                            .setTitle('Blackout Game Result')
                            .setDescription(`<@${selectedPlayer.id}> chose number ${numberChosen}.`)
                            .addField('Prize List', list.map((item, index) => 
                                revealed.has(index + 1)
                                ? `\`${index + 1}.\` ${item}`
                                : `\`${index + 1}.\` *Hidden*`
                            ).join('\n'));

                        await message.channel.send({ embeds: [resultEmbed] });

                        if (selectedMember) {
                            await message.channel.permissionOverwrites.edit(selectedMember.id, { SEND_MESSAGES: null });
                        }

                        activeGame.currentIndex++;
                        skippedCount = 0; // Reset skipped count after successful response
                        setTimeout(async () => {
                            await sendCountdownEmbed();
                            const { joinMessage: newJoinMessage, collector: newCollector } = await sendJoinEmbed();

                            // Reset the players set for the new round
                            const updatedGameState = {
                                list,
                                revealed,
                                currentIndex: 0,
                                players: new Set(), // Reset the players set
                                skipCount: new Map() // Reset the skip count map
                            };

                            // Update the activeGames map
                            activeGames.set(message.channel.id, { collector: newCollector, players: updatedGameState.players, gameState: updatedGameState });

                            joinMessage.delete();
                            gameState.collector.stop();

                            newCollector.on('collect', async i => {
                                if (updatedGameState.players.has(i.user.id)) {
                                    return i.reply({ content: 'You have already joined the game.', ephemeral: true });
                                }
                                updatedGameState.players.add(i.user.id);
                                await i.reply({ content: 'You have joined the blackout game!', ephemeral: true });
                            });

                            newCollector.on('end', proceedToNextPlayer);

                        }, 10000); // 10 seconds delay before starting the next round

                        responseCollector.stop();
                    }
                });

                responseCollector.on('end', async (collected, reason) => {
                    if (reason === 'time') {
                        skippedCount++;
                        if (!skipCount.has(selectedPlayerId)) {
                            skipCount.set(selectedPlayerId, 1);
                        } else {
                            skipCount.set(selectedPlayerId, skipCount.get(selectedPlayerId) + 1);
                        }

                        if (skipCount.get(selectedPlayerId) >= maxSkips) {
                            return message.channel.send({
                                embeds: [
                                    new MessageEmbed()
                                        .setColor(client.color)
                                        .setDescription('The game has been stopped due to inactivity from the same player.')
                                ]
                            }).then(() => {
                                stopGame(message, client); // Stop the game and clean up
                            });
                        }

                        const timeoutEmbed = new MessageEmbed()
                            .setColor(client.color)
                            .setDescription(`<@${selectedPlayer.id}> did not respond in time, starting new round in 10 seconds`);

                        await message.channel.send({ embeds: [timeoutEmbed] });

                        // Proceed to the next player after 10 seconds
                        activeGame.currentIndex++;
                        setTimeout(startRound, 10000);
                    }
                });
            }

            proceedToNextPlayer();
        });
    }

    startRound();
}

// You might also need to define the stopGame function, if it's not defined elsewhere in your code
function stopGame(message, client) {
    const gameState = activeGames.get(message.channel.id);
    if (gameState) {
        gameState.collector.stop();
        activeGames.delete(message.channel.id);
        message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('The game has ended.')
            ]
        });
    }
}

function showHelp(message) {
    const helpEmbed = new MessageEmbed()
        .setColor('#36393F')
        .setTitle('Blackout Commands')
        .setDescription('Manage the blackout game and prize list.')
        .addField('List Commands', '`blackout list add <prize>` - Add a prize to the list.\n`blackout list remove <index1> <index2> ...` - Remove prizes by index.\n`blackout list view` - View the current prize list.\n`blackout list reset` - Reset the prize list.')
        .addField('Game Commands', '`blackout start` - Start a new blackout game.\n`blackout stop` - Stop the currently running game.');

    message.channel.send({ embeds: [helpEmbed] });
}