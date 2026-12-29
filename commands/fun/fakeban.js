const { Message, Client } = require('discord.js');

const cooldowns = new Map(); // Store cooldown timestamps

module.exports = {
    name: 'fakeban',
    aliases: ['fban'],
    category: 'mod',
    premium: false,

    /**
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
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
        const target = message.mentions.users.first();
        if (!target) {
            return message.reply('<:matrixx_cross:1303862206999298138> | **Provide a valid user for Fakeban**');
        }

        // Send the fake ban confirmation message
        message.channel.send(`${client.emoji.tick} | Successfully banned **<@${target.id}>** from the server (This is a fake ban LMAO)`);

        // Optional: Delete the original command message
        message.delete().catch(error => console.error('Error deleting message:', error));
    },
};
