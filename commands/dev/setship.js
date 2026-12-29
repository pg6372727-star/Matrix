



const { MessageEmbed } = require('discord.js');
const { ship, customShipRates } = require(`${process.cwd()}/commands/fun/ship.js`);

module.exports = {
    name: 'setship',
    category: 'owner',
    run: async (client, message, args) => {
        // Check if the message author is the bot developer
        const developerID = ['1125130243045326949']; // Replace with your actual developer ID
        if (message.author.id !== developerID) {
            return message.channel.send('You do not have permission to use this command.');
        }

        // Check if the correct number of arguments is provided
        if (args.length < 3 || message.mentions.users.size < 2) {
            return message.channel.send('Usage: setship @user1 @user2 <percentage>');
        }

        const user1 = message.mentions.users.first();
        const user2 = message.mentions.users.last();
        const percentage = parseInt(args[args.length - 1], 10);

        // Validate the percentage
        if (isNaN(percentage) || percentage < 0 || percentage > 100) {
            return message.channel.send('Please provide a valid percentage between 0 and 100.');
        }

        // Generate a unique key for the users (sorted IDs)
        const shipKey = [user1.id, user2.id].sort().join('-');

        // Set the custom ship rate
        customShipRates.set(shipKey, percentage);

        // Create and send the confirmation embed message
        const embed = new MessageEmbed()
            .setColor(client.color)
            .setDescription(`Custom ship percentage set! ${user1.tag} and ${user2.tag} are now ${percentage}% compatible!`);

        message.channel.send({ embeds: [embed] });
    }
};