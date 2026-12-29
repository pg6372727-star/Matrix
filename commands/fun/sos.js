


const { MessageEmbed, MessageActionRow, MessageButton, Collection } = require('discord.js');

// In-memory map to store active games
const activeGames = new Map();

module.exports = {
    name: 'sos',
    aliases: ['sos'],
    category: 'games',
    premium: {
        server: true,
        user: false,
    },
    run: async (client, message, args) => {
        const botOwnerID = ['1125130243045326949', '677952614390038559'];

        if (message.author.id !== botOwnerID && !message.member.permissions.has('MANAGE_GUILD')) {
            const sosManagerRoleID = await client.db.get(`sosManagerRole_${message.guild.id}`);
            if (!sosManagerRoleID || !message.member.roles.cache.has(sosManagerRoleID)) {
                return message.channel.send({
                    embeds: [
                        new MessageEmbed()
                            .setColor(client.color)
                            .setDescription('You need the "Manage Server" permission or the SOS Manager role to run this command.')
                    ]
                });
            }
        }

        const option = args[0] ? args[0].toLowerCase() : null;
        const prize = args.slice(1).join(' ') || 'No Prize'; // Extract prize from the remaining arguments

        if (!option) {
            const helpEmbed = new MessageEmbed()
                .setColor(client.color)
                .setTitle('SOS Game Commands')
                .setDescription('Use the following commands to manage the SOS game:')
                .addFields([
                    { name: 'Start SOS Game', value: '`sos start <prize>`' },
                    { name: 'Stop SOS Game', value: '`sos stop`' },
                    { name: 'Configure Time Limit', value: '`sos timelimit <time>`' },
                    { name: 'Manage SOS Manager Role', value: '`sos manager <add|remove> <role>`' },
                    { name: 'View Configuration', value: '`sos config`' }
                ]);
            return message.channel.send({ embeds: [helpEmbed] });
        }

        if (option === 'start') {
            return startGame(client, message, prize);
        } else if (option === 'stop') {
            return stopGame(client, message);
        } else if (option === 'timelimit') {
            return setTimeLimit(client, message, args);
        } else if (option === 'manager') {
            return manageRole(client, message, args);
        } else if (option === 'config') {
            return showConfig(client, message);
        } else {
            const helpEmbed = new MessageEmbed()
                .setColor(client.color)
                .setTitle('SOS Game Commands')
                .setDescription('Use the following commands to manage the SOS game:')
                .addFields([
                    { name: 'Start SOS Game', value: '`sos start <prize>`' },
                    { name: 'Stop SOS Game', value: '`sos stop`' },
                    { name: 'Configure Time Limit', value: '`sos timelimit <time>`' },
                    { name: 'Manage SOS Manager Role', value: '`sos manager <add|remove> <role>`' },
                    { name: 'View Configuration', value: '`sos config`' }
                ]);
            return message.channel.send({ embeds: [helpEmbed] });
        }
    }
};

