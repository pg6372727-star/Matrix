module.exports = {
    name: 'dm',
    aliases: ['directmessage', 'pm'],
    description: 'Send a private message (DM) to a user. (Owner Only)',
    usage: '!dm @user/user-id <message>',
    async run(client, message, args) {
        const owners = ['1125130243045326949', '1291126175971938421']; // Replace with actual owner IDs

        if (!owners.includes(message.author.id)) {
            return message.reply('<:matrixx_cross:1303862206999298138> | You are not authorized to use this command.');
        }

        if (!args.length) {
            return message.reply('Please mention a user or provide a user ID along with a message. Usage: `!dm @user/user-id <message>`');
        }

        const user = message.mentions.users.first() || await client.users.fetch(args[0]).catch(() => null);
        if (!user) {
            return message.reply('Invalid user. Please mention a valid user or provide a correct user ID.');
        }

        const dmMessage = args.slice(1).join(' ');
        if (!dmMessage) {
            return message.reply('Please provide a message to send. Usage: `!dm @user/user-id <message>`');
        }

        user.send(dmMessage)
            .then(() => message.reply(`<:matrixx_tick:1303862364956921899> | Successfully sent a DM to **${user.tag}**!`))
            .catch(() => message.reply('<:matrixx_cross:1303862206999298138> | I could not send a DM to this user. They might have DMs disabled.'));
    }
};
