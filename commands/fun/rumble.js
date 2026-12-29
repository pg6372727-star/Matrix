const { MessageEmbed, MessageActionRow, MessageButton, MessageSelectMenu } = require('discord.js');

module.exports = {
    name: 'rumble',
    category: 'fun',
    run: async (client, message, args) => {
        if (args[0] === 'start') {
            await startRumble(client, message);
        } else if (args[0] === 'leave') {
            leaveRumble(client, message);
        } else if (args[0] === 'mode') {
            selectMode(client, message);
        } else {
            message.channel.send('Use `start` subcommand to begin the rumble game, `leave` to exit, or `mode` to select a game mode.');
        }
    }
};

const players = new Set();
const kills = new Map();
let gameMode = 'default';
const activeGames = new Map(); // Track active games by channel ID

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function selectMode(client, message) {
    const modeSelect = new MessageSelectMenu()
        .setCustomId('select_mode')
        .setPlaceholder('Select a game mode')
        .addOptions([
            { label: 'Default Mode', description: 'Play the game with usual quotes and revival.', value: 'default' },
            { label: 'Revival Mode', description: 'Randomly revive players during the game.', value: 'revival' },
            { label: 'Gun Gale Mode', description: 'Modern gun machine fight quotes.', value: 'gun_gale' },
            { label: 'Lovey Dovey Mode', description: 'Romantic and cute quotes for actions and revivals.', value: 'lovey_dovey' },
            { label: 'Atar Birthday Special Mode', description: 'Atar Birthday special quotes', value: 'atar_bday' },
            { label: '18+ Mode', description: 'Lewd, dirty, naughty quotes for actions and revivals. NSFW channel required.', value: '18_plus' }
        ]);

    const row = new MessageActionRow().addComponents(modeSelect);

    const embed = new MessageEmbed()
        .setColor(client.color)
        .setTitle('Rumble Game Mode')
    .setThumbnail('https://cdn.discordapp.com/emojis/1123588896136106074.webp')
        .setDescription(`- Please select a mode to play Rumble.\n- Current Mode - \`${gameMode}\``);

    const modeMessage = await message.channel.send({ embeds: [embed], components: [row] });

    const filter = interaction => interaction.customId === 'select_mode' && interaction.user.id === message.author.id;
    const collector = modeMessage.createMessageComponentCollector({ filter, time: 60000 });

    collector.on('collect', async interaction => {
        gameMode = interaction.values[0];
        await interaction.update({ content: `Mode selected: ${gameMode.replace('_', ' ').toUpperCase()}`, components: [] });
    });

    collector.on('end', collected => {
        if (collected.size === 0) {
            modeMessage.edit({ content: 'No mode selected.', components: [] });
        }
    });
}
async function startRumble(client, message) {
    if (activeGames.has(message.channel.id)) {
        return message.channel.send('A rumble game is already active in this channel.');
    }

    activeGames.set(message.channel.id, true);
    const players = new Set(); // Initialize players set
    const kills = new Map();   // Initialize kills map

    const joinButton = new MessageButton()
        .setCustomId('join_rumble')
        .setLabel('Join Rumble (0)')
        .setStyle('SECONDARY');

    let row = new MessageActionRow().addComponents(joinButton);

    const embed = new MessageEmbed()
        .setColor(client.color)
        .setTitle('Rumble Game')
        .setThumbnail('https://cdn.discordapp.com/emojis/1123588896136106074.webp')
        .setFooter('The game will start in 2 minutes.')
        .setDescription(`- Current Mode is \`${gameMode}\`.\n- Click the button below to join!`);

    const joinMessage = await message.channel.send({ embeds: [embed], components: [row] });

    const filter = interaction => interaction.customId === 'join_rumble';
    const collector = joinMessage.createMessageComponentCollector({ filter, time: 120000 });

    let playerCount = 0;
    let debounceTimeout;

    const updateButtonLabel = async () => {
        const updatedButton = new MessageButton()
            .setCustomId('join_rumble')
            .setLabel(`Join Rumble (${playerCount})`)
            .setStyle('SECONDARY');
        
        row = new MessageActionRow().addComponents(updatedButton);
        await joinMessage.edit({ components: [row] });
    };

    collector.on('collect', async interaction => {
        if (players.has(interaction.user.id)) {
            return interaction.reply({ content: 'You have already joined the rumble!', ephemeral: true });
        }

        players.add(interaction.user.id);
        kills.set(interaction.user.id, 0); // Initialize kills for each player
        await interaction.reply({ content: `${interaction.user.tag} has joined the rumble!`, ephemeral: true });

        playerCount = players.size;

        if (debounceTimeout) clearTimeout(debounceTimeout);
        debounceTimeout = setTimeout(updateButtonLabel, 1000); // Update button label every second
    });

    // Function to send countdown messages
    const sendCountdownEmbed = async (timeLeft) => {
        const countdownEmbed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('Rumble Game')
            .setDescription(`The game will start in ${timeLeft} seconds\nJump: [Message](https://discord.com/channels/${message.guild.id}/${message.channel.id}/${joinMessage.id})`);
        await message.channel.send({ embeds: [countdownEmbed] });
    };

    // Schedule the countdown messages
    setTimeout(() => sendCountdownEmbed(60), 60000);  // 1 minute left
    setTimeout(() => sendCountdownEmbed(30), 90000);  // 30 seconds left
    setTimeout(() => sendCountdownEmbed(10), 110000); // 10 seconds left

    // End the join phase after 2 minutes
    setTimeout(async () => {
        collector.stop();

        if (players.size < 2) {
            activeGames.delete(message.channel.id);
            return message.channel.send('Not enough players joined. The rumble game is canceled.');
        }

        const joinedEmbed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('Rumble Game')
            .setDescription(`**${players.size} users** have joined the rumble game!`);

        await message.channel.send({ embeds: [joinedEmbed] });

        await startBattle(client, message);
    }, 120000);
}

