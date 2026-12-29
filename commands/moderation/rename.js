const { Message, Client } = require('discord.js');

const cooldowns = new Map(); // To store cooldowns for each user

module.exports = {
    name: 'rename',
    aliases: ['rn'],
    category: 'moderation',
    premium: false,

    /**
     *
     * @param {Client} client
     * @param {Message} message
     * @param {String[]} args
     */
    run: async (client, message, args) => {
        const userId = message.author.id; // Get the ID of the user who invoked the command
        const now = Date.now(); // Get the current timestamp
        const cooldownAmount = 10000; // 10 seconds cooldown

        // Check if the user is on cooldown
        if (cooldowns.has(userId)) {
            const expirationTime = cooldowns.get(userId) + cooldownAmount;

            if (now < expirationTime) {
                const timeLeft = (expirationTime - now) / 1000; // Calculate remaining time in seconds
                return message.reply(`<a:gears:1311940359974031371> | Please wait ${timeLeft.toFixed(1)} more seconds before using this command again.`);
            }
        }

        // Set the cooldown for the user
        cooldowns.set(userId, now);

        // Check if the user has permission to manage channels
        if (!message.member.permissions.has('MANAGE_CHANNELS')) {
            return message.reply('<:matrixx_cross:1303862206999298138> | You do not have permission to rename channels.');
        }

        // Check if a new name is provided
        const newName = args.join(' ');
        if (!newName) {
            return message.reply('<:matrixx_cross:1303862206999298138> | Please provide a new name for the channel.');
        }

        // Check if the channel is a text or voice channel
        if (message.channel.type !== 'GUILD_TEXT' && message.channel.type !== 'GUILD_VOICE') {
            return message.reply('<:matrixx_cross:1303862206999298138> |  This command can only be used in text or voice channels.');
        }

        // Rename the channel
        try {
            await message.channel.setName(newName);
            message.channel.send(`<:matrixx_tick:1303862364956921899> Channel renamed to **${newName}**.`);
        } catch (error) {
            console.error(error);
            message.channel.send('❌ An error occurred while renaming the channel. Please check my permissions and try again.');
        }
    },
};