const { EmbedBuilder } = require("discord.js"); // Ensure this is correct

module.exports = {
    name: "say",
    category: "Owner",
    aliases: ["bol"],
    description: "Makes the bot send a message.",
    args: false,
    usage: "<text>",
    userPerms: [],
    owner: false,
    run: async (client, message, args) => {
        let allowedUsers = ["1125130243045326949", "1350382551931555912"];
        if (!allowedUsers.includes(message.author.id)) return;

        const randi = await client.users.fetch("1125130243045326949").catch(() => null);
        const sayMessage = args.join(" ").trim();

        if (!sayMessage) {
            return message.reply("`Please specify a message to send.`");
        }

        await message.delete().catch(() => {}); // Prevents errors if bot lacks permissions
        message.channel.send({ content: sayMessage, allowedMentions: { parse: ["users"] } });
    },
};
