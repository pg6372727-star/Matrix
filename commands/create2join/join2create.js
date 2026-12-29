const { Client, MessageEmbed, Permissions } = require('discord.js');

module.exports = {
    name: 'j2csetup',
    description: 'Sets up the Matrix Temp Voice system with Duo, Trio, and Squad Join-to-Create channels.',
    category: 'mod',
    premium: false,
    run: async (client, message, args) => {
        if (!message.member.permissions.has(Permissions.FLAGS.MANAGE_CHANNELS)) {
            return message.channel.send({
                embeds: [
                    new MessageEmbed()
                        .setColor('RED')
                        .setDescription('<:matrixx_cross:1303862206999298138> | You need `Manage Channels` permission to use this command.')
                ]
            });
        }

        let setupMsg = await message.channel.send({
            embeds: [
                new MessageEmbed()
                    .setColor('YELLOW')
                    .setDescription('<a:gears:1311940359974031371> **Setting up Matrix Temp Voice System... Please wait.**')
            ]
        });

        // Create category
        let category = message.guild.channels.cache.find(c => c.name === 'Matrix Temp Voice' && c.type === 'GUILD_CATEGORY') ||
            await message.guild.channels.create('Matrix Temp Voice', { type: 'GUILD_CATEGORY' });

        // Create Join-to-Create channels
        const createVC = async (name, limit) => {
            return message.guild.channels.cache.find(c => c.name === name && c.parentId === category.id) ||
                await message.guild.channels.create(name, { type: 'GUILD_VOICE', parent: category.id, userLimit: limit });
        };

        await createVC('Create Duo', 2);
        await createVC('Create Trio', 3);
        await createVC('Create Squad', 4);

        await setupMsg.edit({
            embeds: [
                new MessageEmbed()
                    .setColor('GREEN')
                    .setDescription('<:matrixx_tick:1303862364956921899> | **Setup complete!** Use the "Create" channels to generate temporary voice channels.')
            ]
        });
    }
};
