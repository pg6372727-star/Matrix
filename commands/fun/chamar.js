const { MessageEmbed } = require("discord.js");

const cooldowns = new Map(); // Store cooldown timestamps

module.exports = {
  name: "howchamar",
  category: "fun",
  aliases: ["chamar"],
  run: async (client, message, args) => {
    const userId = message.author.id;

    // Cooldown check
    if (cooldowns.has(userId)) {
      const expirationTime = cooldowns.get(userId) + 5000; // 5 seconds cooldown
      if (Date.now() < expirationTime) {
        const remainingTime = ((expirationTime - Date.now()) / 1000).toFixed(1);
        return message.reply(`<a:gears:1311940359974031371> | Please wait **${remainingTime}s** before using this command again!`);
      }
    }

    // Set cooldown
    cooldowns.set(userId, Date.now());
    setTimeout(() => cooldowns.delete(userId), 5000); // Remove cooldown after 5s

    // Get mentioned user or default to the message author
    let user = message.mentions.members.first() ||
               message.guild.members.cache.get(args[0]) ||
               message.member;

    // Generate a random percentage (0-1000)
    let rng = Math.floor(Math.random() * 1001);

    // Create an embed message
    const embed = new MessageEmbed()
      .setAuthor(user.user.username, user.user.displayAvatarURL({ dynamic: true }))
      .setDescription(`😂 **<@${user.user.id}> is ${rng}% Chamar!** 🤣`)
      .setColor("#FFA500"); // Fun orange color

    // Send the embed
    message.channel.send({ embeds: [embed] });
  },
};
