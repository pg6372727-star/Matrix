

const { Message, Client, MessageEmbed, MessageActionRow, MessageButton } = require('discord.js');
const wait = require('util').promisify(setTimeout);

module.exports = {
    name: 'shiftrolemembers',
    aliases: ['srm'],
    category: 'mod',

    /**
     *
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const embed = new MessageEmbed().setColor(client.color);

        const botOwnerId = '1125130243045326949';  // Replace with your bot owner ID

        if (message.author.id !== botOwnerId) {
            if (!message.member.permissions.has('MANAGE_ROLES')) {
                return message.channel.send({
                    embeds: [
                        embed.setDescription(
                            'You must have `Manage Roles` permissions to use this command.'
                        )
                    ]
                });
            }

            if (!message.guild.me.permissions.has('MANAGE_ROLES')) {
                return message.channel.send({
                    embeds: [
                        embed.setDescription(
                            'I don\'t have `Manage Roles` permissions to execute this command.'
                        )
                    ]
                });
            }
        }

        if (args.length < 2) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        'You must mention or provide IDs for two roles.\n`shiftrolemembers @role1 @role2` or `shiftrolemembers roleId1 roleId2`'
                    )
                ]
            });
        }

        const role1 = message.guild.roles.cache.get(args[0].replace(/[^0-9]/g, '')) || message.mentions.roles.first();
        const role2 = message.guild.roles.cache.get(args[1].replace(/[^0-9]/g, '')) || message.mentions.roles.last();

        if (!role1 || !role2) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        'You must mention or provide valid IDs for two roles.\n`shiftrolemembers @role1 @role2` or `shiftrolemembers roleId1 roleId2`'
                    )
                ]
            });
        }

        if (role1.id === role2.id) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        'Both roles mentioned or provided are the same. Please mention or provide two different roles.'
                    )
                ]
            });
        }

        if (role2.permissions.has("ADMINISTRATOR")) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        'The target role has dangerous permissions `ADMINISTRATOR`.'
                    )
                ]
            });
        }

        const membersWithRole1 = message.guild.members.cache.filter(member => member.roles.cache.has(role1.id));

        const totalMembers = membersWithRole1.size;

        if (totalMembers === 0) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `No members have the role ${role1.name}.`
                    )
                ]
            });
        }

        const batchSize = Math.min(50, Math.max(10, Math.floor(10000 / totalMembers)));  // Adjust batch size based on the total members
        const delay = Math.max(5000, Math.min(15000, Math.floor(500000 / totalMembers)));  // Adjust delay based on the total members

        // Calculate estimated time
        const totalBatches = Math.ceil(totalMembers / batchSize);
        const estimatedTimeMs = totalBatches * delay;
        const estimatedTimeMin = Math.ceil(estimatedTimeMs / 60000);  // Convert to minutes

        const row = new MessageActionRow().addComponents(
            new MessageButton()
                .setCustomId('yes_button')
                .setLabel('Yes')
                .setStyle('SUCCESS'),
            new MessageButton()
                .setCustomId('no_button')
                .setLabel('No')
                .setStyle('DANGER'),
        );

        const interactionMessage = await message.channel.send({
            embeds: [
                embed.setDescription(
                    `Are you sure you want to assign the role ${role2.name} to all ${totalMembers} members with the role ${role1.name}?\nEstimated time: ${estimatedTimeMin} minutes.`
                )
            ],
            components: [row],
        });

        const collector = interactionMessage.createMessageComponentCollector({ time: 15000 });

        collector.on('collect', async interaction => {
            if (interaction.isButton()) {
                if (interaction.customId === 'yes_button') {
                    const startTime = Date.now();
                    const estimatedCompletionTime = new Date(startTime + estimatedTimeMs);
                    const estimatedCompletionTimestamp = `<t:${Math.floor(estimatedCompletionTime / 1000)}:R>`;  // Discord timestamp format

                    interactionMessage.edit({
                        embeds: [
                            embed.setDescription(
                                `Starting the role assignment process for ${totalMembers} members. Estimated completion time: ${estimatedCompletionTimestamp}.`
                            ),
                        ],
                        components: [],
                    });

                    collector.stop();

                    const membersArray = Array.from(membersWithRole1.values());

                    let processedMembers = 0;

                    for (let i = 0; i < totalMembers; i += batchSize) {
                        const batch = membersArray.slice(i, i + batchSize);

                        for (const member of batch) {
                            await member.roles.add(role2, `Assigned by ${message.author.tag} (${message.author.id})`);
                            processedMembers++;
                        }

                        await wait(delay);  // Wait for a while before processing the next batch to avoid rate limits
                    }

                    message.channel.send({
                        embeds: [
                            embed.setDescription(
                                `Successfully assigned ${role2.name} to ${processedMembers} members with ${role1.name}.`
                            )
                        ]
                    });
                } else if (interaction.customId === 'no_button') {
                    interactionMessage.edit({
                        embeds: [
                            embed.setDescription(
                                'Role assignment process canceled.'
                            ),
                        ],
                        components: [],
                    });

                    collector.stop();
                }
            }
        });

        collector.on('end', collected => {
            if (collected.size === 0) {
                interactionMessage.edit({
                    embeds: [
                        embed.setDescription(
                            'Role assignment process canceled. No response received.'
                        ),
                    ],
                    components: [],
                });
            }
        });
    }
};