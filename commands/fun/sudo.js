

const { WebhookClient, MessageEmbed } = require('discord.js');

module.exports = {
    name: 'sudo',
    category: 'fun',
    description: 'Make a user send a specified message.',
    usage: 'sudo @MEMBER <TEXT>',

    run: async (client, message, args) => {
        // Check if a user is mentioned
        if (!args[0] || !message.mentions.users.first()) {
            return message.channel.send('Please mention a user to sudo.');
        }

        // Check if there is text to be sent
        if (args.length < 2) {
            return message.channel.send('Please provide the message to be sent.');
        }

        // Get the mentioned user
        const target = message.mentions.members.first();
        const username = target.nickname || target.user.username;
        const avatarURL = target.user.displayAvatarURL({ dynamic: true });
        const sudoMessage = args.slice(1).join(' ');

        try {
            // Delete the user's command message
            await message.delete();

            // Create a webhook
            const webhook = await message.channel.createWebhook(username, {
                avatar: avatarURL
            });

            // Send the sudo message using the webhook
            await webhook.send(sudoMessage);

            // Delete the webhook
            await webhook.delete();
        } catch (error) {
            console.error(error);
            message.channel.send('An error occurred while trying to execute the sudo command.');
        }
    }
};