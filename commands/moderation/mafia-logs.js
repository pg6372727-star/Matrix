const { MessageEmbed } = require('discord.js');

module.exports = {
    name: 'logs',
    aliases: ["logs"],
    cooldown: 5,
    category: 'mod',
    run: async (client, message, args) => {
        const embed = new MessageEmbed().setColor(client.color);

        const hasManageGuildPermission = message.member.permissions.has('MANAGE_GUILD');
        const managerRole = await client.db.get(`mafialogs_manager_role_${message.guild.id}`);
        const hasManagerRole = message.member.roles.cache.some(role => role.id === managerRole);

        if (!hasManageGuildPermission && !hasManagerRole) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `${client.emoji.cross} | You need the ${managerRole ? `<@&${managerRole}>` : 'mafialogs manager role'} role to use this command or \`MANAGE_GUILD\` permissions.`
                    ),
                ],
            });
        }

        let prefix = message.guild.prefix || '&'; // Correct way to define default prefix
        const option = args[0];
        const logStatus = await client.db.get(`mafialogs_${message.guild.id}`);
        const logChannel = await client.db.get(`mafialogs_channel_${message.guild.id}`);

        if (!option || !['enable', 'disable', 'channel', 'config', 'manager'].includes(option)) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `${client.emoji.cross} | Invalid option.
Use:
• \`${prefix}mafialogs enable\`
• \`${prefix}mafialogs disable\` 
• \`${prefix}mafialogs channel <channel>\`
• \`${prefix}mafialogs config\`
• \`${prefix}mafialogs manager <add|remove> <role>\`.`
                    ),
                ],
            });
        }

        if (option === 'enable') {
            if (!logChannel) {
                return message.channel.send({
                    embeds: [
                        embed.setDescription(
                            `${client.emoji.cross} | You must first set the mafia logs channel before enabling logs. Use \`${prefix}mafialogs channel <channel>\` to set it.`
                        ),
                    ],
                });
            }

            if (logStatus) {
                return message.channel.send({
                    embeds: [
                        embed.setDescription(`${client.emoji.tick} | Mafia logs are already enabled.`),
                    ],
                });
            }

            await client.db.set(`mafialogs_${message.guild.id}`, true);
            return message.channel.send({
                embeds: [
                    embed.setDescription(`${client.emoji.tick} | Mafia logs have been enabled.`),
                ],
            });
        } else if (option === 'disable') {
            if (!logStatus) {
                return message.channel.send({
                    embeds: [
                        embed.setDescription(`${client.emoji.cross} | Mafia logs are already disabled.`),
                    ],
                });
            }

            await client.db.set(`mafialogs_${message.guild.id}`, false);
            return message.channel.send({
                embeds: [
                    embed.setDescription(`${client.emoji.tick} | Mafia logs have been disabled.`),
                ],
            });
        } else if (option === 'channel') {
            const channel = message.mentions.channels.first();
            if (!channel) {
                return message.channel.send({
                    embeds: [
                        embed.setDescription(`${client.emoji.cross} | Please mention a valid channel.`),
                    ],
                });
            }

            await client.db.set(`mafialogs_channel_${message.guild.id}`, channel.id);
            return message.channel.send({
                embeds: [
                    embed.setDescription(`${client.emoji.tick} | Mafia logs channel set to ${channel}.`),
                ],
            });
        } else if (option === 'config') {
            const logChannelName = logChannel ? `<#${logChannel}>` : 'Not set';
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `**Mafia Logs Configuration**\n` +
                        `**Status:** ${logStatus ? 'Enabled' : 'Disabled'}\n` +
                        `**Channel:** ${logChannelName}\n` +
                        `**Manager Role:** ${managerRole ? `<@&${managerRole}>` : 'Not set'}`
                    ),
                ],
            });
        } else if (option === 'manager') {
            const action = args[1];
            let role = message.mentions.roles.first() || message.guild.roles.cache.get(args[2]);

            // If role is still null, try fetching by role ID again
            if (!role) {
                role = message.guild.roles.cache.find(r => r.id === args[2]);
            }

            // If role is still null after fetching by ID
            if (!role) {
                return message.channel.send({
                    embeds: [
                        embed.setDescription(
                            `${client.emoji.cross} | Invalid role. Please mention a valid role or provide a valid role ID.`
                        ),
                    ],
                });
            }

            if (!['add', 'remove'].includes(action)) {
                return message.channel.send({
                    embeds: [
                        embed.setDescription(
                            `${client.emoji.cross} | Invalid option. Use \`${prefix}mafialogs manager add <role>\` or \`${prefix}mafialogs manager remove <role>\`.`
                        ),
                    ],
                });
            }

            if (action === 'add') {
                await client.db.set(`mafialogs_manager_role_${message.guild.id}`, role.id);
                return message.channel.send({
                    embeds: [
                        embed.setDescription(`${client.emoji.tick} | Mafia logs manager role set to ${role}.`),
                    ],
                });
            } else if (action === 'remove') {
                await client.db.delete(`mafialogs_manager_role_${message.guild.id}`);
                return message.channel.send({
                    embeds: [
                        embed.setDescription(`${client.emoji.tick} | Mafia logs manager role removed.`),
                    ],
                });
            }
        }
    },
};