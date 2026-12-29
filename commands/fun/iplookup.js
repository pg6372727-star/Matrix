const axios = require('axios');
const { MessageEmbed } = require('discord.js');
const { isIP } = require('validator');
const cooldowns = new Map();

module.exports = {
    name: 'iplookup',
    category: 'utility',
    description: 'Get detailed information about an IP address',
    usage: '<IPv4/IPv6 address>',
    cooldown: 15,
    run: async (client, message, args) => {
        // Cooldown check
        if (cooldowns.has(message.author.id)) {
            const expirationTime = cooldowns.get(message.author.id) + 15000;
            if (Date.now() < expirationTime) {
                return message.reply({
                    embeds: [
                        new MessageEmbed()
                            .setColor('#FF0000')
                            .setDescription(`⏳ Please wait ${((expirationTime - Date.now())/1000).toFixed(1)}s before another lookup`)
                    ]
                });
            }
        }
        cooldowns.set(message.author.id, Date.now());
        setTimeout(() => cooldowns.delete(message.author.id), 15000);

        // Validate input
        if (!args[0]) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setColor('#FFA500')
                        .setTitle('🔍 Missing Input')
                        .setDescription('Please provide an IP address\nExample: `!iplookup 1.1.1.1`')
                ]
            });
        }

        const ip = args[0];
        if (!isIP(ip)) {
            return message.reply({
                embeds: [
                    new MessageEmbed()
                        .setColor('#FF0000')
                        .setTitle('❌ Invalid IP')
                        .setDescription('Please provide a valid IPv4 or IPv6 address')
                ]
            });
        }

        try {
            const { data } = await axios.get(`http://ip-api.com/json/${ip}?fields=66846719`);
            
            if (data.status === 'fail') {
                return message.reply({
                    embeds: [
                        new MessageEmbed()
                            .setColor('#FF0000')
                            .setTitle('Lookup Failed')
                            .setDescription(`**Reason:** ${data.message || 'Unknown error'}`)
                    ]
                });
            }

            // Build embed
            const embed = new MessageEmbed()
                .setColor('#2ECC71')
                .setTitle(`🌐 IP Information - ${ip}`)
                .setThumbnail(`https://flagcdn.com/h60/${data.countryCode.toLowerCase()}.png`)
                .addFields(
                    { name: '📍 Location', value: [
                        `**Country:** ${data.country} (${data.countryCode})`,
                        `**Region:** ${data.regionName} (${data.region})`,
                        `**City:** ${data.city} (${data.zip})`,
                        `**Coordinates:** [${data.lat}, ${data.lon}](https://maps.google.com/?q=${data.lat},${data.lon})`
                    ].join('\n') },
                    { name: '📡 Network', value: [
                        `**ISP:** ${data.isp}`,
                        `**AS:** ${data.as}`,
                        `**Organization:** ${data.org}`,
                        `**Reverse DNS:** ${data.reverse}`
                    ].join('\n'), inline: true },
                    { name: '⏱️ Time', value: [
                        `**Timezone:** ${data.timezone}`,
                        `**Offset:** UTC${data.offset >= 0 ? '+' : ''}${data.offset/3600}`,
                        `**Current Time:** ${new Date().toLocaleString('en-US', { timeZone: data.timezone })}`
                    ].join('\n'), inline: true }
                )
                .setFooter({
                    text: 'Privacy Notice: IP lookups are logged',
                    iconURL: client.user.displayAvatarURL()
                });

            message.reply({ embeds: [embed] });

        } catch (error) {
            console.error('IP Lookup Error:', error);
            message.reply({
                embeds: [
                    new MessageEmbed()
                        .setColor('#FF0000')
                        .setTitle('API Error')
                        .setDescription('Failed to retrieve IP information')
                ]
            });
        }
    }
};