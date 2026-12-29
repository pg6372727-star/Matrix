const { MessageEmbed } = require('discord.js');

const cooldowns = new Map(); // Store cooldown timestamps

module.exports = {
    name: 'horney',
    aliases: ['horny', 'hlevel'],
    category: 'fun',
    premium: false,
    usage: 'horney <@user>',
    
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

        // Get the mentioned user or default to the message author
        const user = message.mentions.users.first() || message.author;

        // Generate a random horniness percentage (0-6969)
        const hornyPercentage = Math.floor(Math.random() * 6970);

        // Create an embed message
        const embed = new MessageEmbed()
            .setColor('#FF69B4') // Fun pink color
            .setTitle('🥵 About your horniness')
            .setDescription(`**${user.username}** is **${hornyPercentage}% Horny** 😳`)
            .setFooter(`How horny are you? - ${message.author.username}`);

        // Send the embed to the channel
        message.channel.send({ embeds: [embed] });
    },
};
