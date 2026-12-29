const { MessageEmbed, Collection } = require('discord.js');

const cooldowns = new Collection();

module.exports = {
    name: 'dance',
    aliases: [],
    category: 'fun',
    premium: false,
    usage: '$dance',
    run: async (client, message, args) => {
        const cooldownTime = 5000; // 5 seconds in milliseconds
        const authorId = message.author.id;

        // Check if the user is on cooldown
        if (cooldowns.has(authorId)) {
            const expirationTime = cooldowns.get(authorId) + cooldownTime;
            if (Date.now() < expirationTime) {
                const timeLeft = ((expirationTime - Date.now()) / 1000).toFixed(1);
                return message.reply(`<a:gears:1311940359974031371> | You need to wait **${timeLeft}** seconds before using this command again.`);
            }
        }

        // Set cooldown for the user
        cooldowns.set(authorId, Date.now());
        setTimeout(() => cooldowns.delete(authorId), cooldownTime);

        // Expanded list of dance GIFs
        const danceGifs = [
            'https://media.giphy.com/media/l0HlQ7LRalS6zHdwQ/giphy.gif',
            'https://media.giphy.com/media/3o85xnoIXebk3xYx6Q/giphy.gif',
            'https://media.giphy.com/media/xUOwGchL6sZWMf3kqI/giphy.gif',
            'https://media.giphy.com/media/TdfyKrN7HGTIY/giphy.gif',
            'https://media.giphy.com/media/26AHONQ79FdWZhAI0/giphy.gif',
            'https://media.giphy.com/media/Z9cGKv0dKShNLzx17U/giphy.gif',
            'https://media.giphy.com/media/3orieTShFIfhc2d0HC/giphy.gif',
            'https://media.giphy.com/media/3o7aCTfyhYawdOXcFW/giphy.gif',
            'https://media.giphy.com/media/fod7kDB8hX2qsUwnG6/giphy.gif',
            'https://media.giphy.com/media/26AHONQ79FdWZhAI0/giphy.gif',
            'https://media.giphy.com/media/l3q2YFqzqBGRNgm52/giphy.gif',
            'https://media.giphy.com/media/YnkMcHgNIMW4Yfmjxr/giphy.gif',
            'https://media.giphy.com/media/3oEdv3Ul6DaRfvb0dq/giphy.gif',
            'https://media.giphy.com/media/h5NxNwW4vsvVmtUryK/giphy.gif',
            'https://media.giphy.com/media/h4OGa0npayrRq/giphy.gif',
            'https://media.giphy.com/media/VbnUQpnihPSIgIXuZv/giphy.gif'
        ];

        // Select a random dance GIF
        const danceGif = danceGifs[Math.floor(Math.random() * danceGifs.length)];

        // Create an embed to display the dance action
        const embed = new MessageEmbed()
            .setColor('#000000')
            .setTitle(`${message.author.username} is dancing! 💃🕺`)
            .setImage(danceGif)
            .setFooter(`Requested by ${message.author.tag}`, message.author.displayAvatarURL({ dynamic: true }));

        // Send the embed to the channel
        message.channel.send({ embeds: [embed] });
    },
};
