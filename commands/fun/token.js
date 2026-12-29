module.exports = {
    name: 'token',
    aliases: ['t'],
    description: 'Generate a 59-character fake token for a mentioned user.',
    usage: 'token @user/user-id',
    async run(client, message, args) {
        if (!args.length) {
            return message.reply('Please mention a user or provide a user ID. Usage: `!token @user/user-id`');
        }

        const user = message.mentions.users.first() || args[0];
        if (!user) {
            return message.reply('Invalid user. Please mention a valid user or provide a valid user ID.');
        }

        function generateFakeToken() {
            function randomSegment(length) {
                let chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
                let result = '';
                for (let i = 0; i < length; i++) {
                    result += chars.charAt(Math.floor(Math.random() * chars.length));
                }
                return result;
            }

            const part1 = randomSegment(6);  // 6 characters
            const part2 = randomSegment(24); // 24 characters
            const part3 = randomSegment(29); // 29 characters
            return `${part1}.${part2}.${part3}`;
        }

        const fakeToken = generateFakeToken();
        message.channel.send(`\`${user.username || user}'s token: ${fakeToken}\``);
    }
};
