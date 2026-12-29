const { MessageEmbed, MessageActionRow, MessageButton } = require('discord.js');

module.exports = {
    name: 'invite',
    aliases: ['i'],
    category: 'info',
    premium: true,

    run: async (client, message, args) => {
        const row = new MessageActionRow().addComponents(
            new MessageButton()
                .setLabel('Invite')
                .setStyle('LINK')
                .setURL(`https://discord.com/api/oauth2/authorize?client_id=${client.user.id}&permissions=8&scope=bot`),
            new MessageButton()
                .setLabel('Support')
                .setStyle('LINK')
                .setURL('https://discord.gg/uxwbXCkndv')
        );

        const embed = new MessageEmbed()
            .setColor(client.color)
            .setTitle('**Matrix Invite & Support**')
            .setDescription(
                `<:820079088193503243:1341804792993022004> ** [Matrix - Invite Bot](https://discord.com/api/oauth2/authorize?client_id=${client.user.id}&permissions=8&scope=bot)\n**` +
                `<:820079088193503243:1341804792993022004> ** [matrix - Support](https://discord.gg/uxwbXCkndv)**`
            )
            .setFooter(`Requested by ${message.author.tag}`, message.author.displayAvatarURL({ dynamic: true }));

        message.channel.send({ embeds: [embed], components: [row] });
    }
};
