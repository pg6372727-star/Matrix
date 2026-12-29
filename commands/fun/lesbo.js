const { MessageEmbed } = require('discord.js');

const cooldowns = new Map(); // Store cooldown timestamps

module.exports = {
    name: 'lesbo',
    aliases: ['lesbian', 'gaymeter'],
    category: 'fun',
    premium: false,
    usage: 'lesbo <@user>',
    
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

        // Generate a random lesbian percentage (0-1000)
        const lesboPercentage = Math.floor(Math.random() * 1001);

        // Create an embed message
        const embed = new MessageEmbed()
            .setColor('#FF69B4') // Fun pink color
            .setTitle('🏳️‍🌈 Lesbian Meter')
            .setDescription(`**${user.username}** is **${lesboPercentage}% Lesbian** 🌈`)
            .setFooter(`How lesbian are you? - ${message.author.username}`);

        // Send the embed to the channel
        message.channel.send({ embeds: [embed] });
    },
};