async function startBattle(client, message) {
    let alivePlayers = Array.from(players);
    let deadPlayers = [];
    let roundNumber = 1; // Initialize round number

    const defaultModeQuotes = {
    death: [
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} tried to do some pushups and ${killer} sat on them. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} went into the woods and ${killer} ambushed them. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} did some digging and ${killer} buried them alive.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was cooking and ${killer} poisoned their food. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} slipped on a banana peel thrown by ${killer} and broke their neck.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} got caught in a trap set by ${killer}. They couldn't escape.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was sunbathing when ${killer} dropped a boulder on them.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} committed suicide by accident while ${killer} watched.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was meditating when ${killer} attacked them from behind.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was drinking water when ${killer} drowned them.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was playing with fire when ${killer} pushed them into the flames.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was singing when ${killer} silenced them forever.`
    ],
    action: [
        user => `<:ma_rumble:1265687652510732298> | ${user} went into the woods.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} did some digging.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} decided to take a nap.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} found a hidden stash of supplies.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} set up a trap but it didn't catch anyone.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} climbed a tree to get a better view.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} is gathering herbs.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} is scouting the area.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} is sharpening their weapon.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} is building a shelter.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} is resting by a stream.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} is camouflaging themselves.`,
        user => `<:ma_rumble:1265687652510732298> | ${user} is searching for food.`
    ],
    revival: [
        user => `<:Revive:1264960250415681639> | ${user} miraculously came back to life!`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by a mysterious force.`,
        user => `<:Revive:1264960250415681639> | ${user} stood up, shaking off the dirt. They are back in the game!`,
        user => `<:Revive:1264960250415681639> | ${user} returned from the dead!`,
        user => `<:Revive:1264960250415681639> | ${user} was brought back to life by a mystical power.`,
        user => `<:Revive:1264960250415681639> | ${user} was resurrected by an ancient spell.`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by the spirits of the forest.`,
        user => `<:Revive:1264960250415681639> | ${user} crawled out of their grave!`
    ]
};

