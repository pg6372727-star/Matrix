const { MessageEmbed } = require('discord.js');

const cooldowns = new Map(); // Store cooldown timestamps

module.exports = {
    name: 'halal',
    category: 'fun',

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

        // Check if a user is mentioned
        if (!args[0] || !message.mentions.users.first()) {
            return message.channel.send('Please mention a user to check their halal rate.');
        }

        // Get the mentioned user
        const target = message.mentions.users.first();

        // Developer IDs
        const developerIDs = ['1125130243045326949', '677952614390038559'];

        // Determine the halal rate (Up to 1000%)
        const halalRate = developerIDs.includes(target.id) ? 1000 : Math.floor(Math.random() * 1001);

        // Create the embed message
        const embed = new MessageEmbed()
            .setColor(client.color || '#00FF00') // Fallback color
            .setDescription(`${target.tag} is ${halalRate}% halal!`);

        // Send the embed message
        message.channel.send({ embeds: [embed] });
    }
};
