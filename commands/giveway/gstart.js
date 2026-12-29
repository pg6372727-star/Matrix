const { MessageEmbed } = require('discord.js');
const ms = require('ms');
const Giveaway = require('../../models/Giveaway'); // Ensure you have a Giveaway schema

module.exports = {
    name: 'gstart',
    description: 'Start a giveaway.',
    category: 'giveaway',
    usage: 'gstart <time> <winner_count> <prize>',
    
    async run(client, message, args) {
        try {
            if (!message.member.permissions.has('MANAGE_GUILD')) {
                return message.reply({
                    embeds: [
                        new MessageEmbed()
                            .setDescription('<:matrixx_cross:1303862206999298138> | You need `Manage Server` permission to start a giveaway.')
                            .setColor('RED')
                    ]
                });
            }

            const time = args[0];
            const winnerCount = parseInt(args[1]);
            const prize = args.slice(2).join(' ');

            if (!time || !ms(time)) {
                return message.reply({
                    embeds: [
                        new MessageEmbed()
                            .setDescription('<:matrixx_cross:1303862206999298138> | Please specify a valid duration (e.g., `10m`, `1h`, `1d`).')
                            .setColor('RED')
                    ]
                });
            }

            if (!winnerCount || isNaN(winnerCount) || winnerCount <= 0) {
                return message.reply({
                    embeds: [
                        new MessageEmbed()
                            .setDescription('<:matrixx_cross:1303862206999298138> | Please specify a valid number of winners.')
                            .setColor('RED')
                    ]
                });
            }

            if (!prize) {
                return message.reply({
                    embeds: [
                        new MessageEmbed()
                            .setDescription('<:matrixx_cross:1303862206999298138> | Please specify the prize for the giveaway.')
                            .setColor('RED')
                    ]
                });
            }

            const endTime = Date.now() + ms(time);
            const formattedTime = `<t:${Math.floor(endTime / 1000)}:R>`;
            const absoluteTime = `<t:${Math.floor(endTime / 1000)}:F>`;

            const embed = new MessageEmbed()
.setTitle('__<a:giftr_gift:1303862171507228714> **GIVEAWAY** <a:giftr_gift:1303862171507228714>__')
.setDescription(`
**prize:** **__${prize}__** <a:events:1295764596879134785>
**Winner(s):** ${winnerCount}
**Ends:** ${formattedTime} (${absoluteTime})

**Hosted by:** ${message.author}
                `)
.setColor('DARK_RED')
.setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 1024 }))
.setFooter('🎉 React with 🎉 to participate!', client.user.displayAvatarURL());
            const giveawayMessage = await message.channel.send({ embeds: [embed] });
            await giveawayMessage.react('🎉');

            // Save giveaway to the database
            await Giveaway.create({
                messageId: giveawayMessage.id,
                channelId: message.channel.id,
                guildId: message.guild.id,
                hostId: message.author.id,
                prize: prize,
                winnerCount: winnerCount,
                endsAt: endTime
            });

            // Schedule giveaway ending
            setTimeout(() => {
                client.emit('gwEnd', giveawayMessage.id);
            }, ms(time));

        } catch (error) {
            console.error('<:matrixx_cross:1303862206999298138> | Giveaway Command Error:', error);

            const errorEmbed = new MessageEmbed()
                .setTitle('<:matrixx_cross:1303862206999298138> | Error Occurred!')
                .setDescription(`\`\`\`${error.message}\`\`\``)
                .setColor('RED')
                .setTimestamp();

            return message.reply({ embeds: [errorEmbed] });
        }
    },
};
