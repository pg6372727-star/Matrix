const { Message, Client, MessageEmbed } = require('discord.js');

const cooldowns = new Map(); // To store cooldowns for each user

module.exports = {
    name: 'wizz',
    aliases: ['wizz'],
    category: 'fun',
    premium: false,

    /**
     *
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const userId = message.author.id; // Get the ID of the user who invoked the command
        const now = Date.now(); // Get the current timestamp
        const cooldownAmount = 10000; // 10 seconds cooldown

        // Check if the user is on cooldown
        if (cooldowns.has(userId)) {
            const expirationTime = cooldowns.get(userId) + cooldownAmount;

            if (now < expirationTime) {
                const timeLeft = (expirationTime - now) / 1000; // Calculate remaining time in seconds
                return message.reply(`<:matrixx_cross:1303862206999298138> | Please wait ${timeLeft.toFixed(1)} more seconds before using this command again.`);
            }
        }

        // Set the cooldown for the user and schedule removal after 10 seconds
        cooldowns.set(userId, now);
        setTimeout(() => cooldowns.delete(userId), cooldownAmount);

        // Send initial messages simulating actions
        await message.channel.send('<a:gears:1311940359974031371> | Deleting all channels... Please wait.');
        await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
        await message.channel.send('<a:gears:1311940359974031371> | All channels have been deleted successfully.');

        await message.channel.send('<a:gears:1311940359974031371> | Deleting all roles... This may take a moment.');
        await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
        await message.channel.send('<a:gears:1311940359974031371> | All roles have been deleted successfully.');

        await message.channel.send('<a:gears:1311940359974031371> | Installing ban wave... Please hold on.');
        await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
        await message.channel.send('<a:gears:1311940359974031371> | Ban wave installation in progress...');
        await new Promise(resolve => setTimeout(resolve, 1000)); // 1 second delay
        await message.channel.send('<:matrixx_tick:1303862364956921899> | Ban wave installation complete.');

        // Wait for 2 seconds before sending the final embed message
        await new Promise(resolve => setTimeout(resolve, 2000)); // 2 seconds delay

        // Create the final embed message
        const embed = new MessageEmbed()
            .setColor('#00FF00') // Green color for success
            .setTitle('Wizz Successful!')
            .setDescription('<:matrixx_tick:1303862364956921899> | Successfully wizzed everyone in the server! (This is a fake wizz)')
            .setFooter('No channels or roles were actually deleted.');

        // Send the final embed message
        await message.channel.send({ embeds: [embed] });

        // Optional: Delete the original command message
        message.delete().catch(error => console.error('Error deleting message:', error));
    },
};
