const { MessageEmbed } = require('discord.js');

const cooldowns = new Map();

module.exports = {
    name: 'hack',
    aliases: ['chutiya'],
    description: 'Simulates a hacking message with a black-colored embed.',
    category: 'extra',
    premium: false,

    run: async (client, message, args) => {
        const userId = message.author.id;
        const cooldownTime = 5000; // 5 seconds

        if (cooldowns.has(userId)) {
            const expirationTime = cooldowns.get(userId) + cooldownTime;
            if (Date.now() < expirationTime) {
                const timeLeft = ((expirationTime - Date.now()) / 1000).toFixed(1);
                return message.reply(`<a:gears:1311940359974031371> | Please wait ${timeLeft} more seconds before using this command again.`);
            }
        }

        // Set cooldown
        cooldowns.set(userId, Date.now());
        setTimeout(() => cooldowns.delete(userId), cooldownTime);

        // Get mentioned member or default to the command executor
        const member = message.mentions.members.first() || message.guild.members.cache.get(args[0]) || message.member;

        // Generate a random IP address
        const ip = `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

        // Function to generate a random password
        function generatePassword(length) {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$%^&*';
            let password = '';
            for (let i = 0; i < length; i++) {
                password += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return password;
        }

        // Generate a random password
        const hackedPassword = `MaTrIx@${generatePassword(6)}`;

        // Constructing the embed
        const embed = new MessageEmbed()
            .setColor('#000000') // Black color
            .setTitle('**Hacking in Progress...**')
            .setDescription(`Initiating hack into ${member.user.username}'s account. This may take a moment...`)
            .addField('**Target:**', `${member.user.username}#${member.user.discriminator}`)
            .addField('**Email:**', `${member.user.username}_email@gmail.com`)
            .addField('**Password:**', hackedPassword)
            .addField('**IP Address:**', ip)
            .addField('**Security Level:**', 'Highly Secure')
            .addField('**Firewall:**', 'Bypassed')
            .addField('**Encryption:**', 'Decrypted')
            .addField('**Accessing Logs...**', 'Complete')
            .setFooter('Hacked by Matrix...', client.user.displayAvatarURL())
            .setTimestamp();

        // Sending the embed
        message.channel.send({ embeds: [embed] });
    },
};