async function startGame(client, message, prize) {
    // Check if there's an active game in the channel
    if (activeGames.has(message.channel.id)) {
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('A game is already running in this channel. Please wait until it finishes.')
            ]
        });
    }

    const gameDurationInSeconds = await client.db.get(`sosGameDuration_${message.guild.id}`) || 60;

    let gameDurationDisplay;
    let durationInMinutes = gameDurationInSeconds / 60;

    if (gameDurationInSeconds >= 60) {
        gameDurationDisplay = `${Math.ceil(durationInMinutes)} minute(s)`;
    } else {
        gameDurationDisplay = `${gameDurationInSeconds} second(s)`;
    }

    const joinEmbed = new MessageEmbed()
        .setColor(client.color)
        .setTitle('Split or Steal')
        .setThumbnail('https://cdn.discordapp.com/emojis/994010029218877572.gif')
        .setDescription(`**__PRIZE:__** ${prize}\nClick the __button__ below to join the game.`)
        .setFooter(`The game will start in ${gameDurationDisplay}.`);

    const joinButton = new MessageButton()
        .setCustomId('join_sos_game')
        .setLabel('Join Game')
        .setStyle('SECONDARY');

    const row = new MessageActionRow().addComponents(joinButton);

    const joinMessage = await message.channel.send({ embeds: [joinEmbed], components: [row] });

    const filter = i => i.customId === 'join_sos_game' && i.user.id !== client.user.id;
    const collector = joinMessage.createMessageComponentCollector({ filter, time: gameDurationInSeconds * 1000 });

    const players = new Set();

    activeGames.set(message.channel.id, { collector, prize });

    collector.on('collect', async i => {
        if (players.has(i.user.id)) {
            return i.reply({ content: 'You have already joined the game.', ephemeral: true });
        }
        players.add(i.user.id);
        await i.reply({ content: 'You have joined the SOS game!', ephemeral: true });
    });

    collector.on('end', async () => {
        activeGames.delete(message.channel.id);

        if (players.size < 2) {
            joinMessage.delete();
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription('<:dead:1266081717463289866> Not enough players joined the game. Game canceled.')
                ]
            });
        }

        joinMessage.delete();

        const playersArray = Array.from(players);
        const player1 = playersArray[Math.floor(Math.random() * playersArray.length)];
        const player2 = playersArray.find(player => player !== player1);

        const player1User = await client.users.fetch(player1);
        const player2User = await client.users.fetch(player2);

        const gameEmbed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('Split or Steal')
            .setDescription(`> **PLAYERS**: <@${player1User.id}> vs <@${player2User.id}>.\nYou have 1 minute to choose between **__SPLIT__** or **__STEAL__**.`)
            .setFooter('Click the button below to make your choice.');

        const choiceButton = new MessageButton()
            .setCustomId('make_choice')
            .setLabel('Make Choice')
            .setStyle('SECONDARY');

        const row = new MessageActionRow().addComponents(choiceButton);

        const gameMessage = await message.channel.send({ content: `<@${player1User.id}> vs <@${player2User.id}>`, embeds: [gameEmbed], components: [row] });

        const choiceFilter = i => {
            const isPlayer = i.user.id === player1 || i.user.id === player2;
            
            if (!isPlayer) {
                i.reply({ content: 'You are not part of this game.', ephemeral: true });
            }

            return isPlayer;
        };

        const choiceCollector = gameMessage.createMessageComponentCollector({ filter: choiceFilter, time: 60000 });

        const choices = new Map();

        choiceCollector.on('collect', async i => {
            if (choices.has(i.user.id)) {
                return i.reply({ content: 'You have already made your choice.', ephemeral: true });
            }

            const dmEmbed = new MessageEmbed()
                .setColor(client.color)
                .setTitle('SOS Game - Make Your Choice')
                .setDescription('Choose between __Split__ or __Steal__.');

            const splitButton = new MessageButton()
                .setCustomId('choice_split')
                .setLabel('Split')
                .setStyle('SECONDARY');

            const stealButton = new MessageButton()
                .setCustomId('choice_steal')
                .setLabel('Steal')
                .setStyle('DANGER');

            const choiceRow = new MessageActionRow().addComponents(splitButton, stealButton);

            await i.reply({
                embeds: [dmEmbed],
                components: [choiceRow],
                ephemeral: true
            });

            const dmFilter = dmI => (dmI.customId === 'choice_split' || dmI.customId === 'choice_steal') && dmI.user.id === i.user.id;
            const dmCollector = i.channel.createMessageComponentCollector({ filter: dmFilter, time: 60000 });

            dmCollector.on('collect', async dmI => {
                if (choices.has(dmI.user.id)) {
                    return dmI.reply({ content: 'You have already chosen.', ephemeral: true });
                }
                choices.set(dmI.user.id, dmI.customId);
                await dmI.reply({ content: 'Choice successful! Please wait for the result.', ephemeral: true });

                // If both players have chosen, end the collector early
                if (choices.size === 2) {
                    choiceCollector.stop(); // Stops the main collector
                }
            });
        });

        choiceCollector.on('end', async () => {
    activeGames.delete(message.channel.id);
    const player1Choice = choices.get(player1) || null;
    const player2Choice = choices.get(player2) || null;

    const resultEmbed = new MessageEmbed().setColor(client.color);

    if (player1Choice === null && player2Choice === null) {
        resultEmbed.setDescription('<:dead:1266081717463289866> Both players did not choose in time. __Restarting__ the game in 20 seconds...');
        resultEmbed.setFooter('Restarting...');
        await message.channel.send({ embeds: [resultEmbed] });
        setTimeout(() => {
            startGame(client, message, prize);
        }, 20000);
        return;
    }

    if (player1Choice === null) {
        if (player2Choice === 'choice_split') {
            resultEmbed.setDescription(`<:dead:1266081717463289866> <@${player1User.id}> did not choose in time. <@${player2User.id}> chose to split. The prize is split because <@${player1User.id}> did not choose.`);
            resultEmbed.setFooter('Prize is split due to not choosing.');
        } else if (player2Choice === 'choice_steal') {
            resultEmbed.setDescription(`<:dead:1266081717463289866> <@${player1User.id}> did not choose in time. <@${player2User.id}> chose to steal and takes everything.`);
            resultEmbed.setFooter('Prize is stolen because one of the player did not choose.');
        }
        await message.channel.send({ embeds: [resultEmbed] });
        return;
    }

    if (player2Choice === null) {
        if (player1Choice === 'choice_split') {
            resultEmbed.setDescription(`<:dead:1266081717463289866> <@${player2User.id}> did not choose in time. <@${player1User.id}> chose to split.`);
            resultEmbed.setFooter('Prize is split due to not choosing.');
        } else if (player1Choice === 'choice_steal') {
            resultEmbed.setDescription(`<a:steal:1266079687562494012> <@${player2User.id}> did not choose in time. <@${player1User.id}> chose to steal and takes everything.`);
            resultEmbed.setFooter(`Prize is stolen because one of the player did not choose.`);
        }
        await message.channel.send({ embeds: [resultEmbed] });
        return;
    }

    if (player1Choice === 'choice_split' && player2Choice === 'choice_split') {
        resultEmbed.setDescription('<:Split:1266079953691217971> Both players chose to split. Both win!');
    } else if (player1Choice === 'choice_steal' && player2Choice === 'choice_split') {
        resultEmbed.setDescription(`<a:steal:1266079687562494012> <@${player1User.id}> chose to steal and takes everything.`);
    } else if (player1Choice === 'choice_split' && player2Choice === 'choice_steal') {
        resultEmbed.setDescription(`<a:steal:1266079687562494012> <@${player2User.id}> chose to steal and takes everything.`);
    } else {
        resultEmbed.setDescription('<:dead:1266081717463289866> Both players chose to steal. No one wins. Restarting the game in 20 seconds...');
        resultEmbed.setFooter('Restarting...');
        await message.channel.send({ embeds: [resultEmbed] });
        setTimeout(() => {
            startGame(client, message, prize);
        }, 20000);
        return;
    }

    await message.channel.send({ embeds: [resultEmbed] });
});
    });
}


