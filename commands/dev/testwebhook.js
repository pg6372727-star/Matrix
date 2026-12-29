



const { MessageEmbed } = require('discord.js');
const axios = require('axios');

module.exports = {
    name: 'testwebhook',
    aliases: ['thook'],
    category: 'owner',
    run: async (client, message, args) => {
        // Array of owner/user IDs who can use this command
        const allowedOwners = ['1125130243045326949', '677952614390038559'];
        
        // Check if the user running the command is in the allowed list
        if (!allowedOwners.includes(message.author.id)) return;

        // Your webhook URL (replace with your own Discord webhook URL)
        const webhookUrl = 'PUT_YOUR_WEBHOOK_URL_HERE';

        // Attempt to send a test message to the webhook
        try {
            await axios.post(webhookUrl, {
                content: 'This is a test message from your Discord bot!'
            });

            // Send a confirmation message
            message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`Test message sent successfully to the webhook.`)
                ]
            });
        } catch (error) {
            console.error('Error sending message to webhook:', error);

            // Send an error message
            message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor(client.color)
                        .setDescription(`Failed to send test message to the webhook.`)
                ]
            });
        }
    }
};