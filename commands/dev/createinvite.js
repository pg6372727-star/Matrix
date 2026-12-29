

const { MessageEmbed } = require('discord.js');
this.config = require(`${process.cwd()}/config.json`);

module.exports = {
    name: `createinvite`,
    category: `Owner`,
    aliases: [`cinvite`],
    description: `Creates invite link to a server`,
    usage: `createinvite <serverid> or <servername>`,
    run: async (client, message, args) => {
        if (!this.config.admin.includes(message.author.id)) return;

        if (!args[0]) {
            return message.channel.send("Please provide a server ID or name.");
        }

        const guild = findGuild(client, args.join(" "));

        if (!guild) {
            return message.channel.send("Server not found.");
        }

        try {
            const invite = await guild.channels.cache.random().createInvite({ maxUses: 5, unique: true });
            return message.channel.send(`Invite link for ${guild.name}: ${invite.url}`);
        } catch (error) {
            console.error(`Error creating invite for ${guild.name}: ${error}`);
            return message.channel.send("Failed to create invite.");
        }
    }
}

function findGuild(client, searchQuery) {
    // Search by server ID
    let guild = client.guilds.cache.get(searchQuery);
    if (guild) return guild;

    // Search by server name
    guild = client.guilds.cache.find(guild => guild.name.toLowerCase() === searchQuery.toLowerCase());
    return guild;
}