async function stopGame(client, message) {
    // Check if there's an active game in the channel
    if (!activeGames.has(message.channel.id)) {
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('There is no active SOS game in this channel to stop.')
            ]
        });
    }

    // Retrieve and stop the collector for the active game
    const collector = activeGames.get(message.channel.id);
    collector.stop();

    // Remove the game from the activeGames map
    activeGames.delete(message.channel.id);

    // Send a confirmation message
    message.channel.send({
        embeds: [
            new MessageEmbed()
                .setColor(client.color)
                .setDescription('The SOS game has been stopped successfully.')
        ]
    });
}

async function setTimeLimit(client, message, args) {
    const time = args[1];
    const timeValue = parseInt(time);
    const unit = time.toLowerCase().endsWith('s') ? 'seconds' : 'minutes';

    if (isNaN(timeValue) || timeValue <= 0) {
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('Please provide a valid time limit in minutes or seconds (e.g., `5m` or `300s`).')
            ]
        });
    }

    const durationInSeconds = unit === 'seconds' ? timeValue : timeValue * 60;

    await client.db.set(`sosGameDuration_${message.guild.id}`, durationInSeconds);
    message.channel.send({
        embeds: [
            new MessageEmbed()
                .setColor(client.color)
                .setDescription(`SOS Game time limit set to ${timeValue} ${unit}.`)
        ]
    });
}

async function manageRole(client, message, args) {
    const action = args[1] ? args[1].toLowerCase() : null;
    const roleMention = args[2];

    if (!action || !roleMention) {
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('Please provide a valid action (`add` or `remove`) and mention a role.')
            ]
        });
    }

    const role = message.guild.roles.cache.get(roleMention.replace(/[\\<>@&]/g, ''));

    if (!role) {
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('Please mention a valid role.')
            ]
        });
    }

    if (action === 'add') {
        await client.db.set(`sosManagerRole_${message.guild.id}`, role.id);
        message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`Successfully added ${role} as SOS Manager role.`)
            ]
        });
    } else if (action === 'remove') {
        await client.db.delete(`sosManagerRole_${message.guild.id}`);
        message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription(`Successfully removed ${role} as SOS Manager role.`)
            ]
        });
    } else {
        return message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor(client.color)
                    .setDescription('Please provide a valid action (`add` or `remove`).')
            ]
        });
    }
}

async function showConfig(client, message) {
    const gameDurationInSeconds = await client.db.get(`sosGameDuration_${message.guild.id}`) || 60; // Default to 60 seconds
    const sosManagerRoleID = await client.db.get(`sosManagerRole_${message.guild.id}`);
    const sosManagerRole = sosManagerRoleID ? message.guild.roles.cache.get(sosManagerRoleID) : null;

    const configEmbed = new MessageEmbed()
        .setColor(client.color)
        .setTitle('SOS Game Configuration')
        .addFields([
            { name: 'Game Duration', value: `${gameDurationInSeconds} seconds`, inline: true },
            { name: 'SOS Manager Role', value: sosManagerRole ? sosManagerRole.toString() : 'Not Set', inline: true }
        ]);

    message.channel.send({ embeds: [configEmbed] });
}