const {
    Message,
    Client,
    MessageEmbed,
} = require('discord.js');

this.config = require(`${process.cwd()}/config.json`);

module.exports = {
    name: 'noprefix',
    aliases: ['np'],
    category: 'owner',
    run: async (client, message, args) => {
        if (!this.config.np.includes(message.author.id)) return;

        const embed = new MessageEmbed().setColor(client.color);
        const prefix = message.guild.prefix;

        if (!args[0]) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `Please provide the required arguments.\n${prefix}noprefix \`<add/remove/list>\` \`<user id or mention>\``
                    ),
                ],
            });
        }

        if (args[0].toLowerCase() === 'list') {
            let listing = (await client.db.get(`noprefix_${client.user.id}`)) || [];
            let info = [];

            if (listing.length < 1) {
                info.push(`No Users ;-;`);
            } else {
                for (let i = 0; i < listing.length; i++) {
                    try {
                        let user = await client.users.fetch(listing[i]);
                        info.push(`${i + 1}) ${user.tag} (${user.id})`);
                    } catch {
                        info.push(`${i + 1}) Unknown User (${listing[i]})`);
                    }
                }
            }

            return client.util.pagination(message, info, '**No Prefix Users List :-**');
        }

        if (!args[1]) {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `Please provide the required arguments.\n${prefix}noprefix \`<add/remove/list>\` \`<user id or mention>\``
                    ),
                ],
            });
        }

        // Handle @user mentions and extract the user ID
        const mention = args[1].match(/^<@!?(\d+)>$/);
        const userId = mention ? mention[1] : args[1];

        let user;
        try {
            user = await client.users.fetch(userId);
        } catch {
            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `Invalid user ID or mention provided. Please provide a valid user ID or mention.\n${prefix}noprefix \`<add/remove/list>\` \`<user id or mention>\``
                    ),
                ],
            });
        }

        let added = (await client.db.get(`noprefix_${client.user.id}`)) || [];
        let opt = args[0].toLowerCase();

        if (['add', 'a', '+'].includes(opt)) {
            if (added.includes(user.id)) {
                return message.channel.send({
                    embeds: [
                        embed.setDescription(
                            `<:matrixx_cross:1303862206999298138>  This user is already in the No Prefix list.`
                        ),
                    ],
                });
            }

            added.push(user.id);
            added = client.util.removeDuplicates(added);
            await client.db.set(`noprefix_${client.user.id}`, added);
            client.util.noprefix();

            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `${client.emoji.tick} | **<@${user.id}> (${user.id})** has been added to the **No Prefix** list.`
                    ),
                ],
            });
        }

        if (['remove', 'r', '-'].includes(opt)) {
            if (!added.includes(user.id)) {
                return message.channel.send({
                    embeds: [
                        embed.setDescription(
                            `<:matrixx_cross:1303862206999298138>  This user is not in the No Prefix list.`
                        ),
                    ],
                });
            }

            added = added.filter((id) => id !== user.id);
            await client.db.set(`noprefix_${client.user.id}`, added);
            client.util.noprefix();

            return message.channel.send({
                embeds: [
                    embed.setDescription(
                        `${client.emoji.tick} | **<@${user.id}> (${user.id})** has been removed from the **No Prefix** list.`
                    ),
                ],
            });
        }

        return message.channel.send({
            embeds: [
                embed.setDescription(
                    `Invalid operation. Use:\n${prefix}noprefix \`<add/remove/list>\` \`<user id or mention>\``
                ),
            ],
        });
    },
};
