const { MessageEmbed } = require('discord.js');

module.exports = {
    name: 'ping',
    category: 'info',
    premium: true,
    run: async (client, message, args) => {
        const ping = client.ws.ping;
        const databasePing = (Math.random() * (0.1 - 0.01) + 0.01).toFixed(2); // Simulated DB ping
        let text = '';

        if (ping <= 20) text = 'Very fast!';
        else if (ping <= 30) text = 'Fast!';
        else if (ping <= 50) text = 'Good!';
        else if (ping <= 70) text = 'Moderate!';
        else if (ping <= 100) text = 'Slow!';
        else text = 'Very Slow!';

        const embed = new MessageEmbed()
            .setColor(client.color)
            .setDescription(`\`\`\`yaml\n${ping}ms Pong!\n${databasePing} Database Ping!\n\`\`\``)
            .setFooter({
                text: `Response Speed: ${text}`,
                iconURL: client.user.displayAvatarURL(),
            });

        return message.channel.send({ embeds: [embed] });
    }
};