const { MessageEmbed } = require('discord.js');

const cooldowns = new Map(); // Store cooldown timestamps

module.exports = {
    name: 'ship',
    aliases: ['love', 'pyar'],
    category: 'fun',
    premium: false,
    usage: '$ship <@user> OR $ship <@user1> <@user2>',
    
    run: async (client, message, args) => {
        const userId = message.author.id;

        // Cooldown check
        if (cooldowns.has(userId)) {
            const expirationTime = cooldowns.get(userId) + 5000; // 5-second cooldown
            if (Date.now() < expirationTime) {
                const remainingTime = ((expirationTime - Date.now()) / 1000).toFixed(1);
                return message.reply(`<a:gears:1311940359974031371> | Please wait **${remainingTime}s** before using this command again!`);
            }
        }

        // Set cooldown
        cooldowns.set(userId, Date.now());
        setTimeout(() => cooldowns.delete(userId), 5000); // Remove cooldown after 5 seconds

        const mentionedUsers = message.mentions.users;

        // Ensure at least one user is mentioned
        if (mentionedUsers.size < 1) {
            return message.reply('<:matrixx_cross:1303862206999298138> | Please mention **at least one user** to ship!');
        }

        let user1, user2;

        // If only one user is mentioned, ship them with the message author
        if (mentionedUsers.size === 1) {
            user1 = message.author;
            user2 = mentionedUsers.first();
        } 
        // If two users are mentioned, ship them together
        else if (mentionedUsers.size === 2) {
            const users = [...mentionedUsers.values()];
            user1 = users[0];
            user2 = users[1];
        } 
        // If more than two users are mentioned, show an error
        else {
            return message.reply('<:matrixx_cross:1303862206999298138> | Please mention **only one or two users** to ship!');
        }

        // Generate a random love percentage (0-100)
        const lovePercentage = Math.floor(Math.random() * 101);

        // Generate a unique ship name using parts of their usernames
        const shipName = (user1.username.substring(0, user1.username.length / 2) + user2.username.substring(user2.username.length / 2)).toUpperCase();

        // Love meter progress bar
        const progressBar = `💖`.repeat(Math.ceil(lovePercentage / 10)) + `🖤`.repeat(10 - Math.ceil(lovePercentage / 10));

        // Random ship images (Replace with your own links if needed)
        const shipImages = [
            'https://example.com/ship-1.png',
            'https://example.com/ship-2.png',
            'https://example.com/ship-3.png',
            'https://example.com/ship-4.png',
            'https://example.com/ship-5.png'
        ];
        const shipImage = shipImages[Math.floor(Math.random() * shipImages.length)];

        // Create an advanced ship embed
        const embed = new MessageEmbed()
            .setColor('#FF69B4')
            .setTitle(`💞 Ship Results: ${user1.username} ❤️ ${user2.username}`)
            .setDescription(`💌 **Ship Name:** \`${shipName}\`\n💕 **Love Compatibility:** **${lovePercentage}%**`)
            .addField('💗 Love Meter', progressBar, false)
            .setImage(shipImage)
            .setThumbnail(user1.displayAvatarURL({ dynamic: true }))
            .setFooter(`💖 Matchmaking done by ${message.author.username}`)
            .setTimestamp();

        // Send the embed to the channel
        message.channel.send({ embeds: [embed] });
    },
};
