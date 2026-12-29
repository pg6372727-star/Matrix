const { MessageEmbed } = require('discord.js');

const cooldowns = new Map(); // Store cooldown timestamps

module.exports = {
    name: 'dick',
    aliases: ['loda', 'lund'],
    category: 'fun',
    premium: false,

    run: async (client, message, args) => {
        const userId = message.author.id;

        // Cooldown check
        if (cooldowns.has(userId)) {
            const expirationTime = cooldowns.get(userId) + 5000; // 5 seconds cooldown
            if (Date.now() < expirationTime) {
                const remainingTime = ((expirationTime - Date.now()) / 1000).toFixed(1);
                return message.reply(`<a:gears:1311940359974031371> | Please wait **${remainingTime}s** before using this command again!`);
            }
        }

        // Set cooldown
        cooldowns.set(userId, Date.now());
        setTimeout(() => cooldowns.delete(userId), 5000); // Remove cooldown after 5s

        // Random dick sizes
        const dickEmojis = ['======D', '=======D', '==========D', '====D', '=D', '================D', '==================D', '====D', '=====D', 'Gay !', '=D'];
        const randomDickEmoji = dickEmojis[Math.floor(Math.random() * dickEmojis.length)];

        // Create embed
        const embed = new MessageEmbed()
            .setColor('#000000')
            .setTitle(` **Dick Size for ${message.author.username}** `)
            .setDescription(`The dick size is: ${randomDickEmoji}`);

        message.channel.send({ embeds: [embed] });
    },
};