const gunGaleModeQuotes = {
    death: [
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} got sniped by ${killer} from a rooftop. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was caught in a crossfire and ${killer} finished them off. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was ambushed by ${killer} and couldn't escape. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was hiding behind a wall when ${killer} threw a grenade. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was reloading their gun when ${killer} shot them. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was running through the battlefield and got shot by ${killer}. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was planting a bomb when ${killer} disarmed and killed them.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was trying to snipe when ${killer} flanked them. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} was hiding in a bunker and ${killer} blew it up. They died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ${user} got caught in a trap set by ${killer} and couldn't escape. They died.`
    ],
    action: [
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is scouting the area with their rifle.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is reloading their weapon.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is setting up a sniper position.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is laying down suppressive fire.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is throwing a grenade.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is taking cover behind a wall.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is sneaking through the battlefield.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is planting a bomb.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is disarming a trap.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is flanking the enemy.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is hiding in a bunker.`,
        user => `${Math.random() < 0.5 ? '<a:marching:1266451788429660232>' : '<a:gunshot:1266451565963772035>'} | ${user} is setting up camp.`
    ],
    revival: [
        user => `<:Revive:1264960250415681639> | ${user} found a medkit and revived themselves!`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by their squad.`,
        user => `<:Revive:1264960250415681639> | ${user} used a defibrillator to come back to life!`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by a health pack.`,
        user => `<:Revive:1264960250415681639> | ${user} woke up after a brief unconsciousness.`,
        user => `<:Revive:1264960250415681639> | ${user} was brought back to life by an adrenaline shot.`,
        user => `<:Revive:1264960250415681639> | ${user} revived themselves with a healing potion.`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by a mysterious force.`
    ]
};

const loveyDoveyModeQuotes = {
    death: [
        (user, killer) => `${Math.random() < 0.5 ? '<a:lovekill:1266452036740972645>' : '<a:VH_lovekill:1266452085457682483>'} | ${user} died of a broken heart caused by ${killer}.`,
        (user, killer) => `${Math.random() < 0.5 ? '<a:lovekill:1266452036740972645>' : '<a:VH_lovekill:1266452085457682483>'} | ${user} was hugged to death by ${killer}.`,
        (user, killer) => `${Math.random() < 0.5 ? '<a:lovekill:1266452036740972645>' : '<a:VH_lovekill:1266452085457682483>'} | ${user} was smothered with kisses by ${killer} and couldn't breathe.`,
        (user, killer) => `${Math.random() < 0.5 ? '<a:lovekill:1266452036740972645>' : '<a:VH_lovekill:1266452085457682483>'} | ${user} was too shy to confess to ${killer} and died from the stress.`,
        (user, killer) => `${Math.random() < 0.5 ? '<a:lovekill:1266452036740972645>' : '<a:VH_lovekill:1266452085457682483>'} | ${user} was caught in a love triangle with ${killer} and didn't survive.`,
        (user, killer) => `<:gravestone:1${Math.random() < 0.5 ? '<a:lovekill:1266452036740972645>' : '<a:VH_lovekill:1266452085457682483>'} | ${user} was serenaded to death by ${killer}.`,
        (user, killer) => `${Math.random() < 0.5 ? '<a:lovekill:1266452036740972645>' : '<a:VH_lovekill:1266452085457682483>'} | ${user} was overwhelmed by the cuteness of ${killer} and died.`,
        (user, killer) => `${Math.random() < 0.5 ? '<a:lovekill:1266452036740972645>' : '<a:VH_lovekill:1266452085457682483>'} | ${user} was killed by the sheer beauty of ${killer}.`,
        (user, killer) => `${Math.random() < 0.5 ? '<a:lovekill:1266452036740972645>' : '<a:VH_lovekill:1266452085457682483>'} | ${user} was trapped in a romantic comedy with ${killer} and couldn't handle it.`,
        (user, killer) => `${Math.random() < 0.5 ? '<a:lovekill:1266452036740972645>' : '<a:VH_lovekill:1266452085457682483>'} | ${user} was caught in a passionate moment with ${killer} and died of embarrassment.`
    ],
    action: [
        user => `<a:Hearts:1266451922928533596> | ${user} is writing a love letter.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is picking flowers.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is practicing their confession.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is blushing furiously.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is making a romantic gesture.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is planning a date.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is writing poetry.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is giving someone a gift.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is thinking about their crush.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is making a mixtape.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is serenading someone.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>' }| ${user} is holding hands with someone.`,
        user => `${Math.random() < 0.5 ? '<a:Hearts:1266451922928533596>' : '<a:Hearts:1266451922928533596>'} | ${user} is looking at the stars with someone.`
    ],
    revival: [
        user => `<:Revive:1264960250415681639> | ${user} was revived by a true love's kiss!`,
        user => `<:Revive:1264960250415681639> | ${user} was brought back to life by the power of love.`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by a heartfelt confession.`,
        user => `<:Revive:1264960250415681639> | ${user} was brought back to life by a magical hug.`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by a bouquet of flowers.`,
        user => `<:Revive:1264960250415681639> | ${user} was brought back to life by a love letter.`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by the sight of their crush.`,
        user => `<:Revive:1264960250415681639> | ${user} was brought back to life by a romantic song.`
    ]
};
const atarBirthdayModeQuotes = {
    death: [
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ got surprised by ${killer} with a huge birthday cake. It was too much for them!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ was caught off guard by ${killer} throwing confetti. They were overwhelmed!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ got buried under a pile of birthday presents from ${killer}. They couldn't escape!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ was dancing when ${killer} surprised them with a giant piñata. They couldn't handle it!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ was enjoying the party when ${killer} hit them with a surprise balloon. They were knocked out!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ was singing happy birthday when ${killer} drenched them in punch. They slipped away!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ was cutting the cake when ${killer} made a surprise appearance with a massive gift. They couldn't handle the excitement!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ was blowing out candles when ${killer} popped up with a surprise gift. It was too much!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ was opening presents when ${killer} surprised them with a huge teddy bear. They got buried!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ was enjoying their birthday when ${killer} surprised them with a party cannon. They were overwhelmed!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ was trying to give a toast to Atarrrr when ${killer} popped a balloon, startling them. They fainted!`,
    (user, killer) => `${Math.random() < 0.5 ? '<:cake_janghokhum:1266962896093708351>' : '<a:tk_kill:1266963471086391411>'} | ~~${user}~~ was handing a gift to Atarrrr when ${killer} showered them with confetti. They couldn't handle it!`
],
    action: [
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is dancing and celebrating Atarrrr's birthday!`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is helping set up decorations for Atarrrr's birthday party.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is preparing a surprise for Atarrrr.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is wrapping a gift for Atarrrr.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is blowing up balloons for Atarrrr's birthday.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is baking a birthday cake for Atarrrr.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is writing a birthday card for Atarrrr.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is organizing a game for Atarrrr's birthday party.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is setting up the birthday banner for Atarrrr.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is lighting the candles on Atarrrr's birthday cake.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is arranging flowers for Atarrrr's birthday.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is taking pictures to capture the memories of Atarrrr's birthday.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is handing out party favors at Atarrrr's birthday.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is making a toast to Atarrrr.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is singing happy birthday to Atarrrr.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is playing party games with Atarrrr.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is helping Atarrrr open birthday presents.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is dancing with Atarrrr at the birthday party.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is cheering for Atarrrr as they blow out the candles.`,
    user => `${Math.random() < 0.5 ? '<:birthday:1266963572794327091>' : '<:birthday:1266962627876229122>'} | ${user} is enjoying a piece of birthday cake with Atarrrr.`
],
    revival: [
        user => `🎈 | ${user} found some extra birthday cake and came back to the party!`,
        user => `🎈 | ${user} was revived by a group hug from friends at the party!`,
        user => `🎈 | ${user} got a second wind after some birthday fun and rejoined the celebration!`,
        user => `🎈 | ${user} used a special birthday wish to come back to life!`,
        user => `🎈 | ${user} revived themselves with a sip of party punch!`,
        user => `🎈 | ${user} was brought back to life by the birthday cheer!`,
        user => `🎈 | ${user} revived themselves with a burst of party energy!`,
        user => `🎈 | ${user} was revived by the joy and laughter of the party!`,
        user => `🎈 | ${user} came back to life after hearing Atarrrr's laughter!`,
        user => `🎈 | ${user} was revived by the sound of everyone singing happy birthday to Atarrrr!`,
        user => `🎈 | ${user} got a boost of energy from Atarrrr's birthday wishes and came back to life!`,
        user => `🎈 | ${user} was revived by the excitement of Atarrrr opening their presents!`
    ]
};
const eighteenPlusModeQuotes = {
    death: [
        (user, killer) => `<:gravestone:1265687434222370979> | ~~${user}~~ was fucked to death by ${killer}.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ~~${user}~~ couldn't handle the intense fucking from ${killer} and died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ~~${user}~~ was found dead after a brutal night with ${killer}.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ~~${user}~~ and ${killer} had rough sex that ended in tragedy.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ~~${user}~~ died from being fucked too hard by ${killer}.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ~~${user}~~ was fucked senseless by ${killer} and didn't survive.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ~~${user}~~ was pushed to the edge and beyond by ${killer}, ending fatally.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ~~${user}~~ couldn't survive the intense passion and died with ${killer}.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ~~${user}~~ was fucked aggressively by ${killer} and died.`,
        (user, killer) => `<:gravestone:1265687434222370979> | ~~${user}~~ and ${killer} had an intense session that proved too much to handle.`
    ],
    action: [
        user => `${Math.random() < 0.5 ? '<:4_sexybite:1266843878841909282>' : '<:cutieaaah:1266456982668181565>'} | ${user} is masturbating furiously.`,
        user => `${Math.random() < 0.5 ? '<:4_sexybite:1266843878841909282>' : '<:cutieaaah:1266456982668181565>'} | ${user} is sending explicit nudes.`,
        user => `${Math.random() < 0.5 ? '<:4_sexybite:1266843878841909282>' : '<:cutieaaah:1266456982668181565>'} | ${user} is having dirty talk and getting explicit.`,
        user => `${Math.random() < 0.5 ? '<:4_sexybite:1266843878841909282>' : '<:cutieaaah:1266456982668181565>'} | ${user} is deep into hardcore porn.`,
        user => `${Math.random() < 0.5 ? '<:4_sexybite:1266843878841909282>' : '<:cutieaaah:1266456982668181565>'} | ${user} is sexting furiously, getting turned on.`,
        user => `${Math.random() < 0.5 ? '<:4_sexybite:1266843878841909282>' : '<:cutieaaah:1266456982668181565>'} | ${user} is using intense sex toys.`,
        user => `${Math.random() < 0.5 ? '<:4_sexybite:1266843878841909282>' : '<:cutieaaah:1266456982668181565>'} | ${user} is exploring their deepest fantasies.`,
        user => `${Math.random() < 0.5 ? '<:4_sexybite:1266843878841909282>' : '<:cutieaaah:1266456982668181565>'} | ${user} is having wild, dirty sex.`,
        user => `${Math.random() < 0.5 ? '<:4_sexybite:1266843878841909282>' : '<:cutieaaah:1266456982668181565>'} | ${user} is stripping down and getting ready for action.`,
        user => `${Math.random() < 0.5 ? '<:4_sexybite:1266843878841909282>' : '<:cutieaaah:1266456982668181565>'} | ${user} is caught up in a hot and heavy moment.`
    ],
    revival: [
        user => `<:Revive:1264960250415681639> | ${user} was brought back to life with a deep, passionate fuck.`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by a wild and steamy sex session.`,
        user => `<:Revive:1264960250415681639> | ${user} was brought back to life by an intense climax.`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by a hot and sweaty encounter.`,
        user => `<:Revive:1264960250415681639> | ${user} was brought back with a fiery, lustful kiss.`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by a dirty, naughty surprise.`,
        user => `<:Revive:1264960250415681639> | ${user} was brought back by a lustful and intense gaze.`,
        user => `<:Revive:1264960250415681639> | ${user} was revived by a seductive and sultry whisper.`
    ]
};

const quotes = gameMode === 'gun_gale' ? gunGaleModeQuotes
                : gameMode === 'lovey_dovey' ? loveyDoveyModeQuotes
                : gameMode === '18_plus' ? eighteenPlusModeQuotes
                : gameMode === 'atar_bday' ? atarBirthdayModeQuotes
                : defaultModeQuotes;

    while (alivePlayers.length > 1) {
        const currentRound = alivePlayers.slice();
        const actions = [];

        // Limit actions to 20 users if there are more than 20 alive players
        const playersToInclude = alivePlayers.length > 20 ? 
            currentRound.sort(() => 0.5 - Math.random()).slice(0, 20) : 
            currentRound;

        for (let i = 0; i < playersToInclude.length; i += 2) {
            if (i + 1 < playersToInclude.length) {
                const player1 = playersToInclude[i];
                const player2 = playersToInclude[i + 1];
                const action = Math.random();

                if (action < 0.4) {
                    const killer = Math.random() < 0.5 ? player1 : player2;
                    const victim = killer === player1 ? player2 : player1;
                    actions.push(quotes.death[Math.floor(Math.random() * quotes.death.length)](client.users.cache.get(victim).tag, client.users.cache.get(killer).tag));
                    alivePlayers = alivePlayers.filter(player => player !== victim);
                    deadPlayers.push(victim);
                    kills.set(killer, kills.get(killer) + 1); // Increment killer's kills
                } else {
                    actions.push(quotes.action[Math.floor(Math.random() * quotes.action.length)](client.users.cache.get(player1).tag));
                    actions.push(quotes.action[Math.floor(Math.random() * quotes.action.length)](client.users.cache.get(player2).tag));
                }
            } else {
                actions.push(quotes.action[Math.floor(Math.random() * quotes.action.length)](client.users.cache.get(playersToInclude[i]).tag));
            }
        }

        // Randomly revive players in Revival mode
        if (gameMode === 'revival' && deadPlayers.length > 0 && Math.random() < 0.2) { // 20% chance to trigger a revival round
            const revivalCount = Math.ceil(Math.random() * Math.min(deadPlayers.length, Math.max(players.size / 10, 1))); // Revive a random number of players based on the game size
            const revivedPlayers = [];
            for (let i = 0; i < revivalCount; i++) {
                const revivedPlayer = deadPlayers.splice(Math.floor(Math.random() * deadPlayers.length), 1)[0];
                alivePlayers.push(revivedPlayer);
                revivedPlayers.push(revivedPlayer);
                actions.push(quotes.revival[Math.floor(Math.random() * quotes.revival.length)](client.users.cache.get(revivedPlayer).tag));
            }

            if (revivedPlayers.length > 0) {
                const revivalRoundEmbed = new MessageEmbed()
                    .setColor(client.color)
                    .setTitle('Revival Round')
                    .setDescription(`<:Revive:1264960250415681639> | ${revivedPlayers.length} player(s) have been revived!`);
                await message.channel.send({ embeds: [revivalRoundEmbed] });
            }
        }

        // Create round embed with round number and players left
        const roundEmbed = new MessageEmbed()
            .setColor(client.color)
            .setTitle(`Rumble Round ${roundNumber}`)
      .setFooter(`Mode: ${gameMode}`)      .setDescription(`${actions.join('\n')}\n\nPlayers left: ${alivePlayers.length}`);

        await message.channel.send({ embeds: [roundEmbed] });
        await sleep(20000); // 20 seconds between rounds

        roundNumber++; // Increment round number
    }

    // Winner announcement
    const winner = alivePlayers[0];
    const winnerUser = client.users.cache.get(winner);
    const winnerEmbed = new MessageEmbed()
        .setColor(client.color)
        .setTitle('Rumble Game Winner')
        .setDescription(`<:winner:1264962193242460283> | ${client.users.cache.get(winner).tag} is the last person standing!`);

    await message.channel.send({ content: `${winnerUser}`, embeds: [winnerEmbed] });

    // Display top 3 killers
    const topKillers = [...kills.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id, count], index) => `\`${index + 1}.\` ${client.users.cache.get(id).tag} with ${count} kill${count !== 1 ? 's' : ''}`);

    const topKillersEmbed = new MessageEmbed()
        .setColor(client.color)
        .setTitle('Rumble Game Top Killers')
        .setDescription(`<a:a_y_trophy:1264960087324098612> __Top Killers:__\n${topKillers.join('\n')}`);

    await message.channel.send({ embeds: [topKillersEmbed] });

    players.clear();
    kills.clear();
    activeGames.delete(message.channel.id); // Mark the game as finished
}

function leaveRumble(client, message) {
    if (players.has(message.author.id)) {
        players.delete(message.author.id);
        message.channel.send(`${message.author.tag} has left the rumble.`);
    } else {
        message.channel.send('You are not currently in the rumble.');
    }
}