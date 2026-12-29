const { EmbedBuilder } = require("discord.js");

module.exports = {
    name: "link",
    category: "Owner",
    description: "Generate an invite link for a specific guild",
    args: true,
    usage: "<guild_id>",
    owner: false,
    run: async (client, message, args) => {
        return module.exports.execute(message, args, client, message.guild?.prefix || '.');
    },
    execute: async (message, args, client, prefix) => {
    let RaY = ["1125130243045326949", "677952614390038559"];
      if(!RaY.includes(message.author.id)) return
        const guildId = args[0];
        const guild = client.guilds.cache.get(guildId);

        if (!guild) {
            return message.channel.send(`I'm not in a server with the ID: ${guildId}`);
        }

        // Find a text-based channel with invite creation permission in the specified guild
        const channel = guild.channels.cache.find(c =>
            c.isTextBased() && c.permissionsFor(guild.members.me).has("CreateInstantInvite")
        );

        if (!channel) {
            return message.channel.send(`I don't have permission to create an invite in any channel of "${guild.name}".`);
        }

        try {
            // Create an invite link for the identified channel
            const invite = await channel.createInvite({ maxAge: 0, maxUses: 0 }); // Permanent invite link

            const embed = new EmbedBuilder()
                .setColor(client.color)
                .setTitle(`Invite Link for "${guild.name}"`)
                .setDescription(`[Click here to join ${guild.name}](${invite.url})`)
                .setFooter({
                    text: `Requested by ${message.author.tag}`,
                    iconURL: message.author.displayAvatarURL({ dynamic: true }),
                });

            // Send the embed in the same channel where the command was executed
            await message.channel.send({ embeds: [embed] });
        } catch (error) {
            console.error(error);
            return message.channel.send(`Failed to create an invite link for "${guild.name}".`);
        }
    },
};
