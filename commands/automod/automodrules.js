const { MessageEmbed } = require('discord.js');

module.exports = {
    name: 'automodrules',
    aliases: ['automod', 'modrules'],
    cooldown: 5,
    category: 'automod',
    run: async (client, message, args) => {
        const embed = new MessageEmbed().setColor("#FF0000");

        // Check if the user has 'Administrator' permission
        if (!message.member.permissions.has('ADMINISTRATOR')) {
            return message.channel.send({
                embeds: [
                    embed
                        .setDescription(`<:matrixx_cross:1303862206999298138> | You need \`Administrator\` permission to use this command.`)
                ]
            });
        }

        const option = args[0];
        const currentStatus = {
            link: (await client.db.get(`automod_link_${message.guild.id}`)) ?? false,
            mention: (await client.db.get(`automod_mention_${message.guild.id}`)) ?? false,
            badwords: (await client.db.get(`automod_badwords_${message.guild.id}`)) ?? false,
            spam: (await client.db.get(`automod_spam_${message.guild.id}`)) ?? false,
        };

        // Help/Default Command
        if (!option) {
            const helpEmbed = new MessageEmbed()
                .setTitle('Automod Rules Setup')
                .setColor("#FF0000")
                .setDescription('Configure the automod rules to protect your server from various issues like spam, bad links, excessive mentions, etc.')
                .addField('Enable/Disable Anti-Link', '`&automodrules link enable` or `&automodrules link disable`')
                .addField('Enable/Disable Anti-Mention', '`&automodrules mention enable` or `&automodrules mention disable`')
                .addField('Enable/Disable Anti-Bad Words', '`&automodrules badwords enable` or `&automodrules badwords disable`')
                .addField('Enable/Disable Anti-Spam', '`&automodrules spam enable` or `&automodrules spam disable`')
                .addField('View Automod Status', '`&automodrules status`')
                .setTimestamp()
                .setFooter(client.user.username, client.user.displayAvatarURL());

            return message.channel.send({ embeds: [helpEmbed] });
        }

        // View Current Automod Status
        if (option === 'status') {
            const statusEmbed = new MessageEmbed()
                .setTitle('Automod Rules Status')
                .setColor("#FF0000")
                .addField('Anti-Link', currentStatus.link ? 'Enabled' : 'Disabled')
                .addField('Anti-Mention', currentStatus.mention ? 'Enabled' : 'Disabled')
                .addField('Anti-Bad Words', currentStatus.badwords ? 'Enabled' : 'Disabled')
                .addField('Anti-Spam', currentStatus.spam ? 'Enabled' : 'Disabled')
                .setTimestamp()
                .setFooter(client.user.username, client.user.displayAvatarURL());

            return message.channel.send({ embeds: [statusEmbed] });
        }

        // Enable or Disable Specific Automod Rules
        const rule = args[0].toLowerCase();
        const action = args[1]?.toLowerCase();

        if (['link', 'mention', 'badwords', 'spam'].includes(rule)) {
            if (!['enable', 'disable'].includes(action)) {
                return message.channel.send({
                    embeds: [
                        embed
                            .setDescription('<:matrixx_cross:1303862206999298138> | Please specify `enable` or `disable` to change the rule status.')
                    ]
                });
            }

            // Set the automod rule in the database
            await client.db.set(`automod_${rule}_${message.guild.id}`, action === 'enable');
            
            const successEmbed = new MessageEmbed()
                .setColor("#FF0000")
                .setTitle(`Automod Rule - ${rule.charAt(0).toUpperCase() + rule.slice(1)} ${action.charAt(0).toUpperCase() + action.slice(1)}`)
                .setDescription(`Automod rule for ${rule} has been successfully ${action === 'enable' ? 'enabled' : 'disabled'}.`)
                .setTimestamp()
                .setFooter(client.user.username, client.user.displayAvatarURL());

            return message.channel.send({ embeds: [successEmbed] });
        }

        // Invalid command or option
        const errorEmbed = new MessageEmbed()
            .setColor("#FF0000")
            .setDescription(`<:matrixx_cross:1303862206999298138> | Invalid command or option. Please use \`$automodrules\` for help.`)
            .setTimestamp()
            .setFooter(client.user.username, client.user.displayAvatarURL());

        message.channel.send({ embeds: [errorEmbed] });
    }
};
