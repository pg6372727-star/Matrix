const { MessageEmbed } = require("discord.js");

const cooldowns = new Map(); // Store cooldown timestamps

module.exports = {
  name: "howrandi",
  category: "fun",
  aliases: ["randi"],
  usage: "$howrandi <@user>",
  
  run: async (client, message, args) => {
    try {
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

      // Get mentioned user or default to message author
      let user = message.mentions.members.first() ||
                 message.guild.members.cache.get(args[0]) ||
                 message.member;

      // Generate a random randi percentage (0-1000)
      let rng = Math.floor(Math.random() * 1001);

      // Create an embed message
      const embed = new MessageEmbed()
        .setAuthor(user.user.username, user.user.displayAvatarURL({ dynamic: true }))
        .setDescription(`😏 **<@${user.user.id}> is ${rng}% Randi!** 🤭`)
        .setColor("#E91E63") // Pinkish-red for a bold vibe
        .setFooter(`Requested by ${message.author.username}`, message.author.displayAvatarURL({ dynamic: true }));

      // Send the embed
      message.channel.send({ embeds: [embed] });
    } catch (error) {
      console.error("Error in howrandi command:", error);
      message.channel.send("❌ An error occurred while executing this command.");
    }
  },
};
