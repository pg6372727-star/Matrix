const { MessageEmbed } = require('discord.js');

const ownerIDs = ['1125130243045326949', '1291126175971938421'];
module.exports = {
    name: 'globalban',
    aliases: ['gb', 'mxtrix'],
    category: 'owner',
    description: 'Globally ban a user from all servers the bot is in.',
    usage: '<@user/user ID>',
    run: async (client, message, args) => {
        if (!ownerIDs.includes(message.author.id)) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('RED')
                        .setDescription('<:matrixx_cross:1303862206999298138> | You are not authorized to use this command.')
                ]
            });
        }

        let userId = args[0]?.replace(/[^0-9]/g, ''); // Extract numeric user ID
        if (!userId || !/^[0-9]{17,19}$/.test(userId)) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('RED')
                        .setDescription('<:matrixx_cross:1303862206999298138> | Please provide a valid user mention or ID.')
                ]
            });
        }

        const guilds = client.guilds.cache;
        let successCount = 0;
        let failureCount = 0;
        let failedGuilds = [];

        for (const [_, guild] of guilds) {
            try {
                const member = await guild.members.fetch(userId).catch(() => null);
                if (member) {
                    await guild.members.ban(userId, {
                        reason: "User has been globally banned due to repeated and severe violations of Discord's terms of service, including but not limited to harassment, nuking, spamming, distributing malicious content, and engaging in activities that undermine the safety and well-being of the Discord community. This global ban is a result of a pattern of behavior that is deemed unacceptable, and it is necessary to ensure the integrity and security of multiple servers on the platform."
                    });
                    successCount++;
                    message.channel.send(`<:matrixx_tick:1303862364956921899> | Successfully banned from **${guild.name}**`);
                } else {
                    failureCount++;
                    failedGuilds.push(guild.name);
                }
            } catch (err) {
                console.error(`Error banning user in ${guild.name}:`, err);
                failureCount++;
                failedGuilds.push(guild.name);
            }
        }

        const summaryEmbed = new MessageEmbed()
            .setColor('BLUE')
            .setTitle('Global Ban Summary')
            .setDescription(`Global ban process completed:\n- **Successfully banned**: ${successCount} guild(s)\n- **Failed to ban**: ${failureCount} guild(s)`)
            .addField('Failed Guilds', failedGuilds.length > 0 ? failedGuilds.join(', ') : 'None');

        return message.channel.send({ embeds: [summaryEmbed] });
    }
